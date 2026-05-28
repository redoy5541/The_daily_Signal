create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  email text,
  username text not null unique,
  display_name text not null,
  avatar_url text,
  online boolean not null default false,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint users_username_format check (username ~ '^[a-z0-9_]{3,32}$')
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  bio text,
  location text,
  website_url text,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.users(id) on delete cascade,
  content text not null default '',
  media_url text,
  media_type text not null default 'TEXT',
  visibility text not null default 'EVERYONE',
  expires_at timestamptz,
  edited_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint posts_media_type check (media_type in ('TEXT','IMAGE','VIDEO','VOICE','MOOD')),
  constraint posts_visibility check (visibility in ('EVERYONE','FRIENDS','ONLY_ME')),
  constraint posts_content_or_media check (length(trim(content)) > 0 or media_url is not null)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.users(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  content text,
  voice_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint comments_content_or_voice check (content is not null or voice_url is not null)
);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

create table if not exists public.follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.users(id) on delete cascade,
  following_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (follower_id, following_id),
  constraint follows_no_self_follow check (follower_id <> following_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_participants (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  last_read_at timestamptz,
  typing boolean not null default false,
  created_at timestamptz not null default now(),
  unique (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  content text,
  image_url text,
  voice_url text,
  delivered_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint messages_content_or_media check (content is not null or image_url is not null or voice_url is not null)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  actor_id uuid references public.users(id) on delete set null,
  type text not null,
  text text not null,
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notifications_type check (type in ('LIKE','FOLLOW','COMMENT','MENTION','REPLY','MESSAGE','STORY'))
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  media_url text not null,
  media_type text not null default 'IMAGE',
  caption text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stories_media_type check (media_type in ('IMAGE','VIDEO'))
);

create table if not exists public.story_views (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (story_id, user_id)
);

create table if not exists public.story_reactions (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  reaction text not null,
  created_at timestamptz not null default now()
);

create index if not exists posts_author_created_idx on public.posts(author_id, created_at desc);
create index if not exists posts_public_created_idx on public.posts(visibility, created_at desc);
create index if not exists comments_post_created_idx on public.comments(post_id, created_at);
create index if not exists notifications_user_read_idx on public.notifications(user_id, read_at, created_at desc);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id, created_at);
create index if not exists stories_user_expires_idx on public.stories(user_id, expires_at desc);

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at before update on public.users for each row execute function public.set_updated_at();
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at before update on public.posts for each row execute function public.set_updated_at();
drop trigger if exists comments_set_updated_at on public.comments;
create trigger comments_set_updated_at before update on public.comments for each row execute function public.set_updated_at();

create or replace function public.current_evry_user_id()
returns uuid
language sql
stable
as $$
  select id from public.users where auth_user_id = auth.uid()
$$;

alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.bookmarks enable row level security;
alter table public.follows enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.stories enable row level security;
alter table public.story_views enable row level security;
alter table public.story_reactions enable row level security;

create policy "users are readable" on public.users for select using (true);
create policy "users insert own identity" on public.users for insert with check (auth_user_id = auth.uid());
create policy "users update own identity" on public.users for update using (auth_user_id = auth.uid()) with check (auth_user_id = auth.uid());

create policy "profiles are readable" on public.profiles for select using (true);
create policy "profiles insert own profile" on public.profiles for insert with check (user_id = public.current_evry_user_id());
create policy "profiles update own profile" on public.profiles for update using (user_id = public.current_evry_user_id()) with check (user_id = public.current_evry_user_id());

create policy "posts readable by audience" on public.posts for select using (
  visibility = 'EVERYONE'
  or author_id = public.current_evry_user_id()
  or exists (
    select 1 from public.follows
    where follower_id = public.current_evry_user_id()
      and following_id = posts.author_id
      and posts.visibility = 'FRIENDS'
  )
);
create policy "posts insert own" on public.posts for insert with check (author_id = public.current_evry_user_id());
create policy "posts update own" on public.posts for update using (author_id = public.current_evry_user_id()) with check (author_id = public.current_evry_user_id());
create policy "posts delete own" on public.posts for delete using (author_id = public.current_evry_user_id());

create policy "comments readable with posts" on public.comments for select using (
  exists (select 1 from public.posts where posts.id = comments.post_id)
);
create policy "comments insert own" on public.comments for insert with check (author_id = public.current_evry_user_id());
create policy "comments update own" on public.comments for update using (author_id = public.current_evry_user_id()) with check (author_id = public.current_evry_user_id());
create policy "comments delete own" on public.comments for delete using (author_id = public.current_evry_user_id());

create policy "likes readable" on public.likes for select using (true);
create policy "likes insert own" on public.likes for insert with check (user_id = public.current_evry_user_id());
create policy "likes delete own" on public.likes for delete using (user_id = public.current_evry_user_id());

create policy "bookmarks read own" on public.bookmarks for select using (user_id = public.current_evry_user_id());
create policy "bookmarks insert own" on public.bookmarks for insert with check (user_id = public.current_evry_user_id());
create policy "bookmarks delete own" on public.bookmarks for delete using (user_id = public.current_evry_user_id());

create policy "follows readable" on public.follows for select using (true);
create policy "follows insert own" on public.follows for insert with check (follower_id = public.current_evry_user_id());
create policy "follows delete own" on public.follows for delete using (follower_id = public.current_evry_user_id());

create policy "participants read own" on public.conversation_participants for select using (user_id = public.current_evry_user_id());
create policy "participants update own" on public.conversation_participants for update using (user_id = public.current_evry_user_id());
create policy "conversations read participants" on public.conversations for select using (
  exists (select 1 from public.conversation_participants where conversation_id = conversations.id and user_id = public.current_evry_user_id())
);
create policy "messages read participants" on public.messages for select using (
  exists (select 1 from public.conversation_participants where conversation_id = messages.conversation_id and user_id = public.current_evry_user_id())
);
create policy "messages insert sender" on public.messages for insert with check (sender_id = public.current_evry_user_id());

create policy "notifications read own" on public.notifications for select using (user_id = public.current_evry_user_id());
create policy "notifications update own" on public.notifications for update using (user_id = public.current_evry_user_id());

create policy "stories readable active" on public.stories for select using (expires_at > now());
create policy "stories insert own" on public.stories for insert with check (user_id = public.current_evry_user_id());
create policy "stories delete own" on public.stories for delete using (user_id = public.current_evry_user_id());
create policy "story views insert own" on public.story_views for insert with check (user_id = public.current_evry_user_id());
create policy "story views read owner" on public.story_views for select using (
  user_id = public.current_evry_user_id()
  or exists (select 1 from public.stories where stories.id = story_views.story_id and stories.user_id = public.current_evry_user_id())
);
create policy "story reactions insert own" on public.story_reactions for insert with check (user_id = public.current_evry_user_id());
create policy "story reactions read owner" on public.story_reactions for select using (
  user_id = public.current_evry_user_id()
  or exists (select 1 from public.stories where stories.id = story_reactions.story_id and stories.user_id = public.current_evry_user_id())
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'evry-media',
  'evry-media',
  true,
  26214400,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','audio/webm','audio/mpeg']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "media public read" on storage.objects for select using (bucket_id = 'evry-media');
create policy "media authenticated upload" on storage.objects for insert with check (
  bucket_id = 'evry-media'
  and auth.role() = 'authenticated'
  and split_part(name, '/', 1) = auth.uid()::text
);
create policy "media owner update" on storage.objects for update using (
  bucket_id = 'evry-media'
  and split_part(name, '/', 1) = auth.uid()::text
);
create policy "media owner delete" on storage.objects for delete using (
  bucket_id = 'evry-media'
  and split_part(name, '/', 1) = auth.uid()::text
);

alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.comments;
alter publication supabase_realtime add table public.likes;
alter publication supabase_realtime add table public.bookmarks;
alter publication supabase_realtime add table public.follows;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.stories;
