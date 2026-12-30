-- Rode este SQL no Supabase (SQL Editor) uma única vez.

create table if not exists public.customers (
  email text primary key,
  name text,
  status text not null default 'active' check (status in ('active', 'refunded')),
  plan text default 'planner-2027',
  order_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.customers enable row level security;

-- O app (usuária logada) só pode LER; a liberação vem do webhook (service role).
revoke all on public.customers from anon, authenticated;
grant select on public.customers to authenticated;
grant all on public.customers to service_role;

-- Cada pessoa logada só consegue ler a PRÓPRIA linha (pelo e-mail do login).
drop policy if exists "ler o próprio acesso" on public.customers;
create policy "ler o próprio acesso" on public.customers
  for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

-- Ninguém escreve pelo app: só a Edge Function (com a service role) insere/atualiza.

-- ─────────────────────────────────────────────────────────────
-- Trava do magic link: só cria login para e-mail que está em customers com status 'active'.
-- Quem não comprou nem recebe o e-mail (o Supabase recusa criar o usuário).
create or replace function public.only_customers_can_sign_up()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.customers c
    where lower(c.email) = lower(new.email) and c.status = 'active'
  ) then
    raise exception 'EMAIL_NAO_COMPRADOR';
  end if;
  return new;
end;
$$;

drop trigger if exists only_customers_can_sign_up on auth.users;
create trigger only_customers_can_sign_up
  before insert on auth.users
  for each row execute function public.only_customers_can_sign_up();

-- ─────────────────────────────────────────────────────────────
-- Dados do planner de cada cliente (tudo o que ela faz no app, num JSON só).
-- Cada pessoa só lê e grava a PRÓPRIA linha, e só enquanto a compra estiver ativa.
create table if not exists public.planner_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  version int not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.planner_data enable row level security;

revoke all on public.planner_data from anon, authenticated;
grant select, insert, update on public.planner_data to authenticated;
grant all on public.planner_data to service_role;

create or replace function public.has_active_purchase()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.customers c
    where lower(c.email) = lower(auth.jwt() ->> 'email') and c.status = 'active'
  );
$$;

drop policy if exists "ler os próprios dados" on public.planner_data;
create policy "ler os próprios dados" on public.planner_data
  for select to authenticated
  using (user_id = auth.uid() and public.has_active_purchase());

drop policy if exists "criar os próprios dados" on public.planner_data;
create policy "criar os próprios dados" on public.planner_data
  for insert to authenticated
  with check (user_id = auth.uid() and public.has_active_purchase());

drop policy if exists "salvar os próprios dados" on public.planner_data;
create policy "salvar os próprios dados" on public.planner_data
  for update to authenticated
  using (user_id = auth.uid() and public.has_active_purchase())
  with check (user_id = auth.uid() and public.has_active_purchase());
