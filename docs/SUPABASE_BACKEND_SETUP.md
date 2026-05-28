# EVRY Supabase Backend Setup

This setup adds Supabase as the production backend foundation for EVRY while preserving the current Next.js UI, Clerk/Prisma runtime, and existing API routes during migration.

## 1. Create Supabase Project

1. Create a new Supabase project.
2. Copy the project URL and keys from Project Settings.
3. Add values to `.env.local` using `.env.example` as the template.

```bash
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
SUPABASE_STORAGE_BUCKET="evry-media"
```

## 2. Enable Auth Providers

In Supabase Dashboard:

1. Enable Email authentication.
2. Enable Google and GitHub providers when OAuth credentials are ready.
3. Add redirect URL:

```text
http://localhost:3000/auth/callback
https://your-domain.com/auth/callback
```

The codebase includes helpers for:

- Email sign up
- Email login
- Logout
- Google OAuth placeholder
- GitHub OAuth placeholder
- Session callback at `/auth/callback`
- Forgot password page at `/auth/forgot-password`
- Profile onboarding page at `/auth/onboarding`

## 3. Apply Database Migration

Use Supabase CLI or paste the SQL in the Dashboard SQL editor:

```bash
supabase db push
```

Migration file:

```text
supabase/migrations/20260527000000_evry_social_platform.sql
supabase/migrations/20260527010000_evry_phase6_auth_realtime.sql
```

It creates:

- `users`
- `profiles`
- `posts`
- `comments`
- `likes`
- `bookmarks`
- `follows`
- `conversations`
- `conversation_participants`
- `messages`
- `notifications`
- `stories`
- `story_views`
- `story_reactions`

## 4. Storage

The migration creates the `evry-media` bucket with:

- Public read access
- Authenticated owner uploads
- Owner update/delete policies
- Allowed image/video/audio mime types
- 25MB file size limit

Client upload helper:

```text
lib/supabase/storage.ts
```

## 5. Realtime

The migration adds core social tables to `supabase_realtime`.

Realtime helpers:

```text
lib/supabase/realtime.ts
```

Prepared channels:

- Feed updates
- Comments
- Likes
- Notifications
- Messages
- Presence/online state
- Typing state via `conversation_participants.typing`
- Unread state via `conversation_participants.last_read_at`

## 6. Security

RLS is enabled on every social table.

Policies enforce:

- Users can only update their own user/profile records.
- Users can only create/edit/delete their own posts and comments.
- Bookmarks are private to the owner.
- Notifications are private to the recipient.
- Messages are readable only by conversation participants.
- Storage uploads are restricted to the authenticated user's folder.

## 7. Migration Strategy

Current EVRY APIs still use Clerk/Prisma so the app remains stable. The Supabase layer is now ready for gradual route-by-route migration:

1. Move uploads to Supabase Storage.
2. Move posts/comments/likes/bookmarks to Supabase tables.
3. Move follows/messages/notifications.
4. Replace Clerk-only auth gates with Supabase session gates if desired.
5. Remove Prisma once all routes have migrated.
