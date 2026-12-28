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

-- Cada pessoa logada só consegue ler a PRÓPRIA linha (pelo e-mail do login).
drop policy if exists "ler o próprio acesso" on public.customers;
create policy "ler o próprio acesso" on public.customers
  for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

-- Ninguém escreve pelo app: só a Edge Function (com a service role) insere/atualiza.
