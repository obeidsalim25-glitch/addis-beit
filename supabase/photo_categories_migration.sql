alter table public.listings
  add column if not exists photo_categories jsonb not null default '{}'::jsonb;

notify pgrst, 'reload schema';
