import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const postId = String(body.postId || '');
    const content = String(body.content || '').trim();
    const imageUrl = body.imageUrl === undefined ? undefined : body.imageUrl;
    const type = body.type === undefined ? undefined : String(body.type);
    const allowedTypes = new Set(['TEXT', 'IMAGE', 'VIDEO', 'VOICE', 'MOOD']);

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    if (typeof imageUrl === 'string' && (imageUrl.startsWith('data:') || imageUrl.startsWith('blob:'))) {
      return NextResponse.json({ error: 'Post media must be a secure hosted URL' }, { status: 400 });
    }

    if (typeof imageUrl === 'string' && imageUrl.length > 2048) {
      return NextResponse.json({ error: 'Post media URL is too long' }, { status: 400 });
    }

    if (content.length > 5000) {
      return NextResponse.json({ error: 'Post content is too long' }, { status: 400 });
    }

    if (type !== undefined && !allowedTypes.has(type)) {
      return NextResponse.json({ error: 'Invalid post type' }, { status: 400 });
    }

    if (!content && !imageUrl) {
      return NextResponse.json({ error: 'Post content or media is required' }, { status: 400 });
    }

    const post = await prisma.post.findFirst({
      where: {
        id: postId,
        clerkUserId: userId,
      },
      select: {
        id: true,
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const updated = await prisma.post.update({
      where: {
        id: postId,
      },
      data: {
        content,
        ...(imageUrl !== undefined ? { imageUrl } : {}),
        ...(type !== undefined ? { type } : {}),
      },
      include: {
        reactions: true,
        dislikesData: true,
        commentsData: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('EDIT POST failed:', error);
    return NextResponse.json({ error: 'Failed to edit post' }, { status: 500 });
  }
}
