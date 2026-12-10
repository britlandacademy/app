-- Britland: falhas da IA (Gemini) no painel do professor. Aba Estatisticas > IA, aviso no Inicio e notificacao.
-- PARTE 1 roda no projeto do INGLES (isrvmwebubjcvzxkorpf). PARTE 2 roda no projeto do ESPANHOL (utjiyhjoretlgnlqpxrk).
-- Troque CHAVE_SECRETA pelo mesmo valor nas duas partes (nao deixe a chave real neste arquivo).

/* ===================== PARTE 1: INGLES ===================== */
create table if not exists public.ai_errors(
  id bigserial primary key, fn text not null, msg text, created_at timestamptz not null default now()
);
alter table public.ai_errors add column if not exists src text not null default 'en';
create index if not exists ai_errors_created_idx on public.ai_errors(created_at desc);
alter table public.ai_errors enable row level security;

alter table public.stats_settings add column if not exists ai_on boolean not null default true;
alter table public.stats_settings add column if not exists ai_limit int not null default 3;

-- chave para o projeto do espanhol enviar as falhas dele para ca
create table if not exists public.ai_ingest(id int primary key default 1 check (id = 1), key text not null);
alter table public.ai_ingest enable row level security;
insert into public.ai_ingest(id, key) values (1, 'CHAVE_SECRETA') on conflict (id) do update set key = excluded.key;

create or replace function public.ai_log_ingest(p_key text, p_fn text, p_msg text)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if p_key is null or not exists(select 1 from ai_ingest where key = p_key) then return; end if;
  insert into ai_errors(fn, msg, src) values (left(coalesce(p_fn,'?'),60), left(coalesce(p_msg,''),500), 'es');
end $$;
revoke all on function public.ai_log_ingest(text,text,text) from public;
grant execute on function public.ai_log_ingest(text,text,text) to anon, authenticated;

create or replace function public.ai_fn_label(p_fn text, p_src text)
returns text language sql immutable as $$
  select case p_fn when 'pay-ocr' then 'Leitura de comprovantes' when 'weekly-tips' then 'Dicas da semana' when 'ai-text' then 'Legendas'
    when 'review-help' then 'Rascunho de avaliação' when 'placement-speech' then 'Fala do nivelamento' when 'placement-map' then 'Mapa do nivelamento'
    when 'acessos-weekly' then 'Relatório de Acessos' when 'leo-chat' then 'Leo' else coalesce(p_fn,'IA') end
  || case when p_src = 'es' then ' (espanhol)' else '' end
$$;

-- notificacao: quando o mesmo recurso falha ai_limit vezes em 1 hora (uma vez por hora; so entre 9h e 19h de Brasilia)
create or replace function public.trg_ai_alert()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare s record; who uuid; n int; h int;
begin
  begin
    if new.fn = 'selftest' then return new; end if;
    select * into s from stats_settings where id = 1;
    if s is null or not s.ai_on then return new; end if;
    h := extract(hour from now() at time zone 'America/Sao_Paulo');
    if h < 9 or h >= 19 then return new; end if;
    select count(*) into n from ai_errors where fn = new.fn and src = new.src and created_at > now() - interval '1 hour';
    if n <> s.ai_limit then return new; end if;
    select id into who from profiles where coalesce(is_admin,false) order by created_at limit 1;
    if who is null then return new; end if;
    insert into teacher_events(student_id, kind, label) values (who, 'msg',
      'IA com problema: ' || ai_fn_label(new.fn, new.src) || ' falhou ' || n || ' vezes na última hora. Veja em Estatísticas, IA.');
  exception when others then null;
  end;
  return new;
end $$;
drop trigger if exists ai_errors_alert on public.ai_errors;
create trigger ai_errors_alert after insert on public.ai_errors for each row execute function public.trg_ai_alert();

-- aviso no Inicio do painel: um por recurso por dia quando passa do limite em 24 h
-- (acrescentado em panel_avisos como mais um "union all"; ver a funcao completa no banco)

/* ===================== PARTE 2: ESPANHOL ===================== */
-- create table if not exists public.ai_fwd(id int primary key default 1 check (id = 1), url text not null, anon text not null, key text not null);
-- alter table public.ai_fwd enable row level security;
-- insert into public.ai_fwd values (1, 'https://isrvmwebubjcvzxkorpf.supabase.co/rest/v1/rpc/ai_log_ingest', 'ANON_DO_INGLES', 'CHAVE_SECRETA') on conflict (id) do update set url = excluded.url, anon = excluded.anon, key = excluded.key;
-- create or replace function public.trg_ai_fwd() returns trigger language plpgsql security definer set search_path to 'public' as $$
-- declare f record;
-- begin
--   begin
--     if new.fn = 'selftest' then return new; end if;
--     select * into f from ai_fwd where id = 1; if f is null then return new; end if;
--     perform net.http_post(url := f.url, headers := jsonb_build_object('content-type','application/json','apikey',f.anon,'authorization','Bearer '||f.anon),
--       body := jsonb_build_object('p_key', f.key, 'p_fn', new.fn, 'p_msg', new.msg));
--   exception when others then null;
--   end;
--   return new;
-- end $$;
-- drop trigger if exists ai_errors_fwd on public.ai_errors;
-- create trigger ai_errors_fwd after insert on public.ai_errors for each row execute function public.trg_ai_fwd();
