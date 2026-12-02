-- Segurança do débito automático (projeto inglês). Rodar ANTES de publicar a função autopay-run.
-- O segredo do cron é gerado dentro do banco (Vault) e nunca aparece em arquivo.

-- trava por parcela: impede duas execuções simultâneas de cobrarem a mesma parcela
alter table public.charges add column if not exists auto_lock timestamptz;

do $$ begin
  if not exists (select 1 from vault.secrets where name = 'autopay_cron_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'autopay_cron_secret');
  end if;
end $$;

create or replace function public.autopay_cron_ok(p text)
returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'autopay_cron_secret' and decrypted_secret = p)
$$;
revoke all on function public.autopay_cron_ok(text) from public, anon, authenticated;
grant execute on function public.autopay_cron_ok(text) to service_role;

-- o cron autopay-daily passa a enviar o cabeçalho x-cron-secret
select cron.alter_job(jobid, command := replace(command, '''::jsonb, body:=',
  '''::jsonb || jsonb_build_object(''x-cron-secret'', (select decrypted_secret from vault.decrypted_secrets where name = ''autopay_cron_secret'')), body:='))
from cron.job where jobname = 'autopay-daily' and command not like '%x-cron-secret%';
