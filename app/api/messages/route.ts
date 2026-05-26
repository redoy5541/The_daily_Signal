import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

import { upsertCurrentUser } from '@/lib/server/profile';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await upsertCurrentUser(userId, user);
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username')?.replace(/^@/, '').toLowerCase();

    if (!username) {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 });
    }

    const friend = await prisma.user.findUnique({
      where: {
        username,
      },
    });

    if (!friend) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const conversation = await prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId: profile.id } } },
          { participants: { some: { userId: friend.id } } },
        ],
      },
    });

    if (!conversation) {
      return NextResponse.json([]);
    }

    const messages = await prisma.message.findMany({
      where: {
        conversationId: conversation.id,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return NextResponse.json(
      messages.map((message) => ({
        id: message.id,
        senderId: message.senderId,
        content: message.content,
        createdAt: message.createdAt,
        mine: message.senderId === profile.id,
        delivered: Boolean(message.deliveredAt),
        read: Boolean(message.readAt || message.read),
      }))
    );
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

    if (!username || username.length > 32 || !content) {
      return NextResponse.json(
        { error: 'Username and message are required' },
        { status: 400 }
      );
    }

    if (content.length > 2000) {
      return NextResponse.json({ error: 'Message is too long' }, { status: 400 });
    }

    const sender = await upsertCurrentUser(userId, user);
    const receiver = await prisma.user.findUnique({
      where: {
        username,
      },
      select: {
        id: true,
      },
    });

    if (!receiver) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    if (receiver.id === sender.id) {
      return NextResponse.json({ error: 'You cannot message yourself' }, { status: 400 });
    }

    const existingConversation = await prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId: sender.id } } },
          { participants: { some: { userId: receiver.id } } },
        ],
      },
    });

    const conversation =
      existingConversation ||
      (await prisma.conversation.create({
        data: {
          participants: {
            create: [{ userId: sender.id }, { userId: receiver.id }],
          },
        },
      }));

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: sender.id,
        content,
        deliveredAt: new Date(),
      },
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error('POST /api/messages failed:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
