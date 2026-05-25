import { apiRequest } from '@/lib/api/client';
import type { CommentItem } from '@/types/social';

export type AddCommentInput = {
  postId: string;
  parentId?: string;
  content: string;
  voiceUrl: string | null;
  type: 'TEXT' | 'VOICE';
};

export type EditCommentInput = {
  commentId: string;
  content: string;
  voiceUrl: string | null;
  type: 'TEXT' | 'VOICE';
};

export function addComment(input: AddCommentInput) {
  return apiRequest<CommentItem>('/api/comments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export function editComment(input: EditCommentInput) {
  return apiRequest<CommentItem>('/api/comments', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export function deleteComment(commentId: string) {
  return apiRequest<{ success: true }>('/api/comments', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ commentId }),
  });
}
