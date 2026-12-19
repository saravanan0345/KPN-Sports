create type public.app_role as enum ('admin');
create type public.order_status as enum ('pending','confirmed','processing','shipped','delivered','cancelled');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text not null default '',
  price_inr integer check (price_inr is null or price_inr >= 0),
  in_stock boolean not null default true,
  is_featured boolean not null default false,
  is_placeholder boolean not null default false,
  images text[] not null default '{}',
  spin_images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_id_idx on public.products (category_id);

create table public.store_settings (
  id integer primary key default 1 check (id = 1),
  contact_primary text not null,
  contact_secondary text not null default '',
  whatsapp_number text not null,
  shipping_charge integer check (shipping_charge is null or shipping_charge >= 0),
  announcement text not null default '',
  hero_heading text not null default '',
  hero_subheading text not null default '',
  updated_at timestamptz not null default now()
);

create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('KPN' || nextval('public.order_number_seq')::text),
  customer_name text not null,
  mobile text not null,
  house_no text not null,
  street text not null,
  locality text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  landmark text,
  subtotal integer not null check (subtotal >= 0),
  shipping_charge integer check (shipping_charge is null or shipping_charge >= 0),
  total integer not null check (total >= 0),
  status public.order_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_created_at_idx on public.orders (created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  category_name text not null,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);

grant select on public.categories, public.products, public.store_settings to anon;
grant select, insert, update, delete on public.categories, public.products, public.store_settings to authenticated;
grant select, update, delete on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant all on public.categories, public.products, public.store_settings, public.orders, public.order_items to service_role;
grant usage, select on sequence public.order_number_seq to service_role;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.store_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Anyone can read categories" on public.categories for select to anon, authenticated using (true);
create policy "Admins insert categories" on public.categories for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update categories" on public.categories for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete categories" on public.categories for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone can read products" on public.products for select to anon, authenticated using (true);
create policy "Admins insert products" on public.products for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update products" on public.products for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone can read store settings" on public.store_settings for select to anon, authenticated using (true);
create policy "Admins update store settings" on public.store_settings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins read orders" on public.orders for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update orders" on public.orders for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete orders" on public.orders for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins read order items" on public.order_items for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins read product image files" on storage.objects for select to authenticated using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins upload product image files" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins replace product image files" on storage.objects for update to authenticated using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin'))) with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete product image files" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));

create trigger categories_updated_at before update on public.categories for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger store_settings_updated_at before update on public.store_settings for each row execute function public.set_updated_at();
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

insert into public.categories (id, slug, name, tagline, description, sort_order) values
  ('00000000-0000-0000-0000-0000000000a1', 'triple-blade', 'Triple Blade', 'Premium Triple Blade Cricket Bats', 'Our Triple Blade collection of cricket bats.', 1),
  ('00000000-0000-0000-0000-0000000000a2', 'double-blade', 'Double Blade', 'Premium Double Blade Cricket Bats', 'Our Double Blade collection of cricket bats.', 2),
  ('00000000-0000-0000-0000-0000000000a3', 'player-edition', 'Player Edition', 'Exclusive Player Edition Cricket Bats', 'Our exclusive Player Edition collection of cricket bats.', 3);

insert into public.products (category_id, name, slug, description, is_featured, is_placeholder) values
  ('00000000-0000-0000-0000-0000000000a1', 'Sample Triple Blade Bat 1', 'sample-triple-blade-bat-1', 'This is a sample product. The real name, photos, price and description will be added soon.', true, true),
  ('00000000-0000-0000-0000-0000000000a1', 'Sample Triple Blade Bat 2', 'sample-triple-blade-bat-2', 'This is a sample product. The real name, photos, price and description will be added soon.', false, true),
  ('00000000-0000-0000-0000-0000000000a2', 'Sample Double Blade Bat 1', 'sample-double-blade-bat-1', 'This is a sample product. The real name, photos, price and description will be added soon.', true, true),
  ('00000000-0000-0000-0000-0000000000a2', 'Sample Double Blade Bat 2', 'sample-double-blade-bat-2', 'This is a sample product. The real name, photos, price and description will be added soon.', false, true),
  ('00000000-0000-0000-0000-0000000000a3', 'Sample Player Edition Bat 1', 'sample-player-edition-bat-1', 'This is a sample product. The real name, photos, price and description will be added soon.', true, true),
  ('00000000-0000-0000-0000-0000000000a3', 'Sample Player Edition Bat 2', 'sample-player-edition-bat-2', 'This is a sample product. The real name, photos, price and description will be added soon.', false, true);

insert into public.store_settings (id, contact_primary, contact_secondary, whatsapp_number, shipping_charge, announcement, hero_heading, hero_subheading) values
  (1, '6381574175', '9361676840', '916381574175', null, '🏏 ALL OVER INDIA DELIVERY AVAILABLE', 'UNLEASH THE POWER OF YOUR BAT', 'Premium Cricket Bats. Built for Every Powerful Shot.');