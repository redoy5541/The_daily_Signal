import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

import { createNotification, upsertCurrentUserProfile } from '@/lib/server/profile';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const username = String(body.username || '').replace(/^@/, '').toLowerCase();
    const action = String(body.action || 'FOLLOW');

    const follower = await upsertCurrentUserProfile(userId, user);
    const following = await prisma.userProfile.findUnique({
      where: {
        username,
      },
    });

    if (!following) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    if (follower.id === following.id) {
      return NextResponse.json({ error: 'You cannot follow yourself' }, { status: 400 });
    }

    if (action === 'UNFOLLOW') {
      await prisma.follow.deleteMany({
        where: {
          followerId: follower.id,
          followingId: following.id,
        },
      });

      return NextResponse.json({ following: false });
    }

    await prisma.follow.upsert({
      where: {
        followerId_followingId: {
          followerId: follower.id,
          followingId: following.id,
        },
      },
      create: {
        followerId: follower.id,
        followingId: following.id,
      },
      update: {},
    });

    await createNotification({
      userId: following.id,
      actorId: follower.id,
      type: 'FOLLOW',
      text: `${follower.displayName} followed you`,
    });

    return NextResponse.json({ following: true });
  } catch (error) {
    console.error('POST /api/follows failed:', error);
    return NextResponse.json({ error: 'Failed to update follow' }, { status: 500 });
  }
}
