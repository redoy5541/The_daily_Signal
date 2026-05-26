import { apiRequest } from '@/lib/api/client';

export function savePost(postId: string) {
  return apiRequest<{ saved: boolean }>('/api/saved-posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ postId }),
  });
}

export function blockUser(username: string) {
  return apiRequest<{ blocked: boolean }>('/api/blocks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });
}

export function reportContent(input: {
  targetType: 'POST' | 'COMMENT' | 'USER';
  targetId: string;
  reason: string;
}) {
  return apiRequest('/api/reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}
