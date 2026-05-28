import { prisma } from '@/lib/prisma';
import { createNotification } from '@/lib/server/notifications';

function normalizeUsername(value: string) {
  return value.trim().replace(/^@/, '').toLowerCase();
}

type AuthUser = {
  id: string;
  username?: string | null;
  email?: string | null;
  firstName?: string | null;
  imageUrl?: string | null;
  user_metadata?: Record<string, unknown>;
  emailAddresses?: Array<{ emailAddress?: string | null }>;
};

function getMetadataValue(user: AuthUser, keys: string[]) {
  if (!user.user_metadata) return undefined;
  for (const key of keys) {
    const value = user.user_metadata[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value;
    }
  }
  return undefined;
}

export function getUserIdentity(user: AuthUser) {
  const fallback = user.id.slice(-8).toLowerCase();
  const username = normalizeUsername(
    user.username ||
      getMetadataValue(user, ['username', 'user_name', 'handle']) ||
      user.email?.split('@')[0] ||
      fallback
  );

  const displayName = String(
    user.firstName ||
      user.username ||
      getMetadataValue(user, ['full_name', 'name', 'display_name']) ||
      user.email ||
      fallback
  ).trim() || 'EVRY User';

  const avatarUrl = String(
    user.imageUrl ||
      getMetadataValue(user, ['avatar_url', 'avatarUrl']) ||
      ''
  ).trim() || null;

  return {
    username,
    displayName,
    avatarUrl,
  };
}

export async function upsertCurrentUser(userId: string, user: AuthUser) {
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
