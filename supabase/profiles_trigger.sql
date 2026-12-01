-- ============================================================================
-- Bloom & Co. — Tabel public.profiles, GRANT, RLS & SQL Trigger (SECURITY DEFINER)
-- Jalankan seluruh query ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Pastikan tabel public.profiles dan seluruh kolomnya lengkap
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text unique not null,
  whatsapp text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  default_address text,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists auth_user_id uuid references auth.users(id) on delete cascade;
alter table public.profiles add column if not exists full_name text not null default '';
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists whatsapp text not null default '';
alter table public.profiles add column if not exists role text not null default 'customer';
alter table public.profiles add column if not exists default_address text;
alter table public.profiles add column if not exists created_at timestamptz not null default now();

create unique index if not exists idx_profiles_email_unique on public.profiles(email);
create unique index if not exists idx_profiles_auth_user_id_unique on public.profiles(auth_user_id);

-- 2. Hak akses (GRANT) & Row Level Security (RLS)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on table public.profiles to anon, authenticated, service_role;

alter table public.profiles enable row level security;

drop policy if exists "Allow public read profiles" on public.profiles;
create policy "Allow public read profiles" on public.profiles
  for select to anon, authenticated using (true);

drop policy if exists "Allow public insert profiles" on public.profiles;
create policy "Allow public insert profiles" on public.profiles
  for insert to anon, authenticated with check (true);

drop policy if exists "Allow public update profiles" on public.profiles;
create policy "Allow public update profiles" on public.profiles
  for update to anon, authenticated using (true) with check (true);

-- 3. Fungsi Trigger SECURITY DEFINER: auto-insert ke public.profiles saat user daftar
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id_type text;
  v_email text;
  v_full_name text;
  v_whatsapp text;
  v_role text;
  v_address text;
begin
  v_email := lower(coalesce(new.email, ''));
  v_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    split_part(coalesce(new.email, 'User'), '@', 1)
  );
  v_whatsapp := coalesce(trim(new.raw_user_meta_data->>'whatsapp'), '');
  v_role := case
    when coalesce(new.raw_user_meta_data->>'role', 'customer') = 'admin' then 'admin'
    else 'customer'
  end;
  v_address := nullif(trim(new.raw_user_meta_data->>'default_address'), '');

  select data_type
  into v_id_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'profiles'
    and column_name = 'id';

  if v_id_type = 'uuid' then
    execute '
      insert into public.profiles (
        id, auth_user_id, full_name, email, whatsapp, role, default_address, created_at
      ) values (
        $1, $1, $2, $3, $4, $5, $6, $7
      )
      on conflict (email) do update set
        auth_user_id = excluded.auth_user_id,
        full_name = coalesce(nullif(excluded.full_name, ''''), public.profiles.full_name),
        whatsapp = coalesce(nullif(excluded.whatsapp, ''''), public.profiles.whatsapp),
        default_address = coalesce(excluded.default_address, public.profiles.default_address)
    ' using new.id, v_full_name, v_email, v_whatsapp, v_role, v_address, coalesce(new.created_at, now());
  else
    execute '
      insert into public.profiles (
        id, auth_user_id, full_name, email, whatsapp, role, default_address, created_at
      ) values (
        $1, $2, $3, $4, $5, $6, $7, $8
      )
      on conflict (email) do update set
        auth_user_id = excluded.auth_user_id,
        full_name = coalesce(nullif(excluded.full_name, ''''), public.profiles.full_name),
        whatsapp = coalesce(nullif(excluded.whatsapp, ''''), public.profiles.whatsapp),
        default_address = coalesce(excluded.default_address, public.profiles.default_address)
    ' using new.id::text, new.id, v_full_name, v_email, v_whatsapp, v_role, v_address, coalesce(new.created_at, now());
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- 4. Backfill akun yang sudah terlanjur terdaftar di auth.users sebelumnya
do $$
declare
  v_id_type text;
begin
  select data_type
  into v_id_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'profiles'
    and column_name = 'id';

  if v_id_type = 'uuid' then
    execute '
      insert into public.profiles (
        id, auth_user_id, full_name, email, whatsapp, role, default_address, created_at
      )
      select
        u.id,
        u.id,
        coalesce(nullif(trim(u.raw_user_meta_data->>''full_name''), ''''), split_part(coalesce(u.email, ''User''), ''@'', 1)),
        lower(coalesce(u.email, '''')),
        coalesce(trim(u.raw_user_meta_data->>''whatsapp''), ''''),
        case when coalesce(u.raw_user_meta_data->>''role'', ''customer'') = ''admin'' then ''admin'' else ''customer'' end,
        nullif(trim(u.raw_user_meta_data->>''default_address''), ''''),
        coalesce(u.created_at, now())
      from auth.users u
      where u.email is not null
      on conflict (email) do update set
        auth_user_id = excluded.auth_user_id,
        full_name = coalesce(nullif(excluded.full_name, ''''), public.profiles.full_name),
        whatsapp = coalesce(nullif(excluded.whatsapp, ''''), public.profiles.whatsapp),
        default_address = coalesce(excluded.default_address, public.profiles.default_address)
    ';
  else
    execute '
      insert into public.profiles (
        id, auth_user_id, full_name, email, whatsapp, role, default_address, created_at
      )
      select
        u.id::text,
        u.id,
        coalesce(nullif(trim(u.raw_user_meta_data->>''full_name''), ''''), split_part(coalesce(u.email, ''User''), ''@'', 1)),
        lower(coalesce(u.email, '''')),
        coalesce(trim(u.raw_user_meta_data->>''whatsapp''), ''''),
        case when coalesce(u.raw_user_meta_data->>''role'', ''customer'') = ''admin'' then ''admin'' else ''customer'' end,
        nullif(trim(u.raw_user_meta_data->>''default_address''), ''''),
        coalesce(u.created_at, now())
      from auth.users u
      where u.email is not null
      on conflict (email) do update set
        auth_user_id = excluded.auth_user_id,
        full_name = coalesce(nullif(excluded.full_name, ''''), public.profiles.full_name),
        whatsapp = coalesce(nullif(excluded.whatsapp, ''''), public.profiles.whatsapp),
        default_address = coalesce(excluded.default_address, public.profiles.default_address)
    ';
  end if;
end $$;
