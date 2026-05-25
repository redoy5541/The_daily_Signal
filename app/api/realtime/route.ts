import { NextResponse } from 'next/server';

export async function GET() {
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
