import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { uploadToCloudinary } from '@/lib/server/cloudinary';

export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!checkRateLimit(`upload:${userId}`, { limit: 30, windowMs: 60_000 })) {
      return NextResponse.json({ error: 'Too many uploads' }, { status: 429 });
    }

    const contentType = request.headers.get('content-type') || '';
    let incomingFile: Blob | string | null = null;
    let type = 'IMAGE';
    const allowedUploadTypes = new Set(['IMAGE', 'VIDEO', 'VOICE']);

    if (contentType.includes('multipart/form-data')) {
      const form = await request.formData();
      const fileValue = form.get('file');
      type = String(form.get('type') || 'IMAGE');

      if (fileValue instanceof Blob) {
        incomingFile = fileValue;
      } else if (typeof fileValue === 'string') {
        incomingFile = fileValue;
      }
    } else {
      const body = await request.json();
      incomingFile = String(body.dataUrl || '');
      type = String(body.type || 'IMAGE');
    }

    if (!incomingFile) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (!allowedUploadTypes.has(type)) {
      return NextResponse.json({ error: 'Invalid upload type' }, { status: 400 });
    }

    if (incomingFile instanceof Blob && incomingFile.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: 'Upload is too large' }, { status: 400 });
    }

    if (typeof incomingFile === 'string' && !incomingFile.startsWith('data:')) {
      return NextResponse.json({ error: 'Invalid upload payload' }, { status: 400 });
    }

    if (typeof incomingFile === 'string' && incomingFile.length > 70 * 1024 * 1024) {
      return NextResponse.json({ error: 'Upload is too large' }, { status: 400 });
    }

    const resourceType =
      type === 'VIDEO' ? 'video' : type === 'VOICE' ? 'raw' : 'image';

    try {
      const secureUrl = await uploadToCloudinary(incomingFile, resourceType, `evry/${userId}`);
      return NextResponse.json({ url: secureUrl });
    } catch (error) {
      console.error('Cloudinary upload failed:', error);
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Cloudinary upload failed' },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error('POST /api/uploads failed:', error);
    return NextResponse.json({ error: 'Failed to upload media' }, { status: 500 });
  }
}
