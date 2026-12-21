alter table public.listings
  add column if not exists safety jsonb not null
    default '{"outdoorCameras":false,"outdoorCameraDetails":"","noiseMonitor":false,"weapons":false}'::jsonb,
  add column if not exists standard_rules text[] not null default '{}';

notify pgrst, 'reload schema';
