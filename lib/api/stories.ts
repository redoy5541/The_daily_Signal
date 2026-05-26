import { apiRequest } from '@/lib/api/client';
import type { StoryUser } from '@/types/social';

export function listStories() {
  return apiRequest<StoryUser[]>('/api/stories', { cache: 'no-store' });
}
