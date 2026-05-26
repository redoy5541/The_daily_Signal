import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

import { createNotification, upsertCurrentUser } from '@/lib/server/profile';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await upsertCurrentUser(userId, user);
    const following = await prisma.follow.findMany({
      where: {
        followerId: profile.id,
      },
      include: {
        following: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(
      following.map((item) => ({
        name: item.following.displayName,
        username: item.following.username,
        status: item.following.verified ? 'Verified creator' : 'Following',
        avatar: item.following.avatarUrl || item.following.displayName[0]?.toUpperCase() || 'E',
        avatarUrl: item.following.avatarUrl,
      }))
    );
  } catch (error) {
    console.error('GET /api/follows failed:', error);
    return NextResponse.json({ error: 'Failed to load follows' }, { status: 500 });
  }
}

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

    if (!username || username.length > 32) {
      return NextResponse.json({ error: 'Valid username is required' }, { status: 400 });
    }

    if (!['FOLLOW', 'UNFOLLOW'].includes(action)) {
      return NextResponse.json({ error: 'Invalid follow action' }, { status: 400 });
    }

    const follower = await upsertCurrentUser(userId, user);
    const following = await prisma.user.findUnique({
      where: {
        username,
      },
      select: {
        id: true,
        displayName: true,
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

    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: follower.id,
          followingId: following.id,
        },
      },
    });

    if (existingFollow) {
      return NextResponse.json({ following: true });
    }

    await prisma.follow.create({
      data: {
        followerId: follower.id,
        followingId: following.id,
      },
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
