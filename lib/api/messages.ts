import { apiRequest } from '@/lib/api/client';
import type { ChatMessage, Friend } from '@/types/social';

type DbMessage = {
  id: string;
  senderId: string;
  content?: string | null;
  createdAt: string;
  mine?: boolean;
};

export function listFollowing() {
  return apiRequest<Friend[]>('/api/follows', { cache: 'no-store' });
}

export async function listConversation(username: string): Promise<ChatMessage[]> {
  const messages = await apiRequest<DbMessage[]>(
    `/api/messages?username=${encodeURIComponent(username)}`,
    { cache: 'no-store' }
  );

  return messages.map((message) => ({
    id: message.id,
    friendUsername: username,
    text: message.content || '',
    mine: Boolean(message.mine),
    createdAt: message.createdAt,
  }));
}

export function sendMessageToUser(username: string, content: string) {
  return apiRequest<DbMessage>('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, content }),
  });
}
