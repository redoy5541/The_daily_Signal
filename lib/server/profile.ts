import type { User } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';
import { createNotification } from '@/lib/server/notifications';

function normalizeUsername(value: string) {
  return value.trim().replace(/^@/, '').toLowerCase();
}

export function getUserIdentity(user: User) {
  const fallback = user.id.slice(-8).toLowerCase();
  const username = normalizeUsername(
    user.username || user.emailAddresses[0]?.emailAddress?.split('@')[0] || fallback
  );

  return {
    username,
    displayName:
      user.firstName ||
      user.username ||
      user.emailAddresses[0]?.emailAddress ||
      'EVRY User',
    avatarUrl: user.imageUrl || null,
  };
}

export async function upsertCurrentUser(userId: string, user: User) {
  const identity = getUserIdentity(user);

  return prisma.user.upsert({
    where: {
      clerkUserId: userId,
    },
    create: {
      clerkUserId: userId,
      username: identity.username,
      displayName: identity.displayName,
      avatarUrl: identity.avatarUrl,
    },
    update: {
      username: identity.username,
      displayName: identity.displayName,
    },
  });
}

export { createNotification };
