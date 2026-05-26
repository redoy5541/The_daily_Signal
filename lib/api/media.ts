export async function uploadMediaAsset(input: {
  file?: File | Blob;
  dataUrl?: string;
  type: 'IMAGE' | 'VIDEO' | 'VOICE';
}) {
  if (input.file) {
    const formData = new FormData();
    formData.append('file', input.file as Blob);
    formData.append('type', input.type);

    const response = await fetch('/api/uploads', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      throw new Error(errorBody?.error || 'Upload failed');
    }

    return response.json() as Promise<{ url: string }>;
  }

  if (input.dataUrl) {
    const response = await fetch('/api/uploads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl: input.dataUrl, type: input.type }),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      throw new Error(errorBody?.error || 'Upload failed');
    }

    return response.json() as Promise<{ url: string }>;
  }

  throw new Error('No file or dataUrl provided for upload');
}
