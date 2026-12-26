-- Creamy Studio — Initial Database Schema & Row Level Security
-- Target: Supabase PostgreSQL

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  price_override numeric(10, 2) null check (price_override is null or price_override > 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  flavour_notes text not null default '',
  base_price numeric(10, 2) not null check (base_price > 0),
  category_id uuid references public.categories(id) on delete set null,
  -- Admin-configurable per-category price overrides (keyed by category slug).
  -- Empty by default so no category-specific prices are invented.
  category_prices jsonb not null default '{}'::jsonb,
  image_url text not null default '',
  accent_color text not null default '#F68F9C',
  stock_quantity integer not null default 100 check (stock_quantity >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Administrator Profiles
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Customers
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text not null unique,
  phone text not null default '',
  address text not null default '',
  city text not null default '',
  postal_code text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Business Settings (single-row configuration table)
create table if not exists public.business_settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default 'Creamy Studio',
  tagline text not null default 'A Little Scoop of Happiness!',
  email text not null default 'hello@creamystudio.pk',
  phone text not null default '+92 300 0000000',
  address text not null default 'Block 7, Clifton, Karachi, Pakistan',
  hours text not null default 'Daily: 12:00 PM – 11:30 PM',
  currency text not null default 'PKR',
  discount_percentage numeric(5, 2) not null default 10 check (discount_percentage >= 0 and discount_percentage <= 100),
  discount_threshold numeric(10, 2) not null default 5000 check (discount_threshold >= 0),
  minimum_order_amount numeric(10, 2) not null default 250 check (minimum_order_amount >= 0),
  delivery_charge numeric(10, 2) not null default 150 check (delivery_charge >= 0),
  category_default_prices jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 6. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.customers(id) on delete restrict,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_address text not null,
  city text not null default 'Karachi',
  postal_code text not null default '',
  delivery_notes text not null default '',
  payment_method text not null default 'cod' check (payment_method in ('cod', 'card')),
  status text not null default 'Pending' check (
    status in ('Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled')
  ),
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  discount_percentage numeric(5, 2) not null default 0 check (discount_percentage >= 0 and discount_percentage <= 100),
  discount_amount numeric(12, 2) not null default 0 check (discount_amount >= 0),
  delivery_charge numeric(12, 2) not null default 0 check (delivery_charge >= 0),
  final_amount numeric(12, 2) not null check (final_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  category_name text not null,
  unit_price numeric(10, 2) not null check (unit_price > 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12, 2) not null check (line_total > 0)
);

-- Indexes
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active on public.products(is_active);
create index if not exists idx_orders_customer on public.orders(customer_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_order_items_order on public.order_items(order_id);

-- Helper: updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_categories_updated on public.categories;
create trigger trg_categories_updated before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_customers_updated on public.customers;
create trigger trg_customers_updated before update on public.customers
  for each row execute function public.set_updated_at();

drop trigger if exists trg_business_settings_updated on public.business_settings;
create trigger trg_business_settings_updated before update on public.business_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

-- Helper: Check if the currently authenticated user is an active administrator
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles ap
    where ap.user_id = auth.uid()
      and ap.is_active = true
  );
$$;

-- Helper: Authoritative server-side order creation RPC
-- Enforces minimum order amount, strictly-greater-than discount threshold,
-- and computes every price strictly from database records.
create or replace function public.place_order(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_delivery_address text,
  p_city text,
  p_postal_code text,
  p_delivery_notes text,
  p_payment_method text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings public.business_settings%rowtype;
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_item jsonb;
  v_product public.products%rowtype;
  v_category_slug text;
  v_category_name text;
  v_unit_price numeric(10, 2);
  v_qty integer;
  v_line_total numeric(12, 2);
  v_subtotal numeric(12, 2) := 0;
  v_discount_pct numeric(5, 2) := 0;
  v_discount_amount numeric(12, 2) := 0;
  v_final_amount numeric(12, 2) := 0;
  v_verified_items jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item.';
  end if;

  if coalesce(trim(p_customer_name), '') = '' or coalesce(trim(p_customer_email), '') = ''
     or coalesce(trim(p_customer_phone), '') = '' or coalesce(trim(p_delivery_address), '') = '' then
    raise exception 'Required customer delivery details are missing.';
  end if;

  if p_payment_method not in ('cod', 'card') then
    raise exception 'Unsupported payment method.';
  end if;

  select * into v_settings from public.business_settings where id = 1;
  if not found then
    raise exception 'Business settings have not been initialized.';
  end if;

  -- Compute verified subtotal from authoritative database prices
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 or v_qty > 100 then
      raise exception 'Invalid item quantity.';
    end if;

    select * into v_product
    from public.products
    where id = (v_item->>'productId')::uuid and is_active = true;

    if not found then
      raise exception 'One or more products are unavailable.';
    end if;

    v_category_slug := lower(coalesce(trim(v_item->>'categorySlug'), 'scoops'));
    select name into v_category_name from public.categories where slug = v_category_slug limit 1;
    if v_category_name is null then
      v_category_name := initcap(v_category_slug);
    end if;

    -- Resolve unit price: product category override -> category default override -> base price
    if v_product.category_prices ? v_category_slug
       and (v_product.category_prices->>v_category_slug) is not null
       and (v_product.category_prices->>v_category_slug)::numeric > 0 then
      v_unit_price := (v_product.category_prices->>v_category_slug)::numeric;
    elsif v_settings.category_default_prices ? v_category_slug
          and (v_settings.category_default_prices->>v_category_slug) is not null
          and (v_settings.category_default_prices->>v_category_slug)::numeric > 0 then
      v_unit_price := (v_settings.category_default_prices->>v_category_slug)::numeric;
    else
      v_unit_price := v_product.base_price;
    end if;

    v_line_total := round(v_unit_price * v_qty, 2);
    v_subtotal := v_subtotal + v_line_total;

    v_verified_items := v_verified_items || jsonb_build_object(
      'product_id', v_product.id,
      'product_name', v_product.name,
      'category_name', v_category_name,
      'unit_price', v_unit_price,
      'quantity', v_qty,
      'line_total', v_line_total
    );
  end loop;

  -- Enforce minimum delivery order rule (Rs. 250 default)
  if v_subtotal < v_settings.minimum_order_amount then
    raise exception 'Minimum delivery order is PKR %.', v_settings.minimum_order_amount;
  end if;

  -- Enforce STRICT greater-than discount rule (> Rs. 5,000 gets 10%; exactly Rs. 5,000 gets 0%)
  if v_subtotal > v_settings.discount_threshold then
    v_discount_pct := v_settings.discount_percentage;
    v_discount_amount := round((v_subtotal * v_discount_pct) / 100.0, 2);
  else
    v_discount_pct := 0;
    v_discount_amount := 0;
  end if;

  v_final_amount := round((v_subtotal - v_discount_amount) + v_settings.delivery_charge, 2);

  -- Upsert customer record
  insert into public.customers (auth_user_id, full_name, email, phone, address, city, postal_code)
  values (
    auth.uid(),
    trim(p_customer_name),
    lower(trim(p_customer_email)),
    trim(p_customer_phone),
    trim(p_delivery_address),
    coalesce(trim(p_city), 'Karachi'),
    coalesce(trim(p_postal_code), '')
  )
  on conflict (email) do update set
    full_name = excluded.full_name,
    phone = excluded.phone,
    address = excluded.address,
    city = excluded.city,
    postal_code = excluded.postal_code
  returning id into v_customer_id;

  v_order_number := 'CS-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 5));

  insert into public.orders (
    order_number, customer_id, customer_name, customer_email, customer_phone,
    delivery_address, city, postal_code, delivery_notes, payment_method, status,
    subtotal, discount_percentage, discount_amount, delivery_charge, final_amount
  ) values (
    v_order_number, v_customer_id, trim(p_customer_name), lower(trim(p_customer_email)),
    trim(p_customer_phone), trim(p_delivery_address), coalesce(trim(p_city), 'Karachi'),
    coalesce(trim(p_postal_code), ''), coalesce(trim(p_delivery_notes), ''),
    p_payment_method, 'Pending', v_subtotal, v_discount_pct, v_discount_amount,
    v_settings.delivery_charge, v_final_amount
  ) returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(v_verified_items)
  loop
    insert into public.order_items (
      order_id, product_id, product_name, category_name, unit_price, quantity, line_total
    ) values (
      v_order_id,
      (v_item->>'product_id')::uuid,
      v_item->>'product_name',
      v_item->>'category_name',
      (v_item->>'unit_price')::numeric,
      (v_item->>'quantity')::integer,
      (v_item->>'line_total')::numeric
    );
  end loop;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'discount_percentage', v_discount_pct,
    'discount_amount', v_discount_amount,
    'delivery_charge', v_settings.delivery_charge,
    'final_amount', v_final_amount,
    'status', 'Pending',
    'items', v_verified_items
  );
end;
$$;

grant execute on function public.place_order(text, text, text, text, text, text, text, text, jsonb) to anon, authenticated;

-- Enable Row Level Security on every table
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.customers enable row level security;
alter table public.business_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Categories policies
create policy "Public can read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "Admins manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- Products policies
create policy "Public can read active products"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "Admins manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- Admin profiles policies
create policy "Admins can read own profile"
  on public.admin_profiles for select
  using (user_id = auth.uid() or public.is_admin());

create policy "Super admins manage admin profiles"
  on public.admin_profiles for all
  using (exists (
    select 1 from public.admin_profiles ap
    where ap.user_id = auth.uid() and ap.role = 'super_admin' and ap.is_active = true
  ));

-- Business settings policies
create policy "Public can read business settings"
  on public.business_settings for select
  using (id = 1);

create policy "Admins update business settings"
  on public.business_settings for update
  using (public.is_admin())
  with check (public.is_admin());

-- Customers policies (no public read of private customer records)
create policy "Customers read own record or admins read all"
  on public.customers for select
  using (auth_user_id = auth.uid() or public.is_admin());

create policy "Admins manage customers"
  on public.customers for all
  using (public.is_admin())
  with check (public.is_admin());

-- Orders policies (strictly private; created only via place_order RPC or Service Role Function)
create policy "Customers read own orders or admins read all"
  on public.orders for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.customers c
      where c.id = orders.customer_id and c.auth_user_id = auth.uid()
    )
  );

create policy "Admins update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins delete orders"
  on public.orders for delete
  using (public.is_admin());

-- Order items policies
create policy "Customers read own order items or admins read all"
  on public.order_items for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.orders o
      join public.customers c on c.id = o.customer_id
      where o.id = order_items.order_id and c.auth_user_id = auth.uid()
    )
  );

-- Storage bucket for admin product image uploads (run in Supabase SQL editor)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Admins can upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "Admins can delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());
