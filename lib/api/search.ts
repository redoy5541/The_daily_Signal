import { apiRequest } from '@/lib/api/client';
import type { Friend, Post } from '@/types/social';

export type TagResult = {
  id: string;
  name: string;
  postCount: number;
};

export function searchUsers(query: string) {
  return apiRequest<Friend[]>(
    `/api/search/users?q=${encodeURIComponent(query)}`,
    { cache: 'no-store' }
  );
}

export function searchPosts(query: string) {
  return apiRequest<Post[]>(
    `/api/search/posts?q=${encodeURIComponent(query)}`,
    { cache: 'no-store' }
  );
}

export function searchTags(query: string) {
  return apiRequest<TagResult[]>(
    `/api/search/tags?q=${encodeURIComponent(query)}`,
    { cache: 'no-store' }
  );
}
