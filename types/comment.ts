export type CommentItem = {
  id: string;
  postId: string;
  parentId?: string | null;
  clerkUserId: string;
  userName: string;
  type: string;
  content?: string | null;
  voiceUrl?: string | null;
  createdAt: string;
  replies?: CommentItem[];
};
