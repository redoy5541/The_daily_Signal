import type { ChatMessage, Friend } from '@/types/social';

const messagesKey = 'evry_chat_messages';
const friendsKey = 'evry_friends';

export function saveFriends(friends: Friend[]) {
  localStorage.setItem(friendsKey, JSON.stringify(friends));
}

export function saveMessages(messages: ChatMessage[]) {
  localStorage.setItem(messagesKey, JSON.stringify(messages));
}
