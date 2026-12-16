-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- Safe to run multiple times (idempotent)

-- 1. Create grocery_lists table
create table if not exists public.grocery_lists (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 120),
  status text not null default 'active' check (status in ('active', 'completed')),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

-- 2. Create grocery_items table
create table if not exists public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.grocery_lists(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 160),
  quantity text check (quantity is null or char_length(quantity) <= 80),
  note text check (note is null or char_length(note) <= 300),
  checked boolean not null default false,
  added_by uuid references auth.users(id) on delete set null default auth.uid(),
  added_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_grocery_items_list_id on public.grocery_items(list_id);

-- 3. Grant table permissions to signed-in users
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.grocery_lists to authenticated;
grant select, insert, update, delete on table public.grocery_items to authenticated;

-- 4. Enable Row Level Security (RLS)
alter table public.grocery_lists enable row level security;
alter table public.grocery_items enable row level security;

-- 5. Shared family policies (all authenticated family accounts can read and collaborate)
drop policy if exists "Family members can read grocery lists" on public.grocery_lists;
create policy "Family members can read grocery lists"
  on public.grocery_lists for select
  to authenticated
  using (true);

drop policy if exists "Family members can create grocery lists" on public.grocery_lists;
create policy "Family members can create grocery lists"
  on public.grocery_lists for insert
  to authenticated
  with check (true);

drop policy if exists "Family members can update grocery lists" on public.grocery_lists;
create policy "Family members can update grocery lists"
  on public.grocery_lists for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Family members can delete grocery lists" on public.grocery_lists;
create policy "Family members can delete grocery lists"
  on public.grocery_lists for delete
  to authenticated
  using (true);

drop policy if exists "Family members can read grocery items" on public.grocery_items;
create policy "Family members can read grocery items"
  on public.grocery_items for select
  to authenticated
  using (true);

drop policy if exists "Family members can create grocery items" on public.grocery_items;
create policy "Family members can create grocery items"
  on public.grocery_items for insert
  to authenticated
  with check (true);

drop policy if exists "Family members can update grocery items" on public.grocery_items;
create policy "Family members can update grocery items"
  on public.grocery_items for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Family members can delete grocery items" on public.grocery_items;
create policy "Family members can delete grocery items"
  on public.grocery_items for delete
  to authenticated
  using (true);

-- 6. Enable Realtime updates across family devices safely
do $$
begin
  alter publication supabase_realtime add table public.grocery_lists;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.grocery_items;
exception
  when duplicate_object then null;
end $$;

notify pgrst, 'reload schema';
