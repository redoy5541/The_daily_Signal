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
    const query = (searchParams.get('q')?.replace(/^#/, '').trim() || '').slice(0, 80);
    const tags = await prisma.hashtag.findMany({
      where: query
        ? {
            name: {
              contains: query,
              mode: 'insensitive',
            },
          }
        : {},
      orderBy: [{ postCount: 'desc' }, { createdAt: 'desc' }],
      take: 20,
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error('GET /api/search/tags failed:', error);
    return NextResponse.json({ error: 'Failed to search tags' }, { status: 500 });
  }
}
