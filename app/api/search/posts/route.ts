import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q')?.trim() || '').slice(0, 100);

    const posts = await prisma.post.findMany({
      where: {
        archived: false,
        expiresAt: {
          gt: new Date(),
        },
        ...(query
          ? {
              OR: [
                { content: { contains: query, mode: 'insensitive' } },
                { authorName: { contains: query, mode: 'insensitive' } },
                { authorUsername: { contains: query, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        clerkUserId: true,
        content: true,
        imageUrl: true,
        type: true,
        visibility: true,
        authorName: true,
        authorUsername: true,
        likes: true,
        dislikes: true,
        comments: true,
        voiceComments: true,
        archived: true,
        createdAt: true,
        expiresAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 30,
    });

    return NextResponse.json(posts);
  } catch (error) {
    console.error('GET /api/search/posts failed:', error);
    return NextResponse.json({ error: 'Failed to search posts' }, { status: 500 });
  }
}
