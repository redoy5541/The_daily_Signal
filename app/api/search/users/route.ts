import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';
import { upsertCurrentUser } from '@/lib/server/profile';

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q')?.replace(/^@/, '').trim() || '').slice(0, 80);
    const profile = await upsertCurrentUser(userId, user);
    const follows = await prisma.follow.findMany({
      where: {
        followerId: profile.id,
      },
      select: {
        followingId: true,
      },
    });
    const excludedUserIds = [profile.id, ...follows.map((follow) => follow.followingId)];
    const discoveryFilter = {
      id: {
        notIn: excludedUserIds,
      },
    };

    const users = await prisma.user.findMany({
      where: query
        ? {
            AND: [
              discoveryFilter,
              {
                OR: [
                  { username: { contains: query, mode: 'insensitive' } },
                  { displayName: { contains: query, mode: 'insensitive' } },
                ],
              },
            ],
          }
        : discoveryFilter,
      orderBy: [{ verified: 'desc' }, { createdAt: 'desc' }],
      take: 12,
    });

    return NextResponse.json(
      users.map((user) => ({
        id: user.id,
        name: user.displayName,
        username: user.username,
        status: user.verified ? 'Verified creator' : 'EVRY creator',
        avatar: user.avatarUrl || user.displayName[0]?.toUpperCase() || 'E',
        avatarUrl: user.avatarUrl,
        verified: user.verified,
      }))
    );
  } catch (error) {
    console.error('GET /api/search/users failed:', error);
    return NextResponse.json({ error: 'Failed to search users' }, { status: 500 });
  }
}
