-- Login por codigo da area Ambassador (projeto ingles): diz se o e-mail e de um ambassador ativo com conta.
create or replace function public.ambassador_email_ok(p_email text)
returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.ambassadors a join auth.users u on u.id = a.user_id
                 where a.active and lower(u.email) = lower(trim(p_email)))
$$;
revoke all on function public.ambassador_email_ok(text) from public;
grant execute on function public.ambassador_email_ok(text) to anon, authenticated;
