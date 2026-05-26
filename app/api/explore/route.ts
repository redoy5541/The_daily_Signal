import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [creators, posts, tags] = await Promise.all([
      prisma.user.findMany({
        where: {
          NOT: {
            clerkUserId: userId,
          },
        },
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          verified: true,
        },
        orderBy: [{ verified: 'desc' }, { createdAt: 'desc' }],
        take: 8,
      }),
      prisma.post.findMany({
        where: {
          archived: false,
          expiresAt: {
            gt: new Date(),
          },
        },
        orderBy: [{ likes: 'desc' }, { comments: 'desc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          content: true,
          imageUrl: true,
          type: true,
          authorName: true,
          authorUsername: true,
          likes: true,
          comments: true,
          createdAt: true,
          expiresAt: true,
        },
        take: 12,
      }),
      prisma.hashtag.findMany({
        orderBy: [{ postCount: 'desc' }, { createdAt: 'desc' }],
        take: 10,
      }),
    ]);

    return NextResponse.json({
      creators,
      posts,
      tags,
    });
  } catch (error) {
    console.error('GET /api/explore failed:', error);
    return NextResponse.json({ error: 'Failed to load explore' }, { status: 500 });
  }
}
