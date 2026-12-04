-- =====================================================================
-- Britland Academy: prova em papel lançada pelo professor (exam.html?paper=1)
-- Rodar UMA vez no Supabase EN (SQL Editor). Espanhol: exam_paper_setup_es.sql
-- =====================================================================
alter table public.exam_results add column if not exists paper boolean not null default false;
alter table public.exam_results add column if not exists paper_date date;

create or replace function public.exam_paper_submit(p_user uuid, p_stage int, p_edition text, p_answers jsonb, p_date date default current_date, p_replace boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare x exam_results; g jsonb; sc jsonb; derr int; pts int;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_edition not in ('2nd','3rd') then raise exception 'bad edition'; end if;
  select * into x from exam_results where user_id = p_user and stage = p_stage for update;
  if found and x.submitted_at is not null and not p_replace then raise exception 'exam already submitted'; end if;
  g := _exam_grade(p_stage, p_answers, p_edition);
  if p_answers ? 'dictation_errors' then
    derr := greatest(0, (p_answers->>'dictation_errors')::int);
    pts := (g->'maxes'->>'dictation')::int;
    if pts is not null then
      sc := (g->'scores') || jsonb_build_object('dictation', greatest(0, pts - derr));
      g := jsonb_set(g, '{scores}', sc);
    end if;
  end if;
  if not found then
    insert into exam_results(user_id, stage, edition, answers, scores, maxes, review, submitted_at, late, paper, paper_date)
    values (p_user, p_stage, p_edition, p_answers, g->'scores', g->'maxes', g->'review', now(), false, true, p_date);
  else
    update exam_results set edition = p_edition, answers = p_answers, scores = g->'scores', maxes = g->'maxes', review = g->'review',
           submitted_at = now(), late = false, paper = true, paper_date = p_date, score_visible = case when p_replace then false else score_visible end
     where user_id = p_user and stage = p_stage;
  end if;
  return g;
end $$;
revoke all on function public.exam_paper_submit(uuid,int,text,jsonb,date,boolean) from public, anon;
grant execute on function public.exam_paper_submit(uuid,int,text,jsonb,date,boolean) to authenticated;
