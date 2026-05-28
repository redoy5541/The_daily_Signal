import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getUserIdentity, upsertCurrentUser } from '@/lib/server/profile';
import { checkRateLimit } from '@/lib/server/rate-limit';
import {
  createSupabasePost,
  listSupabasePosts,
} from '@/lib/server/supabase-posts';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Math.max(Number(searchParams.get('limit') || 12), 1), 50);
    const cursor = searchParams.get('cursor');
    const feed = (searchParams.get('feed') || 'EVERYONE') as 'EVERYONE' | 'FOLLOWING';
    const search = (searchParams.get('search') || '').trim();

    const supabasePage = await listSupabasePosts({
      cursor,
      feed,
      search,
      limit,
    });

    if (supabasePage) {
      return NextResponse.json(supabasePage);
    }

    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const cursorDate = cursor ? new Date(cursor) : null;
    const cursorIsDate = Boolean(cursorDate && !Number.isNaN(cursorDate.getTime()));

    const baseConditions: Prisma.PostWhereInput[] = [
      {
        OR: [
          {
            archived: false,
            expiresAt: {
              gt: now,
            },
          },
          {
            clerkUserId: userId,
            archived: true,
          },
        ],
      },
    ];

    if (cursorIsDate && cursorDate) {
      baseConditions.push({
        createdAt: {
          lt: cursorDate,
        },
      });
    }

    if (search) {
      baseConditions.push({
        OR: [
          {
            content: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            authorName: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            authorUsername: {
              contains: search,
              mode: 'insensitive',
            },
          },
        ],
      });
    }

    if (feed === 'FOLLOWING') {
      const profile = await prisma.user.findUnique({
        where: {
          clerkUserId: userId,
        },
        select: {
          following: {
            select: {
              following: {
                select: {
                  clerkUserId: true,
                },
              },
            },
          },
        },
      });

      const followingClerkIds = [
        userId,
        ...(profile?.following.map((item) => item.following.clerkUserId) || []),
      ];

      baseConditions.push({
        clerkUserId: {
          in: followingClerkIds,
        },
      });
    }

    const posts = await prisma.post.findMany({
      where: {
        AND: baseConditions,
      },
      ...(cursor && !cursorIsDate
        ? {
            cursor: {
              id: cursor,
            },
            skip: 1,
          }
        : {}),
      include: {
        reactions: true,
        dislikesData: true,
        commentsData: {
          include: {
            replies: {
              orderBy: {
                createdAt: 'asc',
              },
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });

    const hasMore = posts.length > limit;
    const pagePosts = hasMore ? posts.slice(0, limit) : posts;
    const nextCursor = hasMore ? pagePosts[pagePosts.length - 1]?.id || null : null;

    return NextResponse.json({ posts: pagePosts, nextCursor });
  } catch (error) {
    console.error('GET /api/posts failed:', error);
    return NextResponse.json({ error: 'Failed to load posts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const content = String(body.content || '').trim();
    const imageUrl = body.imageUrl ? String(body.imageUrl) : null;
    const type = String(body.type || 'TEXT');
    const visibility = String(body.visibility || 'EVERYONE');
    const allowedTypes = new Set(['TEXT', 'IMAGE', 'VIDEO', 'VOICE', 'MOOD']);
    const allowedVisibilities = new Set(['EVERYONE', 'FRIENDS', 'ONLY_ME']);

    if (imageUrl && (imageUrl.startsWith('data:') || imageUrl.startsWith('blob:'))) {
      return NextResponse.json(
        { error: 'Post media must be a secure hosted URL' },
        { status: 400 }
      );
    }

    if (imageUrl && imageUrl.length > 2048) {
      return NextResponse.json({ error: 'Post media URL is too long' }, { status: 400 });
    }

    if (content.length > 5000) {
      return NextResponse.json({ error: 'Post content is too long' }, { status: 400 });
    }

    if (!allowedTypes.has(type)) {
      return NextResponse.json({ error: 'Invalid post type' }, { status: 400 });
    }

    if (!allowedVisibilities.has(visibility)) {
      return NextResponse.json({ error: 'Invalid post visibility' }, { status: 400 });
    }

    if (!content && !imageUrl) {
      return NextResponse.json(
        { error: 'Post content or media is required' },
        { status: 400 }
      );
    }

    const supabasePost = await createSupabasePost({
      content,
      imageUrl,
      type,
      visibility,
    });

    if (supabasePost) {
      return NextResponse.json(supabasePost, { status: 201 });
    }

    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!checkRateLimit(`post:${userId}`, { limit: 30, windowMs: 60_000 })) {
      return NextResponse.json({ error: 'Too many posts' }, { status: 429 });
    }

    await upsertCurrentUser(userId, user);

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const identity = getUserIdentity(user);

    const post = await prisma.post.create({
      data: {
        clerkUserId: userId,
        authorName: identity.displayName,
        authorUsername: identity.username || null,
        content,
        imageUrl,
        type,
        visibility,
        expiresAt,
      },
      include: {
        reactions: true,
        dislikesData: true,
        commentsData: true,
      },
    });

    const hashtags = content.match(/#[\w]+/g) || [];
    await Promise.all(
      [...new Set(hashtags.map((tag) => tag.slice(1).toLowerCase()))].map((name) =>
        prisma.hashtag.upsert({
          where: {
            name,
          },
          create: {
            name,
            postCount: 1,
          },
          update: {
            postCount: {
              increment: 1,
            },
          },
        })
      )
    );

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error('POST /api/posts failed:', error);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const postId = String(body.postId || '');

    const existingPost = await prisma.post.findFirst({
      where: {
        id: postId,
        clerkUserId: userId,
      },
    });

    if (!existingPost) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const updatedPost = await prisma.post.update({
      where: {
        id: postId,
      },
      data: {
        archived: !existingPost.archived,
      },
      include: {
        reactions: true,
        dislikesData: true,
        commentsData: true,
      },
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error('PATCH /api/posts failed:', error);
    return NextResponse.json({ error: 'Failed to archive post' }, { status: 500 });
  }
}
