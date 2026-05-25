import type { User } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';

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
    profileImageUrl: user.imageUrl || null,
  };
}

export async function upsertCurrentUserProfile(userId: string, user: User) {
  const identity = getUserIdentity(user);

  return prisma.userProfile.upsert({
    where: {
      clerkUserId: userId,
    },
    create: {
      clerkUserId: userId,
      username: identity.username,
      displayName: identity.displayName,
      profileImageUrl: identity.profileImageUrl,
    },
    update: {
      username: identity.username,
      displayName: identity.displayName,
      profileImageUrl: identity.profileImageUrl,
    },
  });
}

export async function createNotification(input: {
  userId?: string | null;
  actorId?: string | null;
  type: string;
  text: string;
  postId?: string | null;
  commentId?: string | null;
}) {
  if (!input.userId || input.userId === input.actorId) return null;

  return prisma.notification.create({
    data: {
      userId: input.userId,
      actorId: input.actorId || null,
      type: input.type,
      text: input.text,
      postId: input.postId || null,
      commentId: input.commentId || null,
    },
  });
}
