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

    const existing = await prisma.like.findUnique({
      where: {
        postId_clerkUserId: {
          postId,
          clerkUserId: userId,
        },
      },
    });

    if (existing) {
      await prisma.like.delete({
        where: {
          id: existing.id,
        },
      });
    } else {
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
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('LIKE POST failed:', error);
    return NextResponse.json({ error: 'Failed to like post' }, { status: 500 });
  }
}