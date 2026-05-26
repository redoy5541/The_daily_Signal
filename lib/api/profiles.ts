import { apiRequest } from '@/lib/api/client';
import type { Post } from '@/types/social';

export type PublicProfile = {
  id?: string;
  username: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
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
  isOwner: boolean;
};

export function getProfile(username: string) {
  return apiRequest<ProfileResponse>(`/api/profiles/${username}`);
}

export function getCurrentProfile() {
  return apiRequest<PublicProfile>('/api/me/profile', { cache: 'no-store' });
}

export function updateFollow(username: string, action: 'FOLLOW' | 'UNFOLLOW') {
  return apiRequest<{ following: boolean }>('/api/follows', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, action }),
  });
}

export function updateCurrentProfile(input: {
  avatarUrl?: string | null;
  coverUrl?: string | null;
  bio?: string | null;
}) {
  return apiRequest<PublicProfile>('/api/me/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}
