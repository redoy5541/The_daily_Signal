import { apiRequest } from '@/lib/api/client';

export function uploadMediaAsset(input: {
  dataUrl: string;
  type: 'IMAGE' | 'VIDEO' | 'VOICE';
}) {
  return apiRequest<{ url: string }>('/api/uploads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}
