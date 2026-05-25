import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const postId = String(body.postId || '');
    const parentId = body.parentId ? String(body.parentId) : null;
    const type = String(body.type || 'TEXT');
    const content = body.content ? String(body.content).trim() : null;
    const voiceUrl = body.voiceUrl ? String(body.voiceUrl) : null;

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    if (!content && !voiceUrl) {
      return NextResponse.json(
        { error: 'Comment text or voice is required' },
        { status: 400 }
      );
    }

    const comment = await prisma.$transaction(async (tx) => {
      const created = await tx.comment.create({
        data: {
          postId,
          parentId,
          clerkUserId: userId,
          userName:
            user.firstName ||
            user.username ||
            user.emailAddresses[0]?.emailAddress ||
            'EVRY User',
          type,
          content,
          voiceUrl,
        },
      });

      await tx.post.update({
        where: {
          id: postId,
        },
        data: {
          comments: { increment: 1 },
          ...(voiceUrl ? { voiceComments: { increment: 1 } } : {}),
        },
      });

      return created;
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error('CREATE COMMENT failed:', error);
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}
