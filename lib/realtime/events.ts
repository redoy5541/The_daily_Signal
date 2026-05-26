export type RealtimeEvent =
  | { type: 'POST_CREATED'; postId: string }
  | { type: 'POST_REACTION'; postId: string }
  | { type: 'COMMENT_CREATED'; postId: string; commentId: string }
  | { type: 'MESSAGE_CREATED'; messageId: string; conversationId: string }
  | { type: 'FOLLOW_CREATED'; profileId: string; followerId: string };

type Listener = (event: RealtimeEvent) => void;

const listeners = new Set<Listener>();

export function subscribeRealtime(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function publishRealtime(event: RealtimeEvent) {
  listeners.forEach((listener) => listener(event));
}
