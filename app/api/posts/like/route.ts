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

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    const existing = await prisma.like.findFirst({
      where: {
        postId,
        clerkUserId: userId,
      },
    });

    if (existing) {
      await prisma.like.delete({
        where: {
          id: existing.id,
        },
      });

      await prisma.post.update({
        where: {
          id: postId,
        },
        data: {
          likes: {
            decrement: 1,
          },
        },
      });

      return NextResponse.json({ liked: false });
    }

    await prisma.like.create({
      data: {
        postId,
        clerkUserId: userId,
        userName:
          user.firstName ||
          user.username ||
          user.emailAddresses[0]?.emailAddress ||
          'EVRY User',
      },
    });

    await prisma.post.update({
      where: {
        id: postId,
      },
      data: {
        likes: {
          increment: 1,
        },
      },
    });

    return NextResponse.json({ liked: true });
  } catch (error) {
    console.error('LIKE POST failed:', error);
    return NextResponse.json(
      { error: 'Failed to like post' },
      { status: 500 }
    );
  }
}