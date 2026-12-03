-- Kreativalab (www.kreativalab.ch) — Sistema Preventivi (Quotes) per Agenti & Admin
-- PostgreSQL / Supabase Migration + Sequence KL-YYYY-0001 + RLS Policies

create sequence if not exists public.quote_number_seq
  start with 1
  increment by 1
  minvalue 1
  no maxvalue
  cache 1;

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  number text not null unique check (number ~ '^KL-\d{4}-\d{4,}$'),
  affiliate_id uuid not null references public.affiliates(id) on delete cascade,
  lead_id uuid references public.affiliate_leads(id) on delete set null,
  client_name text not null,
  client_company text,
  client_email text,
  client_phone text,
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  discount_pct numeric(5,2) not null default 0 check (discount_pct >= 0 and discount_pct <= 10),
  total_one_off numeric(12,2) not null default 0 check (total_one_off >= 0),
  total_monthly numeric(12,2) not null default 0 check (total_monthly >= 0),
  status text not null default 'draft' check (status in ('draft', 'pending_review', 'sent', 'accepted', 'rejected')),
  valid_until date not null default ((now() at time zone 'Europe/Zurich')::date + 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_quotes_affiliate_id on public.quotes (affiliate_id);
create index if not exists idx_quotes_lead_id on public.quotes (lead_id);
create index if not exists idx_quotes_status on public.quotes (status);
create index if not exists idx_quotes_created_at on public.quotes (created_at desc);

create or replace function public.assign_quote_number()
returns trigger
language plpgsql
as $$
declare
  quote_year text;
  seq_val bigint;
begin
  if new.number is null or length(trim(new.number)) = 0 then
    quote_year := to_char(coalesce(new.created_at, now()) at time zone 'Europe/Zurich', 'YYYY');
    seq_val := nextval('public.quote_number_seq');
    new.number := 'KL-' || quote_year || '-' || lpad(seq_val::text, 4, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_quotes_assign_number on public.quotes;
create trigger trg_quotes_assign_number
  before insert on public.quotes
  for each row execute function public.assign_quote_number();

drop trigger if exists trg_quotes_updated_at on public.quotes;
create trigger trg_quotes_updated_at
  before update on public.quotes
  for each row execute function public.set_updated_at();

alter table public.quotes enable row level security;

drop policy if exists quotes_admin_all on public.quotes;
create policy quotes_admin_all on public.quotes
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists quotes_affiliate_select on public.quotes;
create policy quotes_affiliate_select on public.quotes
  for select to authenticated
  using (affiliate_id = public.current_affiliate_id());

drop policy if exists quotes_affiliate_insert on public.quotes;
create policy quotes_affiliate_insert on public.quotes
  for insert to authenticated
  with check (affiliate_id = public.current_affiliate_id());

grant all privileges on table public.quotes to postgres, anon, authenticated, service_role;
grant usage, select on sequence public.quote_number_seq to postgres, anon, authenticated, service_role;
grant execute on function public.assign_quote_number() to postgres, anon, authenticated, service_role;
