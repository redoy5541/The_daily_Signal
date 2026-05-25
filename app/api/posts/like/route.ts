import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const postId = String(body.postId || '');
    const action = String(body.action || 'LIKE');

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    const userName =
      user.firstName ||
      user.username ||
      user.emailAddresses[0]?.emailAddress ||
      'EVRY User';

    if (action === 'DISLIKE') {
      const existing = await prisma.dislike.findUnique({
        where: {
          postId_clerkUserId: {
            postId,
            clerkUserId: userId,
          },
        },
      });

      const existingLike = await prisma.like.findUnique({
        where: {
          postId_clerkUserId: {
            postId,
            clerkUserId: userId,
          },
        },
      });

      await prisma.$transaction(async (tx) => {
        if (existing) {
          await tx.dislike.delete({ where: { id: existing.id } });
          await tx.post.update({
            where: { id: postId },
            data: { dislikes: { decrement: 1 } },
          });
          return;
        }

        if (existingLike) {
          await tx.like.delete({ where: { id: existingLike.id } });
        }

        await tx.dislike.create({
          data: {
            postId,
            clerkUserId: userId,
            userName,
          },
        });

        await tx.post.update({
          where: { id: postId },
          data: {
            dislikes: { increment: 1 },
            ...(existingLike ? { likes: { decrement: 1 } } : {}),
          },
        });
      });

      return NextResponse.json({ success: true });
    }

    const existing = await prisma.like.findUnique({
      where: {
        postId_clerkUserId: {
          postId,
          clerkUserId: userId,
        },
      },
    });

    const existingDislike = await prisma.dislike.findUnique({
      where: {
        postId_clerkUserId: {
          postId,
          clerkUserId: userId,
        },
      },
    });

    await prisma.$transaction(async (tx) => {
      if (existing) {
        await tx.like.delete({ where: { id: existing.id } });
        await tx.post.update({
          where: { id: postId },
          data: { likes: { decrement: 1 } },
        });
        return;
      }

      if (existingDislike) {
        await tx.dislike.delete({ where: { id: existingDislike.id } });
      }

      await tx.like.create({
        data: {
          postId,
          clerkUserId: userId,
          userName,
        },
      });

      await tx.post.update({
        where: { id: postId },
        data: {
          likes: { increment: 1 },
          ...(existingDislike ? { dislikes: { decrement: 1 } } : {}),
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('LIKE POST failed:', error);
    return NextResponse.json({ error: 'Failed to like post' }, { status: 500 });
  }
}
