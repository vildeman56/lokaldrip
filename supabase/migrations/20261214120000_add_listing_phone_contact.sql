alter table public.listings
  add column if not exists phone_number text,
  add column if not exists show_phone boolean not null default false;

alter table public.listings
  add constraint listings_phone_number_format
  check (phone_number is null or phone_number ~ '^[0-9+(). -]{6,25}$');
