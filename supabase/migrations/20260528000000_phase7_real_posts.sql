create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  username text,
  display_name text,
  avatar_url text,
  bio text,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.users(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  content text not null default '',
  media_url text,
  image_url text,
  media_type text not null default 'TEXT',
  visibility text not null default 'EVERYONE',
  expires_at timestamptz,
  edited_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.posts add column if not exists user_id uuid references public.users(id) on delete cascade;
alter table public.posts add column if not exists image_url text;

update public.posts
set user_id = coalesce(user_id, author_id),
    image_url = coalesce(image_url, media_url)
where user_id is null or image_url is null;

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid references public.users(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  content text,
  voice_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.comments add column if not exists user_id uuid references public.users(id) on delete cascade;
update public.comments set user_id = coalesce(user_id, author_id) where user_id is null;

create or replace function public.sync_evry_post_aliases()
returns trigger
language plpgsql
as $$
begin
  new.author_id := coalesce(new.author_id, new.user_id);
  new.user_id := coalesce(new.user_id, new.author_id);
  new.media_url := coalesce(new.media_url, new.image_url);
  new.image_url := coalesce(new.image_url, new.media_url);
  return new;
end;
$$;

drop trigger if exists posts_sync_aliases on public.posts;
create trigger posts_sync_aliases
  before insert or update on public.posts
  for each row execute function public.sync_evry_post_aliases();

create or replace function public.sync_evry_comment_aliases()
returns trigger
language plpgsql
as $$
begin
  new.author_id := coalesce(new.author_id, new.user_id);
  new.user_id := coalesce(new.user_id, new.author_id);
  return new;
end;
$$;

drop trigger if exists comments_sync_aliases on public.comments;
create trigger comments_sync_aliases
  before insert or update on public.comments
  for each row execute function public.sync_evry_comment_aliases();

create index if not exists phase7_posts_user_created_idx on public.posts(user_id, created_at desc);
create index if not exists phase7_posts_visibility_created_idx on public.posts(visibility, created_at desc);
create index if not exists phase7_likes_post_user_idx on public.likes(post_id, user_id);
create index if not exists phase7_comments_post_created_idx on public.comments(post_id, created_at);

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;

drop policy if exists "phase7 profiles readable" on public.profiles;
create policy "phase7 profiles readable" on public.profiles
  for select using (true);

drop policy if exists "phase7 profiles owner write" on public.profiles;
create policy "phase7 profiles owner write" on public.profiles
  for all using (user_id = public.current_evry_user_id())
  with check (user_id = public.current_evry_user_id());

drop policy if exists "phase7 posts readable" on public.posts;
create policy "phase7 posts readable" on public.posts
  for select using (
    visibility = 'EVERYONE'
    or user_id = public.current_evry_user_id()
    or author_id = public.current_evry_user_id()
  );

drop policy if exists "phase7 posts authenticated create" on public.posts;
create policy "phase7 posts authenticated create" on public.posts
  for insert with check (
    auth.role() = 'authenticated'
    and coalesce(user_id, author_id) = public.current_evry_user_id()
  );

drop policy if exists "phase7 posts owner update" on public.posts;
create policy "phase7 posts owner update" on public.posts
  for update using (coalesce(user_id, author_id) = public.current_evry_user_id())
  with check (coalesce(user_id, author_id) = public.current_evry_user_id());

drop policy if exists "phase7 posts owner delete" on public.posts;
create policy "phase7 posts owner delete" on public.posts
  for delete using (coalesce(user_id, author_id) = public.current_evry_user_id());

drop policy if exists "phase7 likes readable" on public.likes;
create policy "phase7 likes readable" on public.likes
  for select using (true);

drop policy if exists "phase7 likes owner insert" on public.likes;
create policy "phase7 likes owner insert" on public.likes
  for insert with check (user_id = public.current_evry_user_id());

drop policy if exists "phase7 likes owner delete" on public.likes;
create policy "phase7 likes owner delete" on public.likes
  for delete using (user_id = public.current_evry_user_id());

drop policy if exists "phase7 comments readable" on public.comments;
create policy "phase7 comments readable" on public.comments
  for select using (true);

drop policy if exists "phase7 comments owner insert" on public.comments;
create policy "phase7 comments owner insert" on public.comments
  for insert with check (coalesce(user_id, author_id) = public.current_evry_user_id());

drop policy if exists "phase7 comments owner update" on public.comments;
create policy "phase7 comments owner update" on public.comments
  for update using (coalesce(user_id, author_id) = public.current_evry_user_id())
  with check (coalesce(user_id, author_id) = public.current_evry_user_id());

drop policy if exists "phase7 comments owner delete" on public.comments;
create policy "phase7 comments owner delete" on public.comments
  for delete using (coalesce(user_id, author_id) = public.current_evry_user_id());

do $$
begin
  begin
    alter publication supabase_realtime add table public.posts;
  exception when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.likes;
  exception when duplicate_object then null;
  end;
end;
$$;
