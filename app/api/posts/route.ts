import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();

    const posts = await prisma.post.findMany({
      where: {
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(posts);
  } catch (error) {
    console.error('GET /api/posts failed:', error);
    return NextResponse.json({ error: 'Failed to load posts' }, { status: 500 });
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

    const content = String(body.content || '').trim();
    const imageUrl = body.imageUrl ? String(body.imageUrl) : null;
    const type = String(body.type || 'TEXT');
    const visibility = String(body.visibility || 'EVERYONE');

    if (!content && !imageUrl) {
      return NextResponse.json(
        { error: 'Post content or media is required' },
        { status: 400 }
      );
    }

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const post = await prisma.post.create({
      data: {
        clerkUserId: userId,
        authorName:
          user.firstName ||
          user.username ||
          user.emailAddresses[0]?.emailAddress ||
          'EVRY User',
        authorUsername: user.username || null,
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
