'use client';

import { CommentItem } from '@/components/comments/CommentItem';
import { RecordingStatus } from '@/components/composer/RecordingStatus';
import type { CommentItem as CommentItemType, Post } from '@/types/social';

type CommentSectionProps = {
  post: Post;
  currentUserId?: string;
  openCommentsPostId: string | null;
  commentDrafts: Record<string, string>;
  commentVoiceDrafts: Record<string, string>;
  recordingCommentKey: string | null;
  editingCommentId: string | null;
  editCommentDraft: string;
  editCommentVoiceUrl: string | null;
  recordingSeconds: number;
  onCommentDraftsChange: (updater: (current: Record<string, string>) => Record<string, string>) => void;
  onEditCommentDraftChange: (value: string) => void;
  onAddComment: (postId: string, parentId?: string) => void;
  onStartVoiceComment: (key: string) => void;
  onStopVoiceComment: () => void;
  onCancelVoiceComment: () => void;
  onRemoveVoiceDraft: (key: string) => void;
  onStartCommentEdit: (comment: CommentItemType) => void;
  onSaveCommentEdit: (comment: CommentItemType) => void;
  onCancelCommentEdit: (commentId: string) => void;
  onDeleteComment: (commentId: string) => void;
};

export function CommentSection({
  post,
  currentUserId,
  openCommentsPostId,
  commentDrafts,
  commentVoiceDrafts,
  recordingCommentKey,
  editingCommentId,
  editCommentDraft,
  editCommentVoiceUrl,
  recordingSeconds,
  onCommentDraftsChange,
  onEditCommentDraftChange,
  onAddComment,
  onStartVoiceComment,
  onStopVoiceComment,
  onCancelVoiceComment,
  onRemoveVoiceDraft,
  onStartCommentEdit,
  onSaveCommentEdit,
  onCancelCommentEdit,
  onDeleteComment,
}: CommentSectionProps) {
  if (openCommentsPostId !== post.id) return null;

  return (
    <div className="mt-5 rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
      <div className="flex gap-3">
        <input
          value={commentDrafts[post.id] || ''}
          onChange={(e) =>
            onCommentDraftsChange((current) => ({
              ...current,
              [post.id]: e.target.value,
            }))
          }
          placeholder="Write a comment..."
          className="min-w-0 flex-1 rounded-full border border-white/10 bg-[#081022] px-4 py-3 text-sm outline-none  "
        />
        {recordingCommentKey === post.id ? (
          <div className="flex items-center gap-2">
            <button
              onClick={onStopVoiceComment}
              className="rounded-full bg-red-500 px-4 py-2 text-xs font-black text-white"
            >
              Stop
            </button>

            <button
              onClick={onCancelVoiceComment}
              className="rounded-full border border-red-500/30 px-4 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => onStartVoiceComment(post.id)}
            className="rounded-full border border-white/10 px-4 py-2 text-xs font-black "
          >
            🎙
          </button>
        )}
        <button
          onClick={() => onAddComment(post.id)}
          className="rounded-full bg-fuchsia-500 px-4 py-2 text-xs font-black text-white"
        >
          Post
        </button>
      </div>

      {recordingCommentKey === post.id && (
        <RecordingStatus
          label="Recording Comment..."
          seconds={recordingSeconds}
        />
      )}

      {commentVoiceDrafts[post.id] && (
        <div className="mt-3 rounded-[18px] border border-white/10 bg-white/5 p-3">
          <audio
            src={commentVoiceDrafts[post.id]}
            controls
            className="w-full"
          />

          <div className="mt-3 flex justify-end">
            <button
              onClick={() => onRemoveVoiceDraft(post.id)}
              className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
            >
              Delete Voice
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {(post.commentsData || [])
          .filter((comment) => !comment.parentId)
          .map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={post.id}
              currentUserId={currentUserId}
              commentDrafts={commentDrafts}
              commentVoiceDrafts={commentVoiceDrafts}
              recordingCommentKey={recordingCommentKey}
              editingCommentId={editingCommentId}
              editCommentDraft={editCommentDraft}
              editCommentVoiceUrl={editCommentVoiceUrl}
              recordingSeconds={recordingSeconds}
              onCommentDraftsChange={onCommentDraftsChange}
              onEditCommentDraftChange={onEditCommentDraftChange}
              onAddComment={onAddComment}
              onStartVoiceComment={onStartVoiceComment}
              onStopVoiceComment={onStopVoiceComment}
              onCancelVoiceComment={onCancelVoiceComment}
              onRemoveVoiceDraft={onRemoveVoiceDraft}
              onStartCommentEdit={onStartCommentEdit}
              onSaveCommentEdit={onSaveCommentEdit}
              onCancelCommentEdit={onCancelCommentEdit}
              onDeleteComment={onDeleteComment}
            />
          ))}
      </div>
    </div>
  );
}
