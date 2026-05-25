import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const posts = await prisma.post.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();

  const content = String(body.content || '').trim();
  const type = String(body.type || 'TEXT');
  const imageUrl = body.imageUrl ? String(body.imageUrl) : null;

  if (!content && !imageUrl) {
    return NextResponse.json(
      { error: 'Post content or image is required' },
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
      expiresAt,
    },
  });

  return NextResponse.json(post, { status: 201 });
}