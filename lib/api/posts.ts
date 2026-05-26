import { apiRequest } from '@/lib/api/client';
import type { ComposerMode, MediaKind, Post, Visibility } from '@/types/social';

export type PostCursorPage = {
  posts: Post[];
  nextCursor: string | null;
};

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

export function listPosts(params?: {
  cursor?: string | null;
  feed?: 'EVERYONE' | 'FOLLOWING';
  search?: string;
  limit?: number;
}) {
  const url = new URL('/api/posts', window.location.origin);
  const { cursor, feed = 'EVERYONE', search = '', limit = 10 } = params || {};

  url.searchParams.set('feed', feed);
  url.searchParams.set('limit', String(limit));
  if (cursor) url.searchParams.set('cursor', cursor);
  if (search.trim()) url.searchParams.set('search', search.trim());

  return apiRequest<PostCursorPage>(url.toString(), { cache: 'no-store' });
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
