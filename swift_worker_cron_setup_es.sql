-- Somente no projeto antigo de espanhol (utjiyhjoretlgnlqpxrk): a swift-worker so aceita o agendamento. Ja aplicado em 02/12.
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
