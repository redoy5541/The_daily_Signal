import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';
import { upsertCurrentUser } from '@/lib/server/profile';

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

    const profile = await upsertCurrentUser(userId, user);
    const post = await prisma.post.findFirst({
      where: {
        id: postId,
        archived: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      select: {
        id: true,
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const existing = await prisma.savedPost.findUnique({
      where: {
        userId_postId: {
          userId: profile.id,
          postId,
        },
      },
    });

    if (existing) {
      await prisma.savedPost.delete({
        where: {
          id: existing.id,
        },
      });
      return NextResponse.json({ saved: false });
    }

    await prisma.savedPost.create({
      data: {
        userId: profile.id,
        postId,
      },
    });

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error('POST /api/saved-posts failed:', error);
    return NextResponse.json({ error: 'Failed to save post' }, { status: 500 });
  }
}
