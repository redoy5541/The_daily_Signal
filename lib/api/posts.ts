import { apiRequest } from '@/lib/api/client';
import type { ComposerMode, MediaKind, Post, Visibility } from '@/types/social';

export type CreatePostInput = {
  content: string;
  imageUrl: string | null;
  type: ComposerMode | 'IMAGE' | 'VIDEO';
  visibility: Visibility;
};

export type EditPostInput = {
  postId: string;
  content: string;
  imageUrl: string | null;
  type: NonNullable<MediaKind> | 'TEXT';
};

export function listPosts() {
  return apiRequest<Post[]>('/api/posts', { cache: 'no-store' });
}

export function createPost(input: CreatePostInput) {
  return apiRequest<Post>('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export function archivePost(postId: string) {
  return apiRequest<Post>('/api/posts', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ postId }),
  });
}

export function deletePost(postId: string) {
  return apiRequest<{ success: true }>('/api/posts/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ postId }),
  });
}

export function editPost(input: EditPostInput) {
  return apiRequest<Post>('/api/posts/edit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export function reactToPost(postId: string, action: 'LIKE' | 'DISLIKE') {
  return apiRequest<{ success: true }>('/api/posts/like', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ postId, action }),
  });
}
