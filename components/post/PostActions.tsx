'use client';

import type { Post } from '@/types/social';
import { evryTheme } from '@/lib/theme';

type PostActionsProps = {
  post: Post;
  openCommentsPostId: string | null;
  recordingCommentKey: string | null;
  onReactToPost: (postId: string, action: 'LIKE' | 'DISLIKE') => void;
  onOpenCommentsPostIdChange: (postId: string | null) => void;
  onStartVoiceComment: (key: string) => void;
  onStartEdit: (post: Post) => void;
  onArchivePost: (postId: string) => void;
  onDeleteTargetChange: (post: Post) => void;
  onReshare: (post: Post) => void;
};

export function PostActions({
  post,
  openCommentsPostId,
  recordingCommentKey,
  onReactToPost,
  onOpenCommentsPostIdChange,
  onStartVoiceComment,
  onStartEdit,
  onArchivePost,
  onDeleteTargetChange,
  onReshare,
}: PostActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => onReactToPost(post.id, 'LIKE')}
        className={`${evryTheme.pill} px-3 py-2 text-xs font-black hover:text-rose-300`}
      >
        ♡ {post.likes}
      </button>

      <button
        onClick={() => onReactToPost(post.id, 'DISLIKE')}
        className={`${evryTheme.pill} px-3 py-2 text-xs font-black`}
      >
        ↓ {post.dislikes || 0}
      </button>

      <button
        onClick={() =>
          onOpenCommentsPostIdChange(openCommentsPostId === post.id ? null : post.id)
        }
        className={`${evryTheme.pill} px-3 py-2 text-xs font-black`}
      >
        ◌ {post.comments}
      </button>

      <button
        onClick={() => {
          onOpenCommentsPostIdChange(post.id);
          onStartVoiceComment(post.id);
        }}
        className={`${evryTheme.pill} px-3 py-2 text-xs font-black`}
      >
        ♫ {recordingCommentKey === post.id ? 'Recording' : 'Voice'}
      </button>

      <button
        onClick={() => onStartEdit(post)}
        className={`${evryTheme.pill} px-3 py-2 text-xs font-black`}
      >
        ✎ Edit
      </button>

      <button
        onClick={() => onArchivePost(post.id)}
        className={`${evryTheme.pill} px-3 py-2 text-xs font-black`}
      >
        ▱ {post.archived ? 'Saved' : 'Archive'}
      </button>

      <button
        onClick={() => onDeleteTargetChange(post)}
        className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
      >
        ✕ Delete
      </button>

      <button
        onClick={() => onReshare(post)}
        className={`${evryTheme.pill} px-3 py-2 text-xs font-black`}
      >
        ↗ Reshare
      </button>
    </div>
  );
}
