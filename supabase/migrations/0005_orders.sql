-- 𖹭 Step 5: direct paperback orders (Philippines only), paid by InstaPay QR.
-- Run once: Supabase dashboard → SQL Editor → New query → paste this whole file → Run.
-- Safe to run again. Readers can only ADD an order (they can't read anyone's, or change one);
-- only you, signed in to your desk (/admin), can see, update or delete orders and payment screenshots.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^MT-[A-Z0-9]{5}$'),          -- the order number the reader sees, e.g. MT-7K3QF
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) between 7 and 30),
  email text check (email is null or char_length(email) <= 160),
  address text not null check (char_length(address) between 4 and 300),  -- house no., street, barangay
  city text not null check (char_length(city) between 2 and 100),
  province text not null check (char_length(province) between 2 and 100),
  zip text check (zip is null or char_length(zip) <= 10),
  notes text check (notes is null or char_length(notes) <= 500),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 10),
  copies int not null check (copies between 1 and 20),
  total int not null check (total between 0 and 100000),               -- in pesos
  pay_ref text check (pay_ref is null or char_length(pay_ref) <= 60),   -- the InstaPay reference number
  receipt text check (receipt is null or receipt ~ '^orders/[A-Za-z0-9._-]+$'),  -- payment screenshot in the receipts bucket
  status text not null default 'new' check (status in ('new', 'paid', 'shipped', 'cancelled')),
  tracking text check (tracking is null or char_length(tracking) <= 120),
  updated_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);
alter table public.orders enable row level security;

grant insert on public.orders to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.orders to service_role;

drop policy if exists "readers place orders" on public.orders;
create policy "readers place orders" on public.orders for insert to anon, authenticated
  with check (status = 'new' and tracking is null);
drop policy if exists "admin manages orders" on public.orders;
create policy "admin manages orders" on public.orders for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- new orders always start fresh, whatever the browser sent
create or replace function public.orders_stamp() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.created_at := now(); new.status := 'new'; new.tracking := null; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists orders_stamp on public.orders;
create trigger orders_stamp before insert or update on public.orders for each row execute function public.orders_stamp();

-- payment screenshots: a private bucket (not public), images up to 4 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 4000000, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 4000000, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "readers upload receipts" on storage.objects;
create policy "readers upload receipts" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'receipts' and name ~ '^orders/[A-Za-z0-9._-]+$');
drop policy if exists "admin sees receipts" on storage.objects;
create policy "admin sees receipts" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and public.is_admin());
drop policy if exists "admin deletes receipts" on storage.objects;
create policy "admin deletes receipts" on storage.objects for delete to authenticated
  using (bucket_id = 'receipts' and public.is_admin());
