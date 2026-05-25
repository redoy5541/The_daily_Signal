import type { ChatMessage, Friend } from '@/types/social';

export function getSavedProfilePhoto() {
  if (typeof window === 'undefined') return null;

  const savedProfile = localStorage.getItem('evry_profile_photo');
  const savedProfileExpires = localStorage.getItem('evry_profile_photo_expires');

  if (savedProfile && savedProfileExpires && Date.now() < Number(savedProfileExpires)) {
    return savedProfile;
  }

  localStorage.removeItem('evry_profile_photo');
  localStorage.removeItem('evry_profile_photo_expires');
  return null;
}

export function getSavedCoverPhoto() {
  if (typeof window === 'undefined') return null;

  return localStorage.getItem('evry_cover_photo');
}

export function getSavedFriends(): Friend[] {
  if (typeof window === 'undefined') return [];

  const savedFriends = localStorage.getItem('evry_friends');
  return savedFriends ? JSON.parse(savedFriends) : [];
}

export function getSavedMessages(): ChatMessage[] {
  if (typeof window === 'undefined') return [];

  const savedMessages = localStorage.getItem('evry_chat_messages');
  return savedMessages ? JSON.parse(savedMessages) : [];
}
