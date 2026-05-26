<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# EVRY Engineering Rules

## Commands
- `npm run dev`
- `npm run lint`
- `npm run build`
- `npx prisma generate`
- `npx prisma migrate dev`

## Architecture
- Preserve existing UI and interaction behavior unless the user explicitly requests a redesign.
- Avoid giant files. Split client surfaces into `components/`, `hooks/`, `types/`, and `lib/`.
- Use TypeScript only for application code.
- Use Tailwind only for styling.
- Prefer reusable components and small server helpers over duplicated API logic.
- Keep animations smooth, restrained, and production-safe.
- Prefer database-backed social data over local-only state.

## Data Rules
- Do not hardcode users, friends, stories, messages, creators, avatars, or relationships.
- Social discovery must come from database/API/search routes.
- Media URLs must come from a production upload layer such as Cloudinary.
- Use Clerk for identity and Prisma/PostgreSQL for social graph data.

## Testing
- Always run `npm run lint` before finishing.
- Run `npx prisma generate` after Prisma schema changes.
- Run `npm run build` when the change touches routing, server code, or shared architecture.
