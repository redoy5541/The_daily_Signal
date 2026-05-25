import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();

    const {
      postId,
      action,
    }: {
      postId: string;
      action: 'LIKE' | 'DISLIKE';
    } = body;

    const post = await prisma.post.findUnique({
      where: {
        id: postId,
      },
    });

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    /*
      =========================
      LIKE
      =========================
    */

    if (action === 'LIKE') {
      const existingLike = await prisma.like.findFirst({
        where: {
          postId,
          clerkUserId: userId,
        },
      });

      const existingDislike = await prisma.dislike.findFirst({
        where: {
          postId,
          clerkUserId: userId,
        },
      });

      await prisma.$transaction(async (tx) => {
        /*
          remove dislike first
        */
        if (existingDislike) {
          await tx.dislike.delete({
            where: {
              id: existingDislike.id,
            },
          });

          await tx.post.update({
            where: {
              id: postId,
            },
            data: {
              dislikes: {
                decrement: 1,
              },
            },
          });
        }

        /*
          toggle like
        */
        if (existingLike) {
          await tx.like.delete({
            where: {
              id: existingLike.id,
            },
          });

          await tx.post.update({
            where: {
              id: postId,
            },
            data: {
              likes: {
                decrement: 1,
              },
            },
          });
        } else {
          await tx.like.create({
            data: {
              postId,
              clerkUserId: userId,
              userName: 'User',
            },
          });

          await tx.post.update({
            where: {
              id: postId,
            },
            data: {
              likes: {
                increment: 1,
              },
            },
          });
        }
      });
    }

    /*
      =========================
      DISLIKE
      =========================
    */

    if (action === 'DISLIKE') {
      const existingLike = await prisma.like.findFirst({
        where: {
          postId,
          clerkUserId: userId,
        },
      });

      const existingDislike = await prisma.dislike.findFirst({
        where: {
          postId,
          clerkUserId: userId,
        },
      });

      await prisma.$transaction(async (tx) => {
        /*
          remove like first
        */
        if (existingLike) {
          await tx.like.delete({
            where: {
              id: existingLike.id,
            },
          });

          await tx.post.update({
            where: {
              id: postId,
            },
            data: {
              likes: {
                decrement: 1,
              },
            },
          });
        }

        /*
          toggle dislike
        */
        if (existingDislike) {
          await tx.dislike.delete({
            where: {
              id: existingDislike.id,
            },
          });

          await tx.post.update({
            where: {
              id: postId,
            },
            data: {
              dislikes: {
                decrement: 1,
              },
            },
          });
        } else {
          await tx.dislike.create({
            data: {
              postId,
              clerkUserId: userId,
              userName: 'User',
            },
          });

          await tx.post.update({
            where: {
              id: postId,
            },
            data: {
              dislikes: {
                increment: 1,
              },
            },
          });
        }
      });
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}