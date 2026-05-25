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

    const post = await prisma.post.findFirst({
      where: {
        id: postId,
        clerkUserId: userId,
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (post.type === 'VOICE') {
      return NextResponse.json(
        { error: 'Voice posts cannot be edited. Delete only.' },
        { status: 400 }
      );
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
        commentsData: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('EDIT POST failed:', error);
    return NextResponse.json({ error: 'Failed to edit post' }, { status: 500 });
  }
}