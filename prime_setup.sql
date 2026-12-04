-- Britland Prime (aplicado no projeto EN em 2026-12-03). Tabela, RLS e RPCs; public_profile ganhou a chave 'prime' (months, since, hidden).
create table if not exists public.prime(
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text, months int not null check (months in (6,12)), discount numeric not null,
  since_year int not null default extract(year from now())::int,
  started_at timestamptz not null default now(), ends_at date not null,
  window_days int not null default 14, window_ends date not null,
  full_cents int, value_cents int, card_brand text, card_last4 text,
  status text not null default 'active' check (status in ('active','withdrawn','ended','released')),
  withdrawn_at timestamptz, hide_public boolean not null default false, created_at timestamptz not null default now());
alter table public.prime enable row level security;
create policy prime_sel on public.prime for select using (user_id = auth.uid() or public.is_admin());
create policy prime_upd_admin on public.prime for update using (public.is_admin());
create or replace function public.prime_set_hidden(p_hide boolean) returns void language sql security definer set search_path=public as $$
  update public.prime set hide_public = coalesce(p_hide,false) where user_id = auth.uid(); $$;
create or replace function public.prime_public(p_uids uuid[]) returns table(user_id uuid, months int, since_year int) language sql stable security definer set search_path=public as $$
  select p.user_id, p.months, p.since_year from public.prime p where auth.uid() is not null and p.user_id = any(p_uids) and p.status='active' and not p.hide_public; $$;

-- Prime à vista (aplicado em 2026-12-04): coluna via, emissão por trigger em checkouts (avista6/avista12 pagos) e RPC prime_grant (admin, para transferência/Wise/Revolut).
alter table public.prime add column if not exists via text not null default 'card' check (via in ('card','avista'));
-- funções prime_issue, prime_from_checkout (trigger trg_prime_from_checkout) e prime_grant: ver migração britland_prime_avista no projeto.
