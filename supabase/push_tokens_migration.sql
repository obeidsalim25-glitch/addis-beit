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

alter table public.push_tokens enable row level security;

revoke all on public.push_tokens from public, anon, authenticated;
grant select, insert, update, delete on public.push_tokens to authenticated;
grant all on public.push_tokens to service_role;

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
