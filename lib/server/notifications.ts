import { prisma } from '@/lib/prisma';

export type NotificationCreateInput = {
  userId?: string | null;
  actorId?: string | null;
  type: 'LIKE' | 'COMMENT' | 'REPLY' | 'FOLLOW' | string;
  text: string;
  postId?: string | null;
  commentId?: string | null;
};

export async function createNotification(input: NotificationCreateInput) {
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

export async function getNotificationsForUser(userId: string) {
  return prisma.notification.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 50,
  });
}

export async function markNotificationsRead(userId: string) {
  return prisma.notification.updateMany({
    where: {
      userId,
      read: false,
    },
    data: {
      read: true,
    },
  });
}
