import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

import { upsertCurrentUserProfile } from '@/lib/server/profile';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await upsertCurrentUserProfile(userId, user);
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username')?.replace(/^@/, '').toLowerCase();

    if (!username) {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 });
    }

    const friend = await prisma.userProfile.findUnique({
      where: {
        username,
      },
    });

    if (!friend) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: profile.id, receiverId: friend.id },
          { senderId: friend.id, receiverId: profile.id },
        ],
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error('GET /api/messages failed:', error);
    return NextResponse.json({ error: 'Failed to load messages' }, { status: 500 });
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
    const username = String(body.username || '').replace(/^@/, '').toLowerCase();
    const content = String(body.content || '').trim();

    if (!username || !content) {
      return NextResponse.json(
        { error: 'Username and message are required' },
        { status: 400 }
      );
    }

    const sender = await upsertCurrentUserProfile(userId, user);
    const receiver = await prisma.userProfile.findUnique({
      where: {
        username,
      },
    });

    if (!receiver) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const message = await prisma.message.create({
      data: {
        senderId: sender.id,
        receiverId: receiver.id,
        content,
      },
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error('POST /api/messages failed:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
