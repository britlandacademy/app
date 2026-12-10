create or replace function public._grammar_opts(p_options jsonb, p_ci int)
returns jsonb language sql immutable as $$
  select jsonb_agg(o.v order by o.k) from (
    select (p_options->>p_ci) v, 0 k
    union all
    select e.v, e.i+1 from jsonb_array_elements_text(p_options) with ordinality as e(v,i) where (e.i-1) <> p_ci) o
$$;

-- Lista das unidades com progresso do aluno
create or replace function public.grammar_units_list()
returns table(unit_number int, title text, n_ex int, n_items int, n_ok int, in_reinforce boolean)
language sql stable security definer set search_path = public as $$
  select u.unit_number, u.title,
    (select count(*)::int from public.grammar_exercises e where e.unit_number = u.unit_number and e.kind = 'unit'),
    (select count(*)::int from public.grammar_item_level l join public.grammar_game_questions g on g.id = l.id where l.unit_number = u.unit_number),
    (select count(distinct gl.item_id)::int from public.grammar_log gl where gl.user_id = auth.uid() and gl.unit_number = u.unit_number and gl.ok),
    coalesce((select p.in_reinforce from public.grammar_progress p where p.user_id = auth.uid() and p.unit_number = u.unit_number), false)
  from public.grammar_units u
  where auth.uid() is not null
  order by u.unit_number
$$;

-- Unidade completa (teoria + exercicios + itens). p_unit = 0 devolve os exercicios adicionais do fim do livro.
create or replace function public.grammar_unit_data(p_unit int)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if auth.uid() is null then return null; end if;
  select jsonb_build_object(
    'n', p_unit,
    'title', case when p_unit = 0 then 'Additional exercises' else u.title end,
    'sections', case when p_unit = 0 then '[]'::jsonb else coalesce(u.sections,'[]'::jsonb) end,
    'exercises', coalesce((
      select jsonb_agg(x.ex order by x.pos) from (
        select e.position pos, jsonb_build_object(
          'code', e.exercise_code, 'kind', e.kind, 'type', e.exercise_type,
          'pt', e.instruction_pt, 'en', e.instruction, 'img', e.image_path,
          'example', e.example_item, 'bank', e.word_bank, 'match', e.matching_options,
          'items', coalesce((
            select jsonb_agg(jsonb_build_object(
              'id', q.id, 'n', q.item_number,
              'prompt', coalesce(g.prompt, q.prompt_text),
              'ctx', coalesce(g.context, q.visual_context),
              'img', g.image_path,
              'opts', case when g.id is not null then public._grammar_opts(g.options, g.correct_index) end,
              'open', (g.id is null)
            ) order by q.position)
            from public.grammar_questions q left join public.grammar_game_questions g on g.id = q.id
            where q.exercise_id = e.id), '[]'::jsonb)
        ) ex
        from public.grammar_exercises e
        where (p_unit = 0 and e.kind = 'additional') or (p_unit <> 0 and e.unit_number = p_unit and e.kind = 'unit')
      ) x), '[]'::jsonb),
    'ok', coalesce((select jsonb_agg(distinct gl.item_id) from public.grammar_log gl where gl.user_id = auth.uid() and gl.ok and (p_unit = 0 or gl.unit_number = p_unit)), '[]'::jsonb),
    'rf', (select to_jsonb(p) from (select in_reinforce, level from public.grammar_progress where user_id = auth.uid() and unit_number = p_unit) p)
  ) into r
  from (select 1) d left join public.grammar_units u on u.unit_number = p_unit
  where p_unit = 0 or u.unit_number is not null;
  return r;
end $$;

revoke all on function public.grammar_units_list(), public.grammar_unit_data(int), public._grammar_opts(jsonb,int) from public, anon;
grant execute on function public.grammar_units_list(), public.grammar_unit_data(int) to authenticated;
