import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { userId } = await auth();
    const { username } = await params;
    const normalizedUsername = username.replace(/^@/, '').toLowerCase();

    const profile = await prisma.user.findUnique({
      where: {
        username: normalizedUsername,
      },
      include: {
        followers: true,
        following: true,
      },
    });

    const posts = await prisma.post.findMany({
      where: {
        authorUsername: normalizedUsername,
        archived: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        reactions: true,
        dislikesData: true,
        commentsData: true,
      },
    });

    if (!profile && posts.length === 0) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const isFollowing =
      Boolean(userId && profile) &&
      (await prisma.follow.findFirst({
        where: {
          followingId: profile!.id,
          follower: {
            clerkUserId: userId!,
          },
        },
      }));
    const isOwner = Boolean(userId && profile?.clerkUserId === userId);

    return NextResponse.json({
      profile: profile || {
        username: normalizedUsername,
        displayName: posts[0]?.authorName || normalizedUsername,
        bio: null,
        avatarUrl: null,
        coverUrl: null,
      },
      posts,
      stats: {
        posts: posts.length,
        followers: profile?.followers.length || 0,
        following: profile?.following.length || 0,
      },
      isFollowing: Boolean(isFollowing),
      isOwner,
    });
  } catch (error) {
    console.error('GET /api/profiles/[username] failed:', error);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}
