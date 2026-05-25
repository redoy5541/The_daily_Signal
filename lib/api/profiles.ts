import { apiRequest } from '@/lib/api/client';
import type { Post } from '@/types/social';

export type PublicProfile = {
  id?: string;
  username: string;
  displayName: string;
  bio?: string | null;
  profileImageUrl?: string | null;
  coverImageUrl?: string | null;
};

export type ProfileResponse = {
  profile: PublicProfile;
  posts: Post[];
  stats: {
    posts: number;
    followers: number;
    following: number;
  };
  isFollowing: boolean;
};

export function getProfile(username: string) {
  return apiRequest<ProfileResponse>(`/api/profiles/${username}`);
}

export function updateFollow(username: string, action: 'FOLLOW' | 'UNFOLLOW') {
  return apiRequest<{ following: boolean }>('/api/follows', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, action }),
  });
}
