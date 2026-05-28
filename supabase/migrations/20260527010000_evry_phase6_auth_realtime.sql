alter table public.profiles
  add column if not exists username text,
  add column if not exists display_name text,
  add column if not exists avatar_url text;

create unique index if not exists profiles_username_unique_idx
  on public.profiles (lower(username))
  where username is not null;

create index if not exists users_search_idx
  on public.users using gin (
    to_tsvector('simple', coalesce(username, '') || ' ' || coalesce(display_name, '') || ' ' || coalesce(email, ''))
  );

create index if not exists posts_search_idx
  on public.posts using gin (
    to_tsvector('simple', coalesce(content, ''))
  );

create or replace function public.normalize_evry_username(raw_value text, fallback_value uuid)
returns text
language plpgsql
immutable
as $$
declare
  normalized text;
begin
  normalized := lower(regexp_replace(coalesce(raw_value, ''), '[^a-zA-Z0-9_]+', '_', 'g'));
  normalized := trim(both '_' from normalized);

  if length(normalized) < 3 then
    normalized := 'evry_' || replace(fallback_value::text, '-', '');
    normalized := left(normalized, 24);
  end if;

  return left(normalized, 32);
end;
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_username text;
  next_display_name text;
  next_avatar text;
  next_user_id uuid;
begin
  next_username := public.normalize_evry_username(
    coalesce(new.raw_user_meta_data->>'username', new.raw_user_meta_data->>'user_name', split_part(new.email, '@', 1)),
    new.id
  );
  next_display_name := coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    new.raw_user_meta_data->>'display_name',
    next_username
  );
  next_avatar := coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture');

  insert into public.users (auth_user_id, email, username, display_name, avatar_url)
  values (new.id, new.email, next_username, next_display_name, next_avatar)
  on conflict (auth_user_id) do update set
    email = excluded.email,
    display_name = excluded.display_name,
    avatar_url = coalesce(public.users.avatar_url, excluded.avatar_url)
  returning id into next_user_id;

  insert into public.profiles (user_id, username, display_name, avatar_url)
  values (next_user_id, next_username, next_display_name, next_avatar)
  on conflict (user_id) do update set
    username = excluded.username,
    display_name = excluded.display_name,
    avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create or replace function public.create_like_notification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user uuid;
begin
  select author_id into target_user from public.posts where id = new.post_id;

  if target_user is not null and target_user <> new.user_id then
    insert into public.notifications (user_id, actor_id, type, text, post_id)
    values (target_user, new.user_id, 'LIKE', 'liked your post', new.post_id);
  end if;

  return new;
end;
$$;

drop trigger if exists likes_create_notification on public.likes;
create trigger likes_create_notification
  after insert on public.likes
  for each row execute function public.create_like_notification();

create or replace function public.create_comment_notification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user uuid;
begin
  select author_id into target_user from public.posts where id = new.post_id;

  if target_user is not null and target_user <> new.author_id then
    insert into public.notifications (user_id, actor_id, type, text, post_id, comment_id)
    values (target_user, new.author_id, 'COMMENT', 'commented on your post', new.post_id, new.id);
  end if;

  return new;
end;
$$;

drop trigger if exists comments_create_notification on public.comments;
create trigger comments_create_notification
  after insert on public.comments
  for each row execute function public.create_comment_notification();

create or replace function public.create_follow_notification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (user_id, actor_id, type, text)
  values (new.following_id, new.follower_id, 'FOLLOW', 'started following you');
  return new;
end;
$$;

drop trigger if exists follows_create_notification on public.follows;
create trigger follows_create_notification
  after insert on public.follows
  for each row execute function public.create_follow_notification();

create or replace view public.post_stats as
select
  p.id as post_id,
  count(distinct l.id)::int as likes_count,
  count(distinct c.id)::int as comments_count,
  count(distinct b.id)::int as bookmarks_count
from public.posts p
left join public.likes l on l.post_id = p.id
left join public.comments c on c.post_id = p.id
left join public.bookmarks b on b.post_id = p.id
group by p.id;

create or replace view public.profile_stats as
select
  u.id as user_id,
  count(distinct p.id)::int as posts_count,
  count(distinct followers.id)::int as followers_count,
  count(distinct following.id)::int as following_count
from public.users u
left join public.posts p on p.author_id = u.id
left join public.follows followers on followers.following_id = u.id
left join public.follows following on following.follower_id = u.id
group by u.id;

do $$
begin
  begin
    alter publication supabase_realtime add table public.conversation_participants;
  exception when duplicate_object then
    null;
  end;
end;
$$;
