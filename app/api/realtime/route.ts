import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({
    transport: 'socket.io-ready',
    status: 'planned',
    events: [
      'POST_CREATED',
      'POST_REACTION',
      'COMMENT_CREATED',
      'MESSAGE_CREATED',
      'FOLLOW_CREATED',
    ],
  });
}
