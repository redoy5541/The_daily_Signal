import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

function dataUrlToBlob(dataUrl: string) {
  const [metadata, payload] = dataUrl.split(',');
  const mimeType = metadata.match(/data:(.*?);base64/)?.[1] || 'application/octet-stream';
  const bytes = Buffer.from(payload || '', 'base64');

  return new Blob([bytes], { type: mimeType });
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      return NextResponse.json(
        { error: 'Cloudinary environment variables are missing' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const dataUrl = String(body.dataUrl || '');
    const type = String(body.type || 'IMAGE');

    if (!dataUrl.startsWith('data:')) {
      return NextResponse.json({ error: 'A data URL is required' }, { status: 400 });
    }

    const resourceType = type === 'VIDEO' ? 'video' : type === 'VOICE' ? 'raw' : 'image';
    const formData = new FormData();
    formData.append('file', dataUrlToBlob(dataUrl));
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', `evry/${userId}`);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Cloudinary upload failed' },
        { status: 502 }
      );
    }

    const upload = await response.json();

    return NextResponse.json({ url: upload.secure_url });
  } catch (error) {
    console.error('POST /api/uploads failed:', error);
    return NextResponse.json({ error: 'Failed to upload media' }, { status: 500 });
  }
}
