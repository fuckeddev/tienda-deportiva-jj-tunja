-- Migration: 001_tienda_jj_schema.sql
-- Esquema completo para "Tienda Deportiva JJ Tunja Web" (Catalogo Digital Full-Stack)
-- Incluye las 8 tablas oficiales, esquema privado de backend RPC, indices,
-- RLS de solo lectura publica para catalogo activo, bucket Storage "catalog-images" y borrado logico.

create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.backend_config (
  id int primary key default 1 check (id = 1),
  secret_sha256 text not null,
  updated_at timestamptz not null default now()
);

alter table private.backend_config enable row level security;
create policy "backend_config_deny_all" on private.backend_config
  for all
  to anon, authenticated
  using (false)
  with check (false);

create or replace function private.assert_backend_secret(p_secret text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expected text;
  v_actual text;
begin
  select secret_sha256 into v_expected
  from private.backend_config
  where id = 1;

  if v_expected is null or trim(coalesce(p_secret, '')) = '' then
    raise exception 'UNAUTHORIZED_BACKEND';
  end if;

  v_actual := encode(extensions.digest(convert_to(p_secret, 'utf8'), 'sha256'), 'hex');
  if v_actual <> v_expected then
    raise exception 'UNAUTHORIZED_BACKEND';
  end if;
end;
$$;

-- 1. users (administradores)
create table public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  username text not null unique,
  full_name text not null,
  password_hash text not null,
  role text not null default 'ADMIN' check (role in ('ADMIN')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  badge_text text,
  show_badge boolean not null default false,
  sort_order int not null default 0,
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text not null default '',
  regular_price integer not null check (regular_price >= 0),
  sale_price integer check (sale_price is null or (sale_price >= 0 and sale_price < regular_price)),
  sizes text[] not null default '{}',
  availability_status text not null default 'available' check (availability_status in ('available', 'sold_out')),
  is_active boolean not null default true,
  sort_order int not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. product_images
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text not null default '',
  sort_order int not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. hero_slides
create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  subtitle text not null default '',
  cta_text text not null default '',
  cta_href text not null default '',
  image_url text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. faqs
create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. contact_messages
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  comment text not null,
  is_read boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

-- 8. store_settings
create table public.store_settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'Tienda Deportiva JJ',
  city text not null default 'Tunja, Boyacá',
  store_address text not null default 'Tunja, Boyacá — Atención en tienda física y envíos',
  announcement_bar_text text not null default 'TIENDA FÍSICA EN TUNJA • ROPA DEPORTIVA & URBAN OVERSIZE • CONSULTA POR WHATSAPP',
  whatsapp_number text not null default '573100000000',
  whatsapp_default_message text not null default 'Hola Tienda Deportiva JJ Tunja, quiero consultar por prendas del catálogo.',
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

create index idx_categories_active_order on public.categories (is_active, sort_order, created_at);
create index idx_products_category_active_order on public.products (category_id, is_active, sort_order, created_at);
create index idx_product_images_product_order on public.product_images (product_id, sort_order, created_at);
create index idx_hero_slides_active_order on public.hero_slides (is_active, sort_order, created_at);
create index idx_faqs_active_order on public.faqs (is_active, sort_order, created_at);
create index idx_contact_messages_created on public.contact_messages (created_at desc);
create index idx_categories_not_deleted on public.categories (sort_order, created_at) where deleted_at is null;
create index idx_products_not_deleted on public.products (category_id, sort_order, created_at) where deleted_at is null;
create index idx_product_images_not_deleted on public.product_images (product_id, sort_order, created_at) where deleted_at is null;

alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.hero_slides enable row level security;
alter table public.faqs enable row level security;
alter table public.contact_messages enable row level security;
alter table public.store_settings enable row level security;

revoke all on public.users from public, anon, authenticated;
revoke all on public.contact_messages from public, anon, authenticated;

revoke all on public.categories, public.products, public.product_images, public.hero_slides, public.faqs, public.store_settings from public, anon, authenticated;
grant select on public.categories, public.products, public.product_images, public.hero_slides, public.faqs, public.store_settings to anon, authenticated;

create policy "categories_select_active" on public.categories
  for select
  to anon, authenticated
  using (is_active = true and deleted_at is null);

create policy "products_select_active" on public.products
  for select
  to anon, authenticated
  using (is_active = true and deleted_at is null);

create policy "product_images_select_active" on public.product_images
  for select
  to anon, authenticated
  using (
    deleted_at is null
    and exists (
      select 1 from public.products p
      where p.id = product_id
        and p.is_active = true
        and p.deleted_at is null
    )
  );

create policy "hero_slides_select_active" on public.hero_slides
  for select
  to anon, authenticated
  using (is_active = true and deleted_at is null);

create policy "faqs_select_active" on public.faqs
  for select
  to anon, authenticated
  using (is_active = true and deleted_at is null);

create policy "store_settings_select_public" on public.store_settings
  for select
  to anon, authenticated
  using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalog-images',
  'catalog-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
)
on conflict (id) do update
set public = true,
    file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'];

create policy "catalog_images_select_public" on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'catalog-images');

create policy "catalog_images_insert_admin" on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'catalog-images'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

create policy "catalog_images_update_admin" on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'catalog-images'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  )
  with check (
    bucket_id = 'catalog-images'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

create policy "catalog_images_delete_admin" on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'catalog-images'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

-- Nota operativa:
-- Tras aplicar esta migracion, registra en SQL el hash SHA-256 de BACKEND_RPC_SECRET en private.backend_config
-- y la cuenta tecnica interna storage-service@tiendajjtunja.internal con raw_app_meta_data.role = 'admin'.
