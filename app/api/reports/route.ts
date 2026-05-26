import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

import { prisma } from '@/lib/prisma';
import { upsertCurrentUser } from '@/lib/server/profile';

const allowedTargetTypes = new Set(['POST', 'COMMENT', 'USER']);

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const targetType = String(body.targetType || '');
    const targetId = String(body.targetId || '');
    const reason = String(body.reason || '').trim();

    if (!allowedTargetTypes.has(targetType) || !targetId || !reason) {
      return NextResponse.json(
        { error: 'Target and reason are required' },
        { status: 400 }
      );
    }

    if (reason.length > 500) {
      return NextResponse.json({ error: 'Report reason is too long' }, { status: 400 });
    }

    const targetExists =
      targetType === 'POST'
        ? await prisma.post.findUnique({ where: { id: targetId }, select: { id: true } })
        : targetType === 'COMMENT'
        ? await prisma.comment.findUnique({ where: { id: targetId }, select: { id: true } })
        : await prisma.user.findUnique({ where: { id: targetId }, select: { id: true } });

    if (!targetExists) {
      return NextResponse.json({ error: 'Target not found' }, { status: 404 });
    }

    const reporter = await upsertCurrentUser(userId, user);
    const report = await prisma.report.create({
      data: {
        reporterId: reporter.id,
        targetType,
        targetId,
        reason,
      },
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error('POST /api/reports failed:', error);
    return NextResponse.json({ error: 'Failed to report content' }, { status: 500 });
  }
}
