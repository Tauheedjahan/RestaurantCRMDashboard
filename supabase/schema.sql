-- Run this SQL in your Supabase Dashboard -> SQL Editor -> New Query

-- 1. User profiles table (synced with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  restaurant_name text not null default 'Saffron Plate',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- 2. Restaurant CRM workspace data table (per authenticated user)
create table if not exists public.crm_workspaces (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.crm_workspaces enable row level security;

create policy "Users can read own workspace"
  on public.crm_workspaces for select
  using (auth.uid() = user_id);

create policy "Users can insert own workspace"
  on public.crm_workspaces for insert
  with check (auth.uid() = user_id);

create policy "Users can update own workspace"
  on public.crm_workspaces for update
  using (auth.uid() = user_id);

create policy "Users can delete own workspace"
  on public.crm_workspaces for delete
  using (auth.uid() = user_id);

-- 3. Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'Owner'), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
