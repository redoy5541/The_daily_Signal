import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { createNotification, upsertCurrentUserProfile } from '@/lib/server/profile';

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const actor = await upsertCurrentUserProfile(userId, user);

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

    const comment = await prisma.comment.create({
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

    await prisma.post.update({
      where: { id: postId },
      data: {
        comments: { increment: 1 },
        ...(voiceUrl ? { voiceComments: { increment: 1 } } : {}),
      },
    });

    const post = await prisma.post.findUnique({
      where: {
        id: postId,
      },
    });
    const postAuthor = post
      ? await prisma.userProfile.findUnique({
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
