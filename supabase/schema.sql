-- ============================================================================
-- Bloom & Co. Florist — Complete Supabase PostgreSQL Schema, RLS & Seed Data
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Tabel Pilihan Ukuran Buket (CRUD dari Admin)
create table if not exists public.bouquet_sizes (
  id text primary key,
  size text not null,
  label text not null,
  stems_note text not null default '',
  price_add integer not null default 0 check (price_add >= 0),
  sort_order integer not null default 0
);

-- 2. Tabel Pilihan Warna Kertas Wrapping (CRUD dari Admin)
create table if not exists public.wrapping_colors (
  id text primary key,
  name text not null,
  hex text not null,
  border_hex text not null,
  description text not null default '',
  sort_order integer not null default 0
);

-- 3. Tabel Produk Buket
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  name text not null,
  category text not null check (category in ('Graduation', 'Anniversary', 'Wedding', 'Romantic')),
  base_price integer not null check (base_price > 0),
  image_url text not null,
  stock_status text not null check (stock_status in ('Tersedia', 'Stok Terbatas', 'Habis')),
  stock_count integer not null default 0 check (stock_count >= 0),
  description text not null default '',
  floral_notes text[] not null default '{}',
  available_size_ids text[] not null default '{}',
  available_wrapping_ids text[] not null default '{}',
  size_price_overrides jsonb not null default '{}'::jsonb,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Jika tabel products sudah dibuat sebelumnya, tambahkan kolom opsional ukuran & wrapping
alter table public.products add column if not exists description text not null default '';
alter table public.products add column if not exists floral_notes text[] not null default '{}';
alter table public.products add column if not exists available_size_ids text[] not null default '{}';
alter table public.products add column if not exists available_wrapping_ids text[] not null default '{}';
alter table public.products add column if not exists size_price_overrides jsonb not null default '{}'::jsonb;
alter table public.products add column if not exists featured boolean not null default false;
alter table public.products add column if not exists updated_at timestamptz not null default now();

-- 4. Tabel Pesanan
create table if not exists public.orders (
  id text primary key,
  order_number text unique not null,
  buyer_name text not null,
  buyer_whatsapp text not null,
  recipient_name text not null,
  recipient_whatsapp text not null,
  delivery_address text not null,
  delivery_notes text,
  delivery_date date not null,
  delivery_slot text not null check (delivery_slot in ('09:00-12:00', '13:00-16:00', '16:00-19:00')),
  payment_method text not null check (payment_method in ('Transfer BCA', 'Transfer Mandiri', 'QRIS Statis')),
  subtotal integer not null,
  delivery_fee integer not null default 0,
  total_amount integer not null,
  status text not null default 'Menunggu Konfirmasi' check (status in ('Menunggu Konfirmasi', 'Sedang Dirangkai', 'Dalam Pengiriman', 'Selesai')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Tabel Item Buket per Pesanan
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  product_name text not null,
  product_image text not null,
  category text not null,
  size text not null,
  wrapping_color_name text not null,
  wrapping_color_hex text not null,
  greeting_card_message text not null default '',
  unit_price integer not null,
  quantity integer not null check (quantity > 0),
  line_total integer not null
);

-- Lepaskan constraint check size lama jika sebelumnya dibatasi 3 ukuran saja
alter table public.order_items drop constraint if exists order_items_size_check;

-- 6. Tabel Profil Pengguna (terhubung ke Supabase Auth)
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

-- Index untuk pencarian & sorting cepat
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_orders_order_number on public.orders(order_number);
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- ============================================================================
-- 7. Hak Akses (GRANT) & Row Level Security (RLS)
-- ============================================================================
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
alter table public.bouquet_sizes enable row level security;
alter table public.wrapping_colors enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "Allow public access bouquet_sizes" on public.bouquet_sizes;
create policy "Allow public access bouquet_sizes" on public.bouquet_sizes
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow public access wrapping_colors" on public.wrapping_colors;
create policy "Allow public access wrapping_colors" on public.wrapping_colors
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow public read products" on public.products;
create policy "Allow public read products" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "Allow public write products" on public.products;
create policy "Allow public write products" on public.products
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow public read orders" on public.orders;
create policy "Allow public read orders" on public.orders
  for select to anon, authenticated using (true);

drop policy if exists "Allow public insert orders" on public.orders;
create policy "Allow public insert orders" on public.orders
  for insert to anon, authenticated with check (true);

drop policy if exists "Allow public update orders" on public.orders;
create policy "Allow public update orders" on public.orders
  for update to anon, authenticated using (true) with check (true);

drop policy if exists "Allow public read order_items" on public.order_items;
create policy "Allow public read order_items" on public.order_items
  for select to anon, authenticated using (true);

drop policy if exists "Allow public insert order_items" on public.order_items;
create policy "Allow public insert order_items" on public.order_items
  for insert to anon, authenticated with check (true);

drop policy if exists "Allow public read profiles" on public.profiles;
create policy "Allow public read profiles" on public.profiles
  for select to anon, authenticated using (true);

drop policy if exists "Allow public insert profiles" on public.profiles;
create policy "Allow public insert profiles" on public.profiles
  for insert to anon, authenticated with check (true);

drop policy if exists "Allow public update profiles" on public.profiles;
create policy "Allow public update profiles" on public.profiles
  for update to anon, authenticated using (true) with check (true);

-- Trigger otomatis sinkronisasi user baru Supabase Auth (auth.users) -> public.profiles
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

-- Backfill akun auth.users yang sudah terlanjur daftar sebelum trigger dibuat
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

-- ============================================================================
-- 8. Migrasi Data Dummy Awal (Idempotent — aman dijalankan berulang kali)
-- ============================================================================
insert into public.bouquet_sizes (id, size, label, stems_note, price_add, sort_order) values
  ('size-regular', 'Regular', 'Regular', '7–9 tangkai pilihan', 0, 1),
  ('size-medium', 'Medium', 'Medium', '12–15 tangkai + foliage penuh', 120000, 2),
  ('size-large', 'Large', 'Large', '20–24 tangkai signature grand', 245000, 3)
on conflict (id) do nothing;

insert into public.wrapping_colors (id, name, hex, border_hex, description, sort_order) values
  ('soft-pink', 'Soft Pink', '#F2C6CC', '#DCA7AF', 'Nuansa lembut romantis dengan pita satin blush.', 1),
  ('sage-green', 'Sage Green', '#4A6B5D', '#385247', 'Kesan natural botanical khas atelier Bloom & Co.', 2),
  ('kraft-brown', 'Kraft Brown', '#B8926A', '#97734D', 'Tekstur kertas kraft organik hangat dan estetik.', 3),
  ('cream-white', 'Cream White', '#F5EFE6', '#D8CEC0', 'Bersih, klasik, dan elegan untuk momen sakral.', 4),
  ('midnight-black', 'Midnight Black', '#232725', '#111312', 'Kontras modern mewah dengan sentuhan editorial.', 5)
on conflict (id) do nothing;

insert into public.products (
  id, slug, name, category, base_price, image_url, stock_status, stock_count,
  description, floral_notes, featured, created_at, updated_at
) values
  (
    'prd-01', 'serenade-blush-peony', 'Serenade Blush Peony', 'Romantic', 365000,
    'https://images.unsplash.com/photo-1562690868-60bbe7293e94?auto=format&fit=crop&w=1000&q=80',
    'Tersedia', 14,
    'Rangkaian romantis perpaduan peony merah muda lembut, mawar taman krem, dan daun eucalyptus segar yang menghadirkan keharuman menenangkan.',
    array['Pink Peony', 'Cream Garden Rose', 'Silver Dollar Eucalyptus'],
    true, '2026-11-10T08:00:00.000Z', '2026-11-24T09:30:00.000Z'
  ),
  (
    'prd-02', 'soleil-graduation-sunflower', 'Soleil Graduation Joy', 'Graduation', 275000,
    'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1000&q=80',
    'Tersedia', 18,
    'Bunga matahari cerah melambangkan langkah awal yang penuh harapan, dipadukan dengan chamomile dan statice putih untuk perayaan kelulusan istimewa.',
    array['Sunflower', 'Chamomile', 'White Statice', 'Ruscus'],
    true, '2026-11-11T08:00:00.000Z', '2026-11-24T09:30:00.000Z'
  ),
  (
    'prd-03', 'amara-eternal-anniversary', 'Amara Eternal Rose', 'Anniversary', 410000,
    'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1000&q=80',
    'Tersedia', 9,
    'Buket klasik mawar impor pilihan dengan gradasi blush hingga rosewood, dirangkai dalam gaya hand-tied yang anggun untuk merayakan hari jadi.',
    array['Ecuador Rose', 'Spray Rose', 'Baby''s Breath', 'Olive Leaf'],
    true, '2026-11-12T08:00:00.000Z', '2026-11-24T09:30:00.000Z'
  ),
  (
    'prd-04', 'ivory-atelier-bridal', 'Ivory Atelier Bridal', 'Wedding', 540000,
    'https://images.unsplash.com/photo-1711002959733-aabb577c8d01?auto=format&fit=crop&w=1000&q=80',
    'Stok Terbatas', 4,
    'Komposisi mawar putih O''Hara yang harum, lisianthus gading, dan dedaunan sage lembut. Dirancang khusus untuk momen akad maupun resepsi.',
    array['White O''Hara Rose', 'Ivory Lisianthus', 'Waxflower', 'Eucalyptus'],
    true, '2026-11-13T08:00:00.000Z', '2026-11-25T10:00:00.000Z'
  ),
  (
    'prd-05', 'spring-tulip-whisper', 'Spring Tulip Whisper', 'Romantic', 385000,
    'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=1000&q=80',
    'Tersedia', 11,
    'Tulip Belanda segar dalam palet pastel hangat dengan sentuhan minimalis modern. Pilihan sempurna untuk ungkapan kasih yang tulus dan manis.',
    array['Dutch Tulip', 'Sweet Pea', 'Seeded Eucalyptus'],
    false, '2026-11-14T08:00:00.000Z', '2026-11-24T09:30:00.000Z'
  ),
  (
    'prd-06', 'meadow-laureate-bouquet', 'Meadow Laureate Mix', 'Graduation', 255000,
    'https://images.unsplash.com/photo-1764380745112-607d80af5d74?auto=format&fit=crop&w=1000&q=80',
    'Tersedia', 16,
    'Perpaduan bunga musiman warna pastel ceria dengan sentuhan daisy dan carnation yang tahan segar sepanjang acara foto wisuda.',
    array['Pastel Carnation', 'Daisy', 'Solidago', 'Parvifolia'],
    false, '2026-11-15T08:00:00.000Z', '2026-11-24T09:30:00.000Z'
  ),
  (
    'prd-07', 'velvet-blush-milestone', 'Velvet Blush Milestone', 'Anniversary', 345000,
    'https://images.unsplash.com/photo-1523693916903-027d144a2b7d?auto=format&fit=crop&w=1000&q=80',
    'Tersedia', 10,
    'Buket lembut penuh tekstur dengan mawar pink pastel, ranunculus, dan filler bunga liar yang merayakan setiap tahun kebersamaan.',
    array['Blush Rose', 'Ranunculus', 'Astilbe', 'Dusty Miller'],
    false, '2026-11-16T08:00:00.000Z', '2026-11-24T09:30:00.000Z'
  ),
  (
    'prd-08', 'alba-botanical-vow', 'Alba Botanical Vow', 'Wedding', 495000,
    'https://images.unsplash.com/photo-1552284696-91da120af7da?auto=format&fit=crop&w=1000&q=80',
    'Habis', 0,
    'Rangkaian pengantin bernuansa putih murni dan hijau sage organik dengan finishing pita sutra panjang yang menjuntai anggun.',
    array['White Rose', 'Anemone', 'Italian Ruscus'],
    false, '2026-11-17T08:00:00.000Z', '2026-11-25T16:00:00.000Z'
  )
on conflict (id) do nothing;

insert into public.orders (
  id, order_number, buyer_name, buyer_whatsapp, recipient_name, recipient_whatsapp,
  delivery_address, delivery_notes, delivery_date, delivery_slot, payment_method,
  subtotal, delivery_fee, total_amount, status, created_at, updated_at
) values
  (
    'ord-demo-101', 'BLM-2611-101', 'Nadia Kusuma', '081288901122',
    'Raka Pratama', '081288901122',
    'Jl. Kemang Raya No. 48, Bangka, Mampang Prapatan, Jakarta Selatan 12730',
    'Titipkan ke resepsionis lobby selatan bila belum diangkat.',
    '2026-11-27', '09:00-12:00', 'Transfer BCA',
    485000, 25000, 510000, 'Menunggu Konfirmasi',
    '2026-11-26T08:45:00.000Z', '2026-11-26T08:45:00.000Z'
  ),
  (
    'ord-demo-102', 'BLM-2611-102', 'Clarissa Wijaya', '081377654321',
    'Alya Maharani, S.Kom', '085611223344',
    'Gedung Balairung UI, Kampus Baru Depok, Beji, Kota Depok 16424',
    'Area pintu utama wisuda, hubungi penerima saat kurir tiba.',
    '2026-11-27', '13:00-16:00', 'QRIS Statis',
    520000, 0, 520000, 'Sedang Dirangkai',
    '2026-11-26T06:15:00.000Z', '2026-11-26T10:20:00.000Z'
  ),
  (
    'ord-demo-103', 'BLM-2611-103', 'Dimas Mahendra', '081199887766',
    'Sienna Putri', '081844556677',
    'Apartemen Senopati Suites Tower 2 Unit 14B, Kebayoran Baru, Jakarta Selatan',
    null,
    '2026-11-26', '16:00-19:00', 'Transfer Mandiri',
    410000, 25000, 435000, 'Dalam Pengiriman',
    '2026-11-25T15:10:00.000Z', '2026-11-26T14:05:00.000Z'
  )
on conflict (id) do nothing;

insert into public.order_items (
  id, order_id, product_id, product_name, product_image, category,
  size, wrapping_color_name, wrapping_color_hex, greeting_card_message,
  unit_price, quantity, line_total
) values
  (
    '11111111-1111-4111-8111-111111111101', 'ord-demo-101', 'prd-01',
    'Serenade Blush Peony',
    'https://images.unsplash.com/photo-1562690868-60bbe7293e94?auto=format&fit=crop&w=1000&q=80',
    'Romantic', 'Medium', 'Sage Green', '#4A6B5D',
    'Selamat ulang tahun yang ke-26, Raka. Terima kasih selalu menjadi rumah paling hangat untukku.',
    485000, 1, 485000
  ),
  (
    '11111111-1111-4111-8111-111111111102', 'ord-demo-102', 'prd-02',
    'Soleil Graduation Joy',
    'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1000&q=80',
    'Graduation', 'Large', 'Kraft Brown', '#B8926A',
    'Happy Graduation, Alya! Bangga banget sama perjalanan kamu sampai titik ini. Terus bersinar!',
    520000, 1, 520000
  ),
  (
    '11111111-1111-4111-8111-111111111103', 'ord-demo-103', 'prd-03',
    'Amara Eternal Rose',
    'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1000&q=80',
    'Anniversary', 'Regular', 'Soft Pink', '#F2C6CC',
    'Happy 3rd Anniversary, Sienna. Semoga langkah kita selalu sejalan dalam suka maupun sederhana.',
    410000, 1, 410000
  )
on conflict (id) do nothing;

-- ============================================================================
-- 9. Supabase Storage Bucket untuk Upload Foto Buket (aman bila role terbatas)
-- ============================================================================
do $$
begin
  insert into storage.buckets (id, name, public)
  values ('bouquet-images', 'bouquet-images', true)
  on conflict (id) do update set public = true;

  drop policy if exists "Public read bouquet-images" on storage.objects;
  create policy "Public read bouquet-images" on storage.objects
    for select to anon, authenticated using (bucket_id = 'bouquet-images');

  drop policy if exists "Public upload bouquet-images" on storage.objects;
  create policy "Public upload bouquet-images" on storage.objects
    for insert to anon, authenticated with check (bucket_id = 'bouquet-images');

  drop policy if exists "Public update bouquet-images" on storage.objects;
  create policy "Public update bouquet-images" on storage.objects
    for update to anon, authenticated using (bucket_id = 'bouquet-images');
exception
  when others then
    raise notice 'Lewati setup storage bucket/policy: %', sqlerrm;
end $$;

-- ============================================================================
-- 10. Refresh PostgREST Schema Cache agar kolom baru langsung terbaca API
-- ============================================================================
notify pgrst, 'reload schema';
