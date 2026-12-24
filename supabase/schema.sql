-- Configure the sender as Addis Beit <addisbeit.app@gmail.com> in Supabase Auth.
-- Configure the email template to use {{ .Token }} for numeric OTP codes.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  date_of_birth date,
  email text,
  phone text,
  whatsapp text,
  role text not null default 'guest',
  verified boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists date_of_birth date;

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  source_lang text,
  source_hash text,
  title_en text,
  title_ar text,
  description_en text,
  description_ar text,
  translation_status text not null default 'pending'
    check (translation_status in ('pending', 'auto', 'reviewed', 'failed')),
  neighborhood text,
  address text,
  latitude double precision,
  longitude double precision,
  photo_categories jsonb not null default '{}'::jsonb,
  safety jsonb not null default '{"outdoorCameras":false,"outdoorCameraDetails":"","noiseMonitor":false,"weapons":false}'::jsonb,
  standard_rules text[] not null default '{}',
  nightly_rate numeric(12, 2) not null default 0,
  currency text not null default 'ETB',
  status text not null default 'draft'
    check (status in ('draft', 'pending_review', 'active', 'inactive', 'listed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.listings
  add column if not exists property_type text not null default 'Apartment',
  add column if not exists source_lang text,
  add column if not exists source_hash text,
  add column if not exists title_en text,
  add column if not exists title_ar text,
  add column if not exists description_en text,
  add column if not exists description_ar text,
  add column if not exists translation_status text not null default 'pending',
  add column if not exists bedrooms integer not null default 0,
  add column if not exists beds integer not null default 0,
  add column if not exists bathrooms integer not null default 0,
  add column if not exists max_guests integer not null default 1,
  add column if not exists amenities text[] not null default '{}',
  add column if not exists images text[] not null default '{}',
  add column if not exists photo_categories jsonb not null default '{}'::jsonb,
  add column if not exists safety jsonb not null default '{"outdoorCameras":false,"outdoorCameraDetails":"","noiseMonitor":false,"weapons":false}'::jsonb,
  add column if not exists standard_rules text[] not null default '{}',
  add column if not exists weekend_rate numeric(12, 2) not null default 0;

alter table public.listings
  drop constraint if exists listings_source_lang_check;
alter table public.listings
  add constraint listings_source_lang_check
  check (source_lang is null or source_lang in ('en', 'ar'));
alter table public.listings
  drop constraint if exists listings_translation_status_check;
alter table public.listings
  add constraint listings_translation_status_check
  check (translation_status in ('pending', 'auto', 'reviewed', 'failed'));

alter table public.listings
  drop constraint if exists listings_status_check;
alter table public.listings
  add constraint listings_status_check
  check (status in ('draft', 'pending_review', 'active', 'inactive', 'listed'));

create index if not exists listings_active_created_at_idx
  on public.listings (created_at desc)
  where status = 'active';

create table if not exists public.saved_listings (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create index if not exists saved_listings_listing_id_idx
  on public.saved_listings (listing_id);

insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do update set public = true;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  guest_id uuid not null references public.profiles(id) on delete cascade,
  host_id uuid not null references public.profiles(id) on delete cascade,
  check_in date not null,
  check_out date not null,
  total_amount numeric(12, 2) not null default 0,
  adults integer not null default 1,
  children integer not null default 0,
  infants integer not null default 0,
  guest_name text,
  guest_phone text,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'declined', 'cancelled', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (check_out > check_in)
);

alter table public.bookings
  add column if not exists adults integer not null default 1,
  add column if not exists children integer not null default 0,
  add column if not exists infants integer not null default 0,
  add column if not exists guest_name text,
  add column if not exists guest_phone text,
  alter column status set default 'pending';

alter table public.bookings
  drop constraint if exists bookings_status_check;
alter table public.bookings
  add constraint bookings_status_check
  check (status in ('pending', 'confirmed', 'declined', 'cancelled', 'completed'));

create index if not exists bookings_guest_check_in_idx
  on public.bookings (guest_id, check_in);

create index if not exists bookings_host_status_created_at_idx
  on public.bookings (host_id, status, created_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  type text not null
    check (type in ('booking_request', 'booking_confirmed', 'booking_declined')),
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  constraint notifications_booking_user_type_key
    unique (booking_id, user_id, type)
);

create index if not exists notifications_user_created_at_idx
  on public.notifications (user_id, created_at desc);

create table if not exists public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  expo_push_token text not null,
  platform text not null check (platform in ('ios', 'android')),
  language text not null default 'en' check (language in ('en', 'ar')),
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  constraint push_tokens_user_token_key unique (user_id, expo_push_token)
);

alter table public.push_tokens
  add column if not exists enabled boolean not null default true;

create index if not exists push_tokens_user_id_idx
  on public.push_tokens (user_id);

create table if not exists public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  booking_requests_enabled boolean not null default true,
  booking_updates_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.listing_access_details (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  check_in_instructions text not null default '',
  check_out_instructions text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    date_of_birth,
    email,
    phone,
    whatsapp,
    role,
    verified
  )
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'date_of_birth', '')::date,
    new.email,
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'whatsapp', ''),
    'guest',
    new.email_confirmed_at is not null
  )
  on conflict (id) do update
  set email = excluded.email,
      full_name = coalesce(public.profiles.full_name, excluded.full_name),
      date_of_birth = coalesce(public.profiles.date_of_birth, excluded.date_of_birth),
      phone = coalesce(public.profiles.phone, excluded.phone),
      whatsapp = coalesce(public.profiles.whatsapp, excluded.whatsapp),
      verified = public.profiles.verified or excluded.verified,
      updated_at = now();

  return new;
end;
$$;

create or replace function public.sync_user_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set email = new.email,
      verified = new.email_confirmed_at is not null,
      updated_at = now()
  where id = new.id;

  return new;
end;
$$;

create or replace function public.delete_user_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user_id uuid := auth.uid();
begin
  if authenticated_user_id is null then
    raise exception 'Authentication required.';
  end if;

  delete from auth.users
  where id = authenticated_user_id;

  if not found then
    raise exception 'Authenticated user was not found.';
  end if;
end;
$$;

revoke all on function public.delete_user_account() from public, anon, authenticated;
grant execute on function public.delete_user_account() to authenticated;

create or replace function public.guard_booking_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.listing_id is distinct from old.listing_id
    or new.guest_id is distinct from old.guest_id
    or new.host_id is distinct from old.host_id then
    raise exception 'Booking participants and listing cannot be changed.';
  end if;

  if new.status is distinct from old.status then
    if auth.uid() = old.host_id then
      if (old.status = 'pending' and new.status not in ('confirmed', 'declined', 'cancelled'))
        or (old.status = 'confirmed' and new.status not in ('cancelled', 'completed'))
        or old.status in ('declined', 'cancelled', 'completed') then
        raise exception 'Hosts cannot set this booking status.';
      end if;
    elsif auth.uid() = old.guest_id then
      if old.status not in ('pending', 'confirmed')
        or new.status <> 'cancelled' then
        raise exception 'Guests can only cancel pending or confirmed bookings.';
      end if;
    else
      raise exception 'Only booking participants can change booking status.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email, email_confirmed_at on auth.users
  for each row
  when (
    old.email is distinct from new.email
    or old.email_confirmed_at is distinct from new.email_confirmed_at
  )
  execute function public.sync_user_email();

drop trigger if exists on_booking_update_guard on public.bookings;
create trigger on_booking_update_guard
  before update on public.bookings
  for each row execute function public.guard_booking_update();

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.saved_listings enable row level security;
alter table public.bookings enable row level security;
alter table public.notifications enable row level security;
alter table public.push_tokens enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.listing_access_details enable row level security;
alter table public.reviews enable row level security;

revoke all on public.profiles, public.listings, public.bookings,
  public.notifications, public.saved_listings, public.listing_access_details, public.reviews
  from anon, authenticated;
revoke all on public.notifications from public;
revoke all on public.push_tokens from public, anon, authenticated;
revoke all on public.notification_preferences from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant insert (id, full_name, date_of_birth, email, phone, whatsapp, role)
  on public.profiles to authenticated;
grant update (full_name, date_of_birth, phone, whatsapp, role, updated_at)
  on public.profiles to authenticated;
grant select, insert, update, delete on public.listings to authenticated;
grant select, insert, delete on public.saved_listings to authenticated;
grant select on public.bookings to authenticated;
grant insert (
  listing_id, guest_id, host_id, check_in, check_out, total_amount,
  adults, children, infants, guest_name, guest_phone
)
  on public.bookings to authenticated;
grant update (check_in, check_out, status)
  on public.bookings to authenticated;
grant select on public.notifications to authenticated;
grant update (is_read) on public.notifications to authenticated;
grant all on public.notifications to service_role;
grant select, insert, update, delete on public.push_tokens to authenticated;
grant all on public.push_tokens to service_role;
grant select, insert, update on public.notification_preferences to authenticated;
grant all on public.notification_preferences to service_role;
grant select, insert, update on public.listing_access_details to authenticated;
grant select, insert, delete on public.reviews to authenticated;
grant update (rating, comment, updated_at) on public.reviews to authenticated;
grant select on public.listings, public.reviews to anon;
grant select on public.listings, public.reviews to authenticated;

drop policy if exists "Profiles are readable by their owner" on public.profiles;
create policy "Profiles are readable by their owner"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check (
    (select auth.uid()) = id
    and email = (select auth.jwt() ->> 'email')
  );

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and email = (select auth.jwt() ->> 'email')
  );

drop policy if exists "Active listings and owner listings are readable" on public.listings;
create policy "Active listings and owner listings are readable"
  on public.listings for select to anon, authenticated
  using (status = 'active' or owner_id = (select auth.uid()));

drop policy if exists "Booking participants can read their listings" on public.listings;
create policy "Booking participants can read their listings"
  on public.listings for select to authenticated
  using (
    exists (
      select 1
      from public.bookings
      where bookings.listing_id = listings.id
        and (bookings.guest_id = (select auth.uid())
          or bookings.host_id = (select auth.uid()))
    )
  );

drop policy if exists "Hosts can create their own listings" on public.listings;
create policy "Hosts can create their own listings"
  on public.listings for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "Hosts can update their own listings" on public.listings;
create policy "Hosts can update their own listings"
  on public.listings for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "Hosts can delete their own listings" on public.listings;
create policy "Hosts can delete their own listings"
  on public.listings for delete to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists "Users can read their saved listings" on public.saved_listings;
create policy "Users can read their saved listings"
  on public.saved_listings for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can save active listings" on public.saved_listings;
create policy "Users can save active listings"
  on public.saved_listings for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.listings
      where listings.id = listing_id
        and listings.status = 'active'
    )
  );

drop policy if exists "Users can remove their saved listings" on public.saved_listings;
create policy "Users can remove their saved listings"
  on public.saved_listings for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Public can read listing photos" on storage.objects;
create policy "Public can read listing photos"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'listing-photos');

drop policy if exists "Hosts can upload their own listing photos" on storage.objects;
create policy "Hosts can upload their own listing photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "Hosts can delete their own listing photos" on storage.objects;
create policy "Hosts can delete their own listing photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "Guests and hosts can read their bookings" on public.bookings;
create policy "Guests and hosts can read their bookings"
  on public.bookings for select to authenticated
  using (
    guest_id = (select auth.uid())
    or host_id = (select auth.uid())
  );

drop policy if exists "Users can read their own notifications"
  on public.notifications;
create policy "Users can read their own notifications"
  on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can update their own notification read state"
  on public.notifications;
create policy "Users can update their own notification read state"
  on public.notifications for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Users can read their own push tokens"
  on public.push_tokens;
create policy "Users can read their own push tokens"
  on public.push_tokens for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can register their own push tokens"
  on public.push_tokens;
create policy "Users can register their own push tokens"
  on public.push_tokens for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users can update their own push tokens"
  on public.push_tokens;
create policy "Users can update their own push tokens"
  on public.push_tokens for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Users can delete their own push tokens"
  on public.push_tokens;
create policy "Users can delete their own push tokens"
  on public.push_tokens for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can read their own notification preferences"
  on public.notification_preferences;
create policy "Users can read their own notification preferences"
  on public.notification_preferences for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can create their own notification preferences"
  on public.notification_preferences;
create policy "Users can create their own notification preferences"
  on public.notification_preferences for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users can update their own notification preferences"
  on public.notification_preferences;
create policy "Users can update their own notification preferences"
  on public.notification_preferences for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Hosts and confirmed guests can read listing access details"
  on public.listing_access_details;
create policy "Hosts and confirmed guests can read listing access details"
  on public.listing_access_details for select to authenticated
  using (
    exists (
      select 1
      from public.listings
      where listings.id = listing_access_details.listing_id
        and listings.owner_id = (select auth.uid())
    )
    or exists (
      select 1
      from public.bookings
      where bookings.listing_id = listing_access_details.listing_id
        and bookings.guest_id = (select auth.uid())
        and bookings.status in ('confirmed', 'completed')
    )
  );

drop policy if exists "Hosts can create their listing access details"
  on public.listing_access_details;
create policy "Hosts can create their listing access details"
  on public.listing_access_details for insert to authenticated
  with check (
    exists (
      select 1
      from public.listings
      where listings.id = listing_access_details.listing_id
        and listings.owner_id = (select auth.uid())
    )
  );

drop policy if exists "Hosts can update their listing access details"
  on public.listing_access_details;
create policy "Hosts can update their listing access details"
  on public.listing_access_details for update to authenticated
  using (
    exists (
      select 1
      from public.listings
      where listings.id = listing_access_details.listing_id
        and listings.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.listings
      where listings.id = listing_access_details.listing_id
        and listings.owner_id = (select auth.uid())
    )
  );

create or replace function public.is_active_listing_owner(
  p_listing_id uuid,
  p_owner_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.listings as l
    where l.id = p_listing_id
      and l.owner_id = p_owner_id
      and l.status = 'active'
  );
$$;

revoke all on function public.is_active_listing_owner(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.is_active_listing_owner(uuid, uuid)
  to authenticated;

drop policy if exists "Guests can create bookings for active listings" on public.bookings;
create policy "Guests can create bookings for active listings"
  on public.bookings for insert to authenticated
  with check (
    guest_id = (select auth.uid())
    and public.is_active_listing_owner(listing_id, host_id)
  );

drop policy if exists "Guests and hosts can update their bookings" on public.bookings;
create policy "Guests and hosts can update their bookings"
  on public.bookings for update to authenticated
  using (
    guest_id = (select auth.uid())
    or host_id = (select auth.uid())
  )
  with check (
    guest_id = (select auth.uid())
    or host_id = (select auth.uid())
  );

drop policy if exists "Reviews on active listings are public" on public.reviews;
create policy "Reviews on active listings are public"
  on public.reviews for select to anon, authenticated
  using (
    exists (
      select 1
      from public.listings
      where listings.id = listing_id
        and listings.status = 'active'
    )
  );

drop policy if exists "Guests can review completed stays" on public.reviews;
create policy "Guests can review completed stays"
  on public.reviews for insert to authenticated
  with check (
    reviewer_id = (select auth.uid())
    and exists (
      select 1
      from public.bookings
      where bookings.id = booking_id
        and bookings.listing_id = reviews.listing_id
        and bookings.guest_id = (select auth.uid())
        and bookings.status = 'completed'
    )
  );

drop policy if exists "Guests can update their own reviews" on public.reviews;
create policy "Guests can update their own reviews"
  on public.reviews for update to authenticated
  using (reviewer_id = (select auth.uid()))
  with check (
    reviewer_id = (select auth.uid())
    and exists (
      select 1
      from public.bookings
      where bookings.id = booking_id
        and bookings.listing_id = reviews.listing_id
        and bookings.guest_id = (select auth.uid())
        and bookings.status = 'completed'
    )
  );

drop policy if exists "Guests can delete their own reviews" on public.reviews;
create policy "Guests can delete their own reviews"
  on public.reviews for delete to authenticated
  using (reviewer_id = (select auth.uid()));

do $$
begin
  alter publication supabase_realtime add table public.bookings;
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter publication supabase_realtime add table public.saved_listings;
exception
  when duplicate_object then null;
end;
$$;
