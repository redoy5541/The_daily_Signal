# EVRY Permanent Engineering Blueprint

EVRY is a futuristic realtime social platform. The target is not a frontend demo. The target is a production-grade social network with real users, real relationships, realtime messaging, profile pages, stories, ranked feeds, media infrastructure, discovery, notifications, moderation, and a polished mobile app experience.

## Product Vision
- Feel like Apple, Discord, Threads, Arc Browser, and cyberpunk without becoming a generic bootstrap social app.
- Prioritize glassmorphism, neon gradients, smooth blur, layered depth, dynamic glow, premium dark mode, and fast mobile-first interactions.
- Keep the first screen useful. EVRY is an app, not a marketing landing page.

## Anti-Fake Data Rule
Never hardcode social entities.

Do not add:
- fake story users
- fake friend suggestions
- fake usernames
- fake avatars
- placeholder messages
- mock relationships

Use database-backed APIs for people, follows, messages, stories, profile data, search results, and trending surfaces.

## Current Stack
- Next.js App Router
- React client/server components
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- Clerk authentication
- TanStack Query
- Cloudinary upload API

## Core Data Models
- `User`: Clerk-linked profile with username, display name, avatar, cover, bio, verification, online state.
- `Follow`: follower/following relationship.
- `Conversation` and `ConversationParticipant`: real chat threads.
- `Message`: text/image/voice message data with delivery/read state.
- `Story`, `StoryView`, `StoryReaction`: real 24 hour stories.
- `Notification`: follow, reaction, comment, reply, and message events.
- `SavedPost`: bookmarks.
- `Hashtag`: searchable/trending tags.
- `Block` and `Report`: trust and safety.

## Required API Areas
- `/api/search/users`
- `/api/search/posts`
- `/api/search/tags`
- `/api/follows`
- `/api/messages`
- `/api/notifications`
- `/api/stories`
- `/api/uploads`
- `/api/explore`
- `/api/saved-posts`
- `/api/blocks`
- `/api/reports`

## Search And Discovery
Users must be able to search usernames, display names, posts, and hashtags. PostgreSQL search is acceptable for the current stage. Meilisearch is the preferred future search engine for typo tolerance and social-scale discovery.

## Media System
Base64 should never be stored in the database. Temporary base64 previews are acceptable in the browser before upload. Production media must flow through Cloudinary for images, videos, voice uploads, compression, thumbnails, transformations, and CDN delivery.

## Realtime Direction
Use Pusher or Socket.io for:
- live likes
- live comments
- live messages
- online users
- typing indicators
- story reactions
- notification updates

Pusher is preferred for simpler scaling and presence support.

## Feed Engine
The feed should not stay purely chronological. EVRY ranking should use:

```ts
score =
  likes * 3 +
  comments * 5 +
  shares * 8 +
  watchTime * 10 -
  ageDecay;
```

Required feed capabilities:
- pagination
- infinite scroll
- optimistic updates
- query caching
- lazy rendering
- virtualized rendering for large feeds

## Mobile App Direction
EVRY must feel native on mobile:
- bottom navigation
- full-screen stories
- swipe gestures
- floating create button
- pull to refresh
- native-feeling page transitions
- haptic-like feedback animations

## Security And Trust
Production work must include:
- rate limiting
- upload validation
- report flows
- block flows
- moderation-ready schemas
- future AI moderation for NSFW, spam, and toxicity

## Engineering Priorities
1. Keep `HomeClient.tsx` orchestration-only.
2. Prefer small components by domain: `layout`, `feed`, `post`, `comments`, `stories`, `chat`, `composer`, `modals`.
3. Keep shared types in `types/`.
4. Keep API wrappers and server helpers in `lib/`.
5. Use TanStack Query for client data synchronization and optimistic updates.
6. Use `next/image` for image rendering.
7. Run `npx prisma generate` after schema changes.
8. Run `npm run lint` before finishing.

## Next Engineering Phases
1. Complete modular architecture.
2. Finish Cloudinary media migration.
3. Add realtime messaging and presence.
4. Expand real profiles.
5. Harden follow/block/report systems.
6. Add notification center.
7. Add search and discovery pages.
8. Add ranked infinite feed.
9. Add explore page.
10. Add recommendation systems.
