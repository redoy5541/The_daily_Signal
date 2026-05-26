import type { CommentItem } from '@/types/comment';

export type Reaction = {
  clerkUserId: string;
};

export type Post = {
  id: string;
  clerkUserId?: string;
  content: string;
  imageUrl?: string | null;
  type: string;
  visibility?: string;
  createdAt: string;
  expiresAt: string;
  authorName: string;
  authorUsername?: string | null;
  likes: number;
  dislikes: number;
  comments: number;
  voiceComments: number;
  shares?: number;
  watchTime?: number;
  archived: boolean;
  reactions?: Reaction[];
  dislikesData?: Reaction[];
  commentsData?: CommentItem[];
};

export type ComposerMode = 'TEXT' | 'MEDIA' | 'VOICE' | 'MOOD';

export type Visibility = 'EVERYONE' | 'FRIENDS' | 'ONLY_ME';

export type MediaKind = 'IMAGE' | 'VIDEO' | 'VOICE' | null;

export type TrendingTerm = {
  term: string;
  score: number;
};
