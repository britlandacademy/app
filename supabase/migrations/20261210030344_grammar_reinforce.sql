-- Reforço de gramática: histórico por item, progresso por unidade, nível 1-3 dos itens, RPCs

create table if not exists public.grammar_item_level(
  id text primary key,
  unit_number int not null,
  lvl smallint not null check (lvl between 1 and 3)
);
alter table public.grammar_item_level enable row level security;

truncate public.grammar_item_level;
insert into public.grammar_item_level(id, unit_number, lvl)
select q.id, e.unit_number,
  greatest(
    least(3, 1 + floor(3.0 * (e.position - 1) / greatest(1, n.cnt)))::int,
    case when e.exercise_type in ('sentence_writing','rewrite','error_correction','question_formation','open_ended') then 2 else 1 end
  )::smallint
from public.grammar_questions q
join public.grammar_exercises e on e.id = q.exercise_id
join (select unit_number, count(*) cnt from public.grammar_exercises where kind='unit' group by 1) n on n.unit_number = e.unit_number
where e.kind = 'unit' and e.unit_number is not null;

create table if not exists public.grammar_log(
  id bigserial primary key,
  user_id uuid not null default auth.uid(),
  item_id text not null,
  unit_number int not null,
  ok boolean not null,
  src text not null default 'grammar',
  lvl smallint,
  created_at timestamptz not null default now()
);
create index if not exists grammar_log_user_unit on public.grammar_log(user_id, unit_number, created_at desc);
alter table public.grammar_log enable row level security;
drop policy if exists grammar_log_own_read on public.grammar_log;
create policy grammar_log_own_read on public.grammar_log for select to authenticated using (user_id = auth.uid() or public.is_admin());

create table if not exists public.grammar_progress(
  user_id uuid not null,
  unit_number int not null,
  in_reinforce boolean not null default false,
  level smallint not null default 1 check (level between 1 and 3),
  streak smallint not null default 0,
  round_from timestamptz,
  times_entered int not null default 0,
  last_entered timestamptz,
  last_exit timestamptz,
  updated_at timestamptz not null default now(),
  primary key(user_id, unit_number)
);
alter table public.grammar_progress enable row level security;
drop policy if exists grammar_progress_read on public.grammar_progress;
create policy grammar_progress_read on public.grammar_progress for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- Registra uma resposta e atualiza o reforço.
-- Entra: 2 erros nos ultimos 5 itens da unidade (depois da ultima saida).
-- Nivel: 2 acertos seguidos sobe, 1 erro desce (1 a 3).
-- Sai: em uma rodada de 5 respostas, 80% (4 de 5) de acertos.
create or replace function public.grammar_report(p_id text, p_ok boolean, p_src text default 'grammar')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u int; l smallint; pr public.grammar_progress%rowtype;
  errs int; n int; oks int; entered boolean := false; exited boolean := false;
begin
  if uid is null then return null; end if;
  select unit_number, lvl into u, l from public.grammar_item_level where id = p_id;
  if u is null then return jsonb_build_object('unit', null); end if;
  insert into public.grammar_log(user_id, item_id, unit_number, ok, src, lvl) values (uid, p_id, u, coalesce(p_ok,false), left(coalesce(p_src,'grammar'),20), l);
  insert into public.grammar_progress(user_id, unit_number) values (uid, u) on conflict do nothing;
  select * into pr from public.grammar_progress where user_id = uid and unit_number = u for update;
  if not pr.in_reinforce then
    select count(*) filter (where not x.ok) into errs from (
      select ok from public.grammar_log
      where user_id = uid and unit_number = u and created_at > coalesce(pr.last_exit, '-infinity'::timestamptz)
      order by created_at desc, id desc limit 5) x;
    if errs >= 2 then
      update public.grammar_progress set in_reinforce = true, level = 1, streak = 0, round_from = now(),
        times_entered = times_entered + 1, last_entered = now(), updated_at = now()
      where user_id = uid and unit_number = u returning * into pr;
      entered := true;
    end if;
  else
    if coalesce(p_ok,false) then
      if pr.streak + 1 >= 2 then pr.level := least(3, pr.level + 1); pr.streak := 0; else pr.streak := pr.streak + 1; end if;
    else
      pr.level := greatest(1, pr.level - 1); pr.streak := 0;
    end if;
    select count(*), count(*) filter (where ok) into n, oks from public.grammar_log
      where user_id = uid and unit_number = u and created_at >= pr.round_from;
    if n >= 5 then
      if oks::numeric / n >= 0.8 then
        pr.in_reinforce := false; pr.last_exit := now(); exited := true;
      else
        pr.round_from := now();
      end if;
    end if;
    update public.grammar_progress set in_reinforce = pr.in_reinforce, level = pr.level, streak = pr.streak,
      round_from = pr.round_from, last_exit = pr.last_exit, updated_at = now()
    where user_id = uid and unit_number = u;
  end if;
  return jsonb_build_object('unit', u, 'in_reinforce', pr.in_reinforce, 'level', pr.level, 'entered', entered, 'exited', exited);
end $$;

-- Unidades em reforço do proprio aluno
create or replace function public.grammar_my_reinforce()
returns table(unit_number int, title text, level smallint, times_entered int)
language sql stable security definer set search_path = public as $$
  select p.unit_number, u.title, p.level, p.times_entered
  from public.grammar_progress p join public.grammar_units u on u.unit_number = p.unit_number
  where p.user_id = auth.uid() and p.in_reinforce
  order by p.updated_at desc
$$;

-- Escolhe itens de reforco (multipla escolha, correta na 1a opcao; o cliente embaralha) no nivel atual de cada unidade
create or replace function public.grammar_reinforce_pick(p_n int default 5, p_unit int default null)
returns table(id text, unit_number int, lvl smallint, instruction text, prompt text, context text, opts jsonb, image_path text)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  return query
    select q.id, q.unit_number, il.lvl, coalesce(q.instruction_pt, q.instruction), q.prompt, q.context,
      (select jsonb_agg(o.v order by o.k) from (
         select (q.options->>q.correct_index) v, 0 k
         union all
         select e.v, e.i+1 from jsonb_array_elements_text(q.options) with ordinality as e(v,i) where (e.i-1) <> q.correct_index) o),
      q.image_path
    from public.grammar_progress p
    join public.grammar_item_level il on il.unit_number = p.unit_number and il.lvl = p.level
    join public.grammar_game_questions q on q.id = il.id
    where p.user_id = auth.uid() and p.in_reinforce and q.review_ok
      and (p_unit is null or p.unit_number = p_unit)
      and not exists (select 1 from public.grammar_log g where g.user_id = auth.uid() and g.item_id = q.id and g.created_at > now() - interval '2 days')
    order by random()
    limit greatest(1, least(coalesce(p_n,5), 20));
end $$;

-- Painel do professor: unidades fracas por aluno (so admin)
create or replace function public.grammar_teacher_overview()
returns table(user_id uuid, unit_number int, title text, level smallint, in_reinforce boolean, times_entered int, last_entered timestamptz, errs_7d int, tries_7d int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then return; end if;
  return query
    select p.user_id, p.unit_number, u.title, p.level, p.in_reinforce, p.times_entered, p.last_entered,
      (select count(*) filter (where not g.ok)::int from public.grammar_log g where g.user_id = p.user_id and g.unit_number = p.unit_number and g.created_at > now() - interval '7 days'),
      (select count(*)::int from public.grammar_log g where g.user_id = p.user_id and g.unit_number = p.unit_number and g.created_at > now() - interval '7 days')
    from public.grammar_progress p join public.grammar_units u on u.unit_number = p.unit_number
    where p.in_reinforce or p.times_entered >= 2
    order by p.in_reinforce desc, p.times_entered desc, p.last_entered desc;
end $$;

revoke all on function public.grammar_report(text,boolean,text), public.grammar_my_reinforce(), public.grammar_reinforce_pick(int,int), public.grammar_teacher_overview() from public, anon;
grant execute on function public.grammar_report(text,boolean,text), public.grammar_my_reinforce(), public.grammar_reinforce_pick(int,int), public.grammar_teacher_overview() to authenticated;
