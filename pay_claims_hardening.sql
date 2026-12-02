-- Endurecimento do "Já paguei" (rodar no projeto inglês; o schema es usa views sobre public).
-- Substitui a policy de pay_claims_setup.sql e a função pay_match_claims de pay_review_setup.sql.
-- Depois de rodar um daqueles dois arquivos de novo, rodar este em seguida.

-- o aluno só avisa pagamento de cobrança própria e em aberto, e não escreve os campos de OCR/alerta
drop policy if exists pay_claims_own_ins on public.pay_claims;
create policy pay_claims_own_ins on public.pay_claims for insert to authenticated with check (
  user_id = auth.uid()
  and status = 'pendente'
  and ocr_amount is null and ocr_currency is null and ocr_payer is null and ocr_ref is null and ocr_at is null
  and alerted_at is null
  and (proof_path is null or (starts_with(proof_path, auth.uid()::text || '/') and strpos(proof_path, '..') = 0))
  and exists (select 1 from public.charges ch join public.subs s on s.id = ch.sub_id
              where ch.id = pay_claims.charge_id and ch.paid_on is null and s.user_id = auth.uid())
);

-- baixa automática só com pagador conhecido (apelido ou nome lido) ou número exato da transferência Wise.
-- Sem a baixa por "único candidato"; o apelido só é aprendido quando o número da transferência confere.
create or replace function public.pay_match_claims()
returns int language plpgsql security definer set search_path to 'public' as $$
declare k record; c record; n int := 0; nm text; rd text; iref text; ipay text; isrc text; byref boolean; disc numeric; amts numeric[];
begin
  for k in select * from pay_claims where status='pendente' order by created_at loop
    select ch.* into c from charges ch join subs s on s.id=ch.sub_id
      where ch.id=k.charge_id and ch.paid_on is null and s.user_id=k.user_id;
    if not found then continue; end if;
    disc := case when c.currency='EUR' then coalesce(public.pricing_xfer(c.amount), case c.amount when 53 then 50 when 178 then 168 when 380 then 360 when 55 then 50 when 180 then 168 when 390 then 360 when 124 then 120 else round(c.amount*0.97,2) end) else c.amount end;
    amts := array[c.amount, disc,
      (public.charge_quote(c.id, c.amount)->>'total')::numeric,
      (public.charge_quote(c.id, disc)->>'total')::numeric,
      (public.charge_quote(c.id, null, null, 'transfer')->>'base')::numeric,
      (public.charge_quote(c.id, null, null, 'transfer')->>'total')::numeric];
    if k.ocr_amount is not null and (not (k.ocr_amount = any(amts)) or (k.ocr_currency is not null and k.ocr_currency<>c.currency)) then continue; end if;
    nm := lower(translate(coalesce(k.ocr_payer,''),'ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç','AAAAEEIOOOUCaaaaeeiooouc'));
    rd := regexp_replace(coalesce(k.ocr_ref,''), '\D', '', 'g');
    iref := null;
    select p.ref, p.payer, p.source, (p.source='wise' and length(rd)>=8 and p.ref='wise-'||rd)
      into iref, ipay, isrc, byref
      from pay_inbox p
      where p.status='conferir' and p.currency=c.currency and p.amount = any(amts)
        and (exists(select 1 from pay_aliases a where a.user_id=k.user_id and a.alias=lower(translate(coalesce(p.payer,''),'ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç','AAAAEEIOOOUCaaaaeeiooouc')))
             or (nm<>'' and lower(translate(coalesce(p.payer,''),'ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç','AAAAEEIOOOUCaaaaeeiooouc')) = nm)
             or (p.source='wise' and length(rd)>=8 and p.ref='wise-'||rd))
      order by (p.source='wise' and length(rd)>=8 and p.ref='wise-'||rd) desc, p.received_at limit 1;
    if iref is null then continue; end if;
    update charges set paid_on=current_date, note='Baixa automática (comprovante + '||isrc||' '||iref||')' where id=c.id;
    update pay_claims set status='confirmado' where id=k.id;
    update pay_inbox set status='baixado', charge_id=c.id, user_id=k.user_id where ref=iref;
    if byref then
      insert into pay_aliases(alias,user_id)
        select lower(translate(coalesce(ipay,''),'ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç','AAAAEEIOOOUCaaaaeeiooouc')),k.user_id
        where coalesce(ipay,'')<>'' on conflict (alias) do nothing;
    end if;
    n := n+1;
  end loop;
  return n;
end $$;
revoke all on function public.pay_match_claims() from public, anon, authenticated;
