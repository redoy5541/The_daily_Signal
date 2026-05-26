import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

import { upsertCurrentUser } from '@/lib/server/profile';
import {
  getNotificationsForUser,
  markNotificationsRead,
} from '@/lib/server/notifications';

export async function GET() {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await upsertCurrentUser(userId, user);
    const notifications = await getNotificationsForUser(profile.id);

    return NextResponse.json({
      notifications,
      unreadCount: notifications.filter((notification) => !notification.read).length,
    });
  } catch (error) {
    console.error('GET /api/notifications failed:', error);
    return NextResponse.json(
      { error: 'Failed to load notifications' },
      { status: 500 }
    );
  }
}

export async function PATCH() {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await upsertCurrentUser(userId, user);

    await markNotificationsRead(profile.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PATCH /api/notifications failed:', error);
    return NextResponse.json(
      { error: 'Failed to update notifications' },
      { status: 500 }
    );
  }
}
