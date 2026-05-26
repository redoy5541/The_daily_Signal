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
    const username = String(body.username || '').replace(/^@/, '').toLowerCase();

    if (!username || username.length > 32) {
      return NextResponse.json({ error: 'Valid username is required' }, { status: 400 });
    }

    const blocker = await upsertCurrentUser(userId, user);
    const blocked = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
      },
    });

    if (!blocked) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (blocked.id === blocker.id) {
      return NextResponse.json({ error: 'You cannot block yourself' }, { status: 400 });
    }

    await prisma.block.upsert({
      where: {
        blockerId_blockedId: {
          blockerId: blocker.id,
          blockedId: blocked.id,
        },
      },
      create: {
        blockerId: blocker.id,
        blockedId: blocked.id,
      },
      update: {},
    });

    return NextResponse.json({ blocked: true });
  } catch (error) {
    console.error('POST /api/blocks failed:', error);
    return NextResponse.json({ error: 'Failed to block user' }, { status: 500 });
  }
}
