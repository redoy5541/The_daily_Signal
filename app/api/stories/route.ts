import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const [stories, activePosts] = await Promise.all([
      prisma.story.findMany({
        where: {
          expiresAt: {
            gt: now,
          },
        },
        include: {
          user: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 30,
      }),
      prisma.post.findMany({
        where: {
          archived: false,
          expiresAt: {
            gt: now,
          },
          authorUsername: {
            not: null,
          },
        },
        select: {
          authorUsername: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 50,
      }),
    ]);

    const usernamesWithPosts = [
      ...new Set(
        activePosts
          .map((post) => post.authorUsername)
          .filter((username): username is string => Boolean(username))
      ),
    ];

    const activePostUsers =
      usernamesWithPosts.length > 0
        ? await prisma.user.findMany({
            where: {
              username: {
                in: usernamesWithPosts,
              },
            },
          })
        : [];

    const storyUsernames = new Set(stories.map((story) => story.user.username));
    const postStoryUsers = activePostUsers.filter((user) => !storyUsernames.has(user.username));

    return NextResponse.json(
      [
        ...stories.map((story) => ({
          id: story.id,
          name: story.user.displayName,
          username: story.user.username,
          avatar: story.user.avatarUrl || story.user.displayName[0]?.toUpperCase() || 'E',
          avatarUrl: story.user.avatarUrl,
          mediaUrl: story.mediaUrl,
          type: story.type,
        })),
        ...postStoryUsers.map((user) => ({
          id: `active-post-${user.id}`,
          name: user.displayName,
          username: user.username,
          avatar: user.avatarUrl || user.displayName[0]?.toUpperCase() || 'E',
          avatarUrl: user.avatarUrl,
          type: 'POST',
        })),
      ]
    );
  } catch (error) {
    console.error('GET /api/stories failed:', error);
    return NextResponse.json({ error: 'Failed to load stories' }, { status: 500 });
  }
}
