import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { createNotification, upsertCurrentUser } from '@/lib/server/profile';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { createSupabaseComment } from '@/lib/server/supabase-posts';

const allowedCommentTypes = new Set(['TEXT', 'VOICE']);

export async function POST(request: Request) {
  try {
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

    if (!allowedCommentTypes.has(type)) {
      return NextResponse.json({ error: 'Invalid comment type' }, { status: 400 });
    }

    if (content && content.length > 1200) {
      return NextResponse.json({ error: 'Comment is too long' }, { status: 400 });
    }

    if (voiceUrl && (voiceUrl.startsWith('data:') || voiceUrl.startsWith('blob:') || voiceUrl.length > 2048)) {
      return NextResponse.json({ error: 'Voice comment must be a secure hosted URL' }, { status: 400 });
    }

    const supabaseComment = await createSupabaseComment({
      postId,
      parentId,
      content,
      voiceUrl,
    });

    if (supabaseComment) {
      return NextResponse.json(supabaseComment, { status: 201 });
    }

    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!checkRateLimit(`comment:${userId}`, { limit: 60, windowMs: 60_000 })) {
      return NextResponse.json({ error: 'Too many comments' }, { status: 429 });
    }

    const actor = await upsertCurrentUser(userId, user);

    const post = await prisma.post.findFirst({
      where: {
        id: postId,
        archived: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      select: {
        id: true,
        clerkUserId: true,
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (parentId) {
      const parent = await prisma.comment.findFirst({
        where: {
          id: parentId,
          postId,
        },
        select: {
          id: true,
        },
      });

      if (!parent) {
        return NextResponse.json({ error: 'Parent comment not found' }, { status: 404 });
      }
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
        where: { id: postId },
        data: {
          comments: { increment: 1 },
          ...(voiceUrl ? { voiceComments: { increment: 1 } } : {}),
        },
      });

      return created;
    });

    const postAuthor = post
      ? await prisma.user.findUnique({
          where: {
            clerkUserId: post.clerkUserId,
          },
        })
      : null;

    await createNotification({
      userId: postAuthor?.id,
      actorId: actor.id,
      type: parentId ? 'REPLY' : 'COMMENT',
      text: parentId
        ? `${actor.displayName} replied to a comment`
        : `${actor.displayName} commented on your post`,
      postId,
      commentId: comment.id,
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error('CREATE COMMENT failed:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const commentId = String(body.commentId || '');
    const content = body.content ? String(body.content).trim() : null;
    const voiceUrl = body.voiceUrl === undefined ? undefined : body.voiceUrl;
    const type = String(body.type || (voiceUrl ? 'VOICE' : 'TEXT'));

    if (!commentId) {
      return NextResponse.json(
        { error: 'Comment ID is required' },
        { status: 400 }
      );
    }

    const comment = await prisma.comment.findFirst({
      where: {
        id: commentId,
        clerkUserId: userId,
      },
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    const nextVoiceUrl =
      voiceUrl === undefined ? comment.voiceUrl : voiceUrl ? String(voiceUrl) : null;

    if (!content && !nextVoiceUrl) {
      return NextResponse.json(
        { error: 'Comment text or voice is required' },
        { status: 400 }
      );
    }

    if (content && content.length > 1200) {
      return NextResponse.json({ error: 'Comment is too long' }, { status: 400 });
    }

    if (!allowedCommentTypes.has(type)) {
      return NextResponse.json({ error: 'Invalid comment type' }, { status: 400 });
    }

    if (nextVoiceUrl && (nextVoiceUrl.startsWith('data:') || nextVoiceUrl.startsWith('blob:') || nextVoiceUrl.length > 2048)) {
      return NextResponse.json({ error: 'Voice comment must be a secure hosted URL' }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.comment.update({
        where: {
          id: commentId,
        },
        data: {
          content,
          type: nextVoiceUrl ? 'VOICE' : type,
          ...(voiceUrl !== undefined ? { voiceUrl: nextVoiceUrl } : {}),
        },
      });

      if (!comment.voiceUrl && nextVoiceUrl) {
        await tx.post.update({
          where: { id: comment.postId },
          data: { voiceComments: { increment: 1 } },
        });
      }

      if (comment.voiceUrl && !nextVoiceUrl) {
        await tx.post.update({
          where: { id: comment.postId },
          data: { voiceComments: { decrement: 1 } },
        });
      }

      return result;
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('EDIT COMMENT failed:', error);
    return NextResponse.json(
      { error: 'Failed to edit comment' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const commentId = String(body.commentId || '');

    if (!commentId) {
      return NextResponse.json(
        { error: 'Comment ID is required' },
        { status: 400 }
      );
    }

    const comment = await prisma.comment.findFirst({
      where: {
        id: commentId,
        clerkUserId: userId,
      },
      include: {
        replies: true,
      },
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    const removedCount = 1 + comment.replies.length;
    const removedVoiceCount =
      (comment.voiceUrl ? 1 : 0) +
      comment.replies.filter((reply) => Boolean(reply.voiceUrl)).length;

    await prisma.$transaction(async (tx) => {
      await tx.comment.delete({
        where: {
          id: commentId,
        },
      });

      await tx.post.update({
        where: {
          id: comment.postId,
        },
        data: {
          comments: { decrement: removedCount },
          ...(removedVoiceCount
            ? { voiceComments: { decrement: removedVoiceCount } }
            : {}),
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE COMMENT failed:', error);
    return NextResponse.json(
      { error: 'Failed to delete comment' },
      { status: 500 }
    );
  }
}
