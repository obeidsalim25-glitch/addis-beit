-- Store the project URL and default Supabase secret key in Vault before relying
-- on the webhook:
-- select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
-- select vault.create_secret('<default secret key>', 'secret_key');

create extension if not exists pg_net with schema extensions;

alter table public.listings
  add column if not exists source_lang text,
  add column if not exists source_hash text,
  add column if not exists title_en text,
  add column if not exists title_ar text,
  add column if not exists description_en text,
  add column if not exists description_ar text,
  add column if not exists translation_status text not null default 'pending';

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

create or replace function public.prepare_listing_translation_source()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  source_text text;
begin
  if tg_op = 'UPDATE'
    and new.title is not distinct from old.title
    and new.description is not distinct from old.description then
    return new;
  end if;

  source_text := coalesce(new.title, '') || ' ' || coalesce(new.description, '');
  new.source_lang := case when source_text ~ '[ء-ي]' then 'ar' else 'en' end;
  new.source_hash := md5(
    concat_ws(chr(31), new.source_lang, new.title, new.description)
  );
  new.title_en := case when new.source_lang = 'en' then new.title else null end;
  new.title_ar := case when new.source_lang = 'ar' then new.title else null end;
  new.description_en :=
    case when new.source_lang = 'en' then new.description else null end;
  new.description_ar :=
    case when new.source_lang = 'ar' then new.description else null end;
  new.translation_status := 'pending';
  return new;
end;
$$;

drop trigger if exists listings_prepare_translation_source on public.listings;
create trigger listings_prepare_translation_source
before insert or update of title, description on public.listings
for each row
execute function public.prepare_listing_translation_source();

create or replace function public.queue_listing_translation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  project_url text;
  secret_key text;
  old_record jsonb;
begin
  if new.source_hash is null then
    return new;
  end if;

  if pg_catalog.to_regnamespace('net') is null
    or pg_catalog.to_regclass('vault.decrypted_secrets') is null then
    raise warning 'Listing translation webhook is not configured; listing % remains pending.', new.id;
    return new;
  end if;

  execute 'select decrypted_secret from vault.decrypted_secrets where name = $1 limit 1'
    into project_url
    using 'project_url';
  execute 'select decrypted_secret from vault.decrypted_secrets where name = $1 limit 1'
    into secret_key
    using 'secret_key';

  if coalesce(project_url, '') = '' or coalesce(secret_key, '') = '' then
    raise warning 'Listing translation Vault secrets are missing; listing % remains pending.', new.id;
    return new;
  end if;

  if tg_op = 'INSERT' then
    old_record := null;
  else
    old_record := pg_catalog.jsonb_build_object('source_hash', old.source_hash);
  end if;

  perform net.http_post(
    url := pg_catalog.rtrim(project_url, '/') || '/functions/v1/translate-listing',
    headers := pg_catalog.jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', secret_key
    ),
    body := pg_catalog.jsonb_build_object(
      'type', tg_op,
      'table', tg_table_name,
      'schema', tg_table_schema,
      'record', pg_catalog.jsonb_build_object(
        'id', new.id,
        'source_hash', new.source_hash,
        'source_lang', new.source_lang,
        'title', new.title,
        'description', new.description,
        'title_en', new.title_en,
        'title_ar', new.title_ar,
        'description_en', new.description_en,
        'description_ar', new.description_ar,
        'neighborhood', new.neighborhood,
        'address', new.address,
        'translation_status', new.translation_status
      ),
      'old_record', old_record
    ),
    timeout_milliseconds := 5000
  );
  return new;
exception
  when others then
    raise warning 'Could not queue translation for listing %: %', new.id, sqlerrm;
    return new;
end;
$$;

drop trigger if exists listings_translate_after_insert on public.listings;
create trigger listings_translate_after_insert
after insert on public.listings
for each row
execute function public.queue_listing_translation();

drop trigger if exists listings_translate_after_source_change on public.listings;
create trigger listings_translate_after_source_change
after update on public.listings
for each row
when (old.source_hash is distinct from new.source_hash)
execute function public.queue_listing_translation();

update public.listings as listing
set source_lang = case
      when (coalesce(listing.title, '') || ' ' || coalesce(listing.description, '')) ~ '[ء-ي]'
        then 'ar'
      else 'en'
    end,
    title_en = coalesce(
      listing.title_en,
      case
        when (coalesce(listing.title, '') || ' ' || coalesce(listing.description, '')) ~ '[ء-ي]'
          then null
        else listing.title
      end
    ),
    title_ar = coalesce(
      listing.title_ar,
      case
        when (coalesce(listing.title, '') || ' ' || coalesce(listing.description, '')) ~ '[ء-ي]'
          then listing.title
        else null
      end
    ),
    description_en = coalesce(
      listing.description_en,
      case
        when (coalesce(listing.title, '') || ' ' || coalesce(listing.description, '')) ~ '[ء-ي]'
          then null
        else listing.description
      end
    ),
    description_ar = coalesce(
      listing.description_ar,
      case
        when (coalesce(listing.title, '') || ' ' || coalesce(listing.description, '')) ~ '[ء-ي]'
          then listing.description
        else null
      end
    ),
    source_hash = md5(
      concat_ws(
        chr(31),
        case
          when (coalesce(listing.title, '') || ' ' || coalesce(listing.description, '')) ~ '[ء-ي]'
            then 'ar'
          else 'en'
        end,
        listing.title,
        listing.description
      )
    )
where listing.source_lang is null or listing.source_hash is null;
