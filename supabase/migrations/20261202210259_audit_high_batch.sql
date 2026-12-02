-- Auditoria, lote ALTO (HIGH-01, 02, 03, 04, 05, 09, 10, 11). Projeto principal (schemas public e es). Pode rodar mais de uma vez.
-- As funcoes grandes sao alteradas a partir da definicao que esta no banco (troca de um trecho exato; falha se nao achar).

create or replace function public._audit_patch(p_fn regprocedure, p_old text, p_new text, p_mark text) returns void
language plpgsql set search_path to '' as $f$
declare d text := pg_catalog.pg_get_functiondef(p_fn);
begin
  if pg_catalog.strpos(d, p_mark) > 0 then return; end if;
  if pg_catalog.strpos(d, p_old) = 0 then raise exception 'trecho nao encontrado em %: %', p_fn, p_old; end if;
  execute pg_catalog.replace(d, p_old, p_new);
end $f$;
revoke all on function public._audit_patch(regprocedure, text, text, text) from public, anon, authenticated;

-- HIGH-01: app_errors so em nome do proprio usuario, tamanho limitado e no maximo 30 por hora
drop policy if exists app_errors_insert on public.app_errors;
create policy app_errors_insert on public.app_errors for insert to authenticated with check (
  user_id = auth.uid() and not coalesce(resolved, false)
  and length(coalesce(code,'')) <= 120 and length(coalesce(kind,'')) <= 40 and length(coalesce(message,'')) <= 1000
  and length(coalesce(page,'')) <= 300 and length(coalesce(version,'')) <= 40 and length(coalesce(ua,'')) <= 300
);
create or replace function public.trg_error_limit() returns trigger
language plpgsql security definer set search_path to 'public' as $f$
begin
  if new.user_id is not null and not public.is_admin()
     and (select count(*) from app_errors where user_id = new.user_id and created_at > now() - interval '1 hour') >= 30 then
    return null;
  end if;
  new.created_at := now();
  return new;
end $f$;
revoke all on function public.trg_error_limit() from public, anon, authenticated;
drop trigger if exists app_errors_limit on public.app_errors;
create trigger app_errors_limit before insert on public.app_errors for each row execute function public.trg_error_limit();

-- HIGH-02: prova. Salvar so dentro do prazo (90 s de folga); envio exige liberacao; depois de 3 min vale o que estava salvo
create or replace function public.exam_save(p_stage integer, p_answers jsonb, p_part integer default null) returns void
language plpgsql security definer set search_path to 'public' as $f$
begin
  if pg_column_size(p_answers) > 65536 then raise exception 'answers too large'; end if;
  update exam_results x set answers = p_answers, saved_at = now(),
         part_idx = greatest(x.part_idx, coalesce(p_part, x.part_idx))
    from exam_release r, exam_defs d
   where x.user_id = auth.uid() and x.stage = p_stage and x.submitted_at is null
     and r.user_id = x.user_id and r.stage = x.stage and d.stage = x.stage and d.edition = x.edition
     and now() <= x.started_at + make_interval(mins => d.minutes + coalesce(r.extra_minutes,0), secs => 90);
end $f$;
create or replace function es.exam_save(p_stage integer, p_answers jsonb, p_part integer default null) returns void
language plpgsql security definer set search_path to 'es', 'public' as $f$
begin
  if pg_column_size(p_answers) > 65536 then raise exception 'answers too large'; end if;
  update exam_results x set answers = p_answers, saved_at = now(),
         part_idx = greatest(x.part_idx, coalesce(p_part, x.part_idx))
    from exam_release r, exam_defs d
   where x.user_id = auth.uid() and x.stage = p_stage and x.submitted_at is null
     and r.user_id = x.user_id and r.stage = x.stage and d.stage = x.stage
     and now() <= x.started_at + make_interval(mins => d.minutes + coalesce(r.extra_minutes,0), secs => 90);
end $f$;
do $$
declare f regprocedure;
begin
  foreach f in array array['public.exam_submit(integer,jsonb)'::regprocedure, 'es.exam_submit(integer,jsonb)'::regprocedure] loop
    perform public._audit_patch(f, 'g := _exam_grade(',
      'if r.user_id is null then raise exception ''exam not released''; end if;
  if pg_column_size(p_answers) > 65536 then raise exception ''answers too large''; end if;
  if now() > x.started_at + make_interval(mins => d.minutes + coalesce(r.extra_minutes,0), secs => 180) then p_answers := x.answers; end if;
  g := _exam_grade(', 'exam not released');
  end loop;
end $$;
revoke all on function public.exam_state(integer), public.exam_begin(integer), public.exam_save(integer,jsonb,integer), public.exam_submit(integer,jsonb) from public, anon;
revoke all on function es.exam_state(integer), es.exam_begin(integer), es.exam_save(integer,jsonb,integer), es.exam_submit(integer,jsonb) from public, anon;
grant execute on function public.exam_state(integer), public.exam_begin(integer), public.exam_save(integer,jsonb,integer), public.exam_submit(integer,jsonb) to authenticated;
grant execute on function es.exam_state(integer), es.exam_begin(integer), es.exam_save(integer,jsonb,integer), es.exam_submit(integer,jsonb) to authenticated;
revoke all on function public._exam_wdist(text[],text[]), public._exam_norm(text), es._exam_wdist(text[],text[]), es._exam_norm(text) from public, anon, authenticated;

-- HIGH-03: ranking, perfil publico e livro de aniversario so para aluno aprovado; comprovantes com tamanho e tipo limitados
create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path to 'public' as $f$
  select exists (select 1 from profiles where id = auth.uid() and (status = 'approved' or coalesce(is_admin,false)))
$f$;
revoke all on function public.is_approved() from public, anon;
grant execute on function public.is_approved() to authenticated;
do $$
declare s text;
begin
  foreach s in array array['public','es'] loop
    perform public._audit_patch((s||'.public_profile(uuid)')::regprocedure,
      'if auth.uid() is null then return null; end if;',
      'if auth.uid() is null or not public.is_approved() then return null; end if;', 'public.is_approved()');
    perform public._audit_patch((s||'.streak_board()')::regprocedure,
      'if auth.uid() is null then return; end if;',
      'if auth.uid() is null or not public.is_approved() then return; end if;', 'public.is_approved()');
    perform public._audit_patch((s||'.set_my_birthday_book(text,integer)')::regprocedure,
      'if uid is null or coalesce(trim(p_title),'''')='''' then return null; end if;',
      'if uid is null or coalesce(trim(p_title),'''')='''' then return null; end if;
  if not public.is_approved() or not exists (select 1 from public.profiles b, lateral (select (now() at time zone ''America/Sao_Paulo'')::date d) t
       where b.id = uid and b.birthdate is not null
         and (to_char(b.birthdate,''MM-DD'') in (to_char(t.d-1,''MM-DD''), to_char(t.d,''MM-DD''), to_char(t.d+1,''MM-DD''))
           or (to_char(b.birthdate,''MM-DD'') = ''02-29'' and to_char(t.d,''MM-DD'') in (''02-28'',''03-01'')))) then return null; end if;',
      'public.is_approved()');
    execute format('revoke all on function %I.public_profile(uuid), %I.streak_board() from public, anon', s, s);
    execute format('grant execute on function %I.public_profile(uuid), %I.streak_board() to authenticated', s, s);
  end loop;
end $$;
update storage.buckets set file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','image/heic','image/heif','application/pdf']
 where id = 'proofs';

-- HIGH-04: certificados novos com sufixo aleatorio de 48 bits (os ja emitidos continuam validos)
do $$
declare s text;
begin
  foreach s in array array['public','es'] loop
    perform public._audit_patch((s||'.cert_issue(uuid,integer,integer,integer,boolean,date,text)')::regprocedure,
      'lpad((floor(random() * 10000))::int::text, 4, ''0'')',
      'upper(encode(extensions.gen_random_bytes(6), ''hex''))', 'gen_random_bytes');
  end loop;
end $$;

-- HIGH-05: nota de revisao coerente
alter table public.review_results drop constraint if exists review_results_score_chk;
alter table public.review_results add constraint review_results_score_chk check (score >= 0 and total > 0 and score <= total) not valid;
alter table es.review_results drop constraint if exists review_results_score_chk;
alter table es.review_results add constraint review_results_score_chk check (score >= 0 and total > 0 and score <= total) not valid;

-- HIGH-11: um credito por aula cancelada
create unique index if not exists class_credits_once on public.class_credits (user_id, event_id, class_at);

-- HIGH-09 e 10: segredo dos agendamentos (gerado no Vault, nunca aparece em arquivo)
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'cron_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'cron_secret');
  end if;
end $$;
create or replace function public.cron_ok(p text) returns boolean
language sql stable security definer set search_path to '' as $f$
  select exists (select 1 from vault.decrypted_secrets where name = 'cron_secret' and decrypted_secret = p)
$f$;
revoke all on function public.cron_ok(text) from public, anon, authenticated;
grant execute on function public.cron_ok(text) to service_role;
select cron.alter_job(jobid, command := replace(command, '''::jsonb, body:=',
  '''::jsonb || jsonb_build_object(''x-cron-secret'', (select decrypted_secret from vault.decrypted_secrets where name = ''cron_secret'')), body:='))
from cron.job where jobname in ('send-reminders-hourly','teacher-events-minutely','notify-student-events') and command not like '%x-cron-secret%';
select cron.alter_job(jobid, command := replace(command, 'body:=',
  'headers:=jsonb_build_object(''Content-Type'',''application/json'',''x-cron-secret'',(select decrypted_secret from vault.decrypted_secrets where name = ''cron_secret'')), body:='))
from cron.job where jobname = 'pay-mail-hourly' and command not like '%x-cron-secret%';
select public._audit_patch('public.reading_drive()'::regprocedure, 'body:=''{}''::jsonb, timeout_milliseconds:=5000',
  'headers:=jsonb_build_object(''Content-Type'',''application/json'',''x-cron-secret'',(select decrypted_secret from vault.decrypted_secrets where name = ''cron_secret'')), body:=''{}''::jsonb, timeout_milliseconds:=5000',
  'x-cron-secret');

drop function public._audit_patch(regprocedure, text, text, text);
