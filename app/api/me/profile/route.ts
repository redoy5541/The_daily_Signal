import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { upsertCurrentUser } from '@/lib/server/profile';

export async function GET() {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await upsertCurrentUser(userId, user);

    return NextResponse.json({
      id: profile.id,
      username: profile.username,
      displayName: profile.displayName,
      bio: profile.bio,
      avatarUrl: profile.avatarUrl,
      coverUrl: profile.coverUrl,
    });
  } catch (error) {
    console.error('GET /api/me/profile failed:', error);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!checkRateLimit(`profile:${userId}`, { limit: 20, windowMs: 60_000 })) {
      return NextResponse.json({ error: 'Too many profile updates' }, { status: 429 });
    }

    const profile = await upsertCurrentUser(user.id, user);
    const body = await request.json();
    const avatarUrl = body.avatarUrl === undefined ? undefined : body.avatarUrl;
    const coverUrl = body.coverUrl === undefined ? undefined : body.coverUrl;
    const bio = body.bio === undefined ? undefined : body.bio;

    if (
      (typeof avatarUrl === 'string' && (avatarUrl.startsWith('data:') || avatarUrl.startsWith('blob:') || avatarUrl.length > 2048))
      || (typeof coverUrl === 'string' && (coverUrl.startsWith('data:') || coverUrl.startsWith('blob:') || coverUrl.length > 2048))
    ) {
      return NextResponse.json(
        { error: 'Profile images must be secure hosted URLs' },
        { status: 400 }
      );
    }

    const updatedProfile = await prisma.user.update({
      where: {
        id: profile.id,
      },
      data: {
        ...(typeof avatarUrl === 'string' || avatarUrl === null ? { avatarUrl } : {}),
        ...(typeof coverUrl === 'string' || coverUrl === null ? { coverUrl } : {}),
        ...(typeof bio === 'string' || bio === null ? { bio: bio ? bio.slice(0, 240) : null } : {}),
      },
    });

    return NextResponse.json({
      id: updatedProfile.id,
      username: updatedProfile.username,
      displayName: updatedProfile.displayName,
      bio: updatedProfile.bio,
      avatarUrl: updatedProfile.avatarUrl,
      coverUrl: updatedProfile.coverUrl,
    });
  } catch (error) {
    console.error('PATCH /api/me/profile failed:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
