'use client';

import { Avatar } from '@/components/layout/Avatar';
import { RecordingStatus } from '@/components/composer/RecordingStatus';
import { CommentSection } from '@/components/comments/CommentSection';
import type { CommentItem, MediaKind, Post } from '@/types/social';

type PostCardProps = {
  post: Post;
  currentUserId?: string;
  profilePreview: string | null;
  editingPostId: string | null;
  editDraft: string;
  editMediaPreview: string | null;
  editMediaKind: MediaKind;
  isRecordingEdit: boolean;
  recordingSeconds: number;
  openCommentsPostId: string | null;
  commentDrafts: Record<string, string>;
  commentVoiceDrafts: Record<string, string>;
  recordingCommentKey: string | null;
  editingCommentId: string | null;
  editCommentDraft: string;
  editCommentVoiceUrl: string | null;
  getTimeLeft: (expiresAt: string, archived: boolean) => string;
  onProfilePhotoClick: () => void;
  onEditMediaClick: () => void;
  onEditDraftChange: (value: string) => void;
  onEditMediaPreviewChange: (value: string | null) => void;
  onEditMediaKindChange: (value: MediaKind) => void;
  onStartVoiceRecordingForEdit: () => void;
  onStopVoiceRecordingForEdit: () => void;
  onSaveEdit: (postId: string) => void;
  onCancelEdit: () => void;
  onReactToPost: (postId: string, action: 'LIKE' | 'DISLIKE') => void;
  onOpenCommentsPostIdChange: (postId: string | null) => void;
  onStartVoiceComment: (key: string) => void;
  onStartEdit: (post: Post) => void;
  onArchivePost: (postId: string) => void;
  onDeleteTargetChange: (post: Post) => void;
  onReshare: (post: Post) => void;
  onCommentDraftsChange: (updater: (current: Record<string, string>) => Record<string, string>) => void;
  onEditCommentDraftChange: (value: string) => void;
  onAddComment: (postId: string, parentId?: string) => void;
  onStopVoiceComment: () => void;
  onCancelVoiceComment: () => void;
  onRemoveVoiceDraft: (key: string) => void;
  onStartCommentEdit: (comment: CommentItem) => void;
  onSaveCommentEdit: (comment: CommentItem) => void;
  onCancelCommentEdit: (commentId: string) => void;
  onDeleteComment: (commentId: string) => void;
};

export function PostCard({
  post,
  currentUserId,
  profilePreview,
  editingPostId,
  editDraft,
  editMediaPreview,
  editMediaKind,
  isRecordingEdit,
  recordingSeconds,
  openCommentsPostId,
  commentDrafts,
  commentVoiceDrafts,
  recordingCommentKey,
  editingCommentId,
  editCommentDraft,
  editCommentVoiceUrl,
  getTimeLeft,
  onProfilePhotoClick,
  onEditMediaClick,
  onEditDraftChange,
  onEditMediaPreviewChange,
  onEditMediaKindChange,
  onStartVoiceRecordingForEdit,
  onStopVoiceRecordingForEdit,
  onSaveEdit,
  onCancelEdit,
  onReactToPost,
  onOpenCommentsPostIdChange,
  onStartVoiceComment,
  onStartEdit,
  onArchivePost,
  onDeleteTargetChange,
  onReshare,
  onCommentDraftsChange,
  onEditCommentDraftChange,
  onAddComment,
  onStopVoiceComment,
  onCancelVoiceComment,
  onRemoveVoiceDraft,
  onStartCommentEdit,
  onSaveCommentEdit,
  onCancelCommentEdit,
  onDeleteComment,
}: PostCardProps) {
  return (
    <article
            className="overflow-hidden rounded-[24px] border border-black/10 bg-white/80 shadow-2xl backdrop-blur-3xl dark:border-white/8 dark:bg-[#0b1020]/85"
    >
      {post.imageUrl && (
        <div className="relative">
          {post.type === 'VOICE' ? (
            <div className="bg-black/5 p-8 dark:bg-white/5">
              <audio src={post.imageUrl} controls className="w-full" />
            </div>
          ) : post.type === 'VIDEO' || post.imageUrl.startsWith('data:video') ? (
            <video src={post.imageUrl} controls className="h-[360px] w-full object-cover" />
          ) : (
            <img src={post.imageUrl} alt="EVRY post" className="h-[360px] w-full object-cover" />
          )}

          <div className="absolute right-6 top-6 rounded-full bg-white/85 px-5 py-3 text-sm font-bold text-black dark:bg-[#0b1020]/85 dark:text-white">
            {getTimeLeft(post.expiresAt, post.archived)}
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="mb-5 flex items-center gap-4">
          <Avatar
            profilePreview={profilePreview}
            onClick={() => onProfilePhotoClick()}
          />
          <div>
            <p className="font-black">{post.authorName}</p>
            <p className="text-sm text-black/50 dark:text-white/50">
              @{post.authorUsername || 'you'} · {post.visibility || 'EVERYONE'}
            </p>
          </div>
        </div>

        {editingPostId === post.id ? (
          <div className="mb-5 rounded-[22px] border border-fuchsia-500/20 bg-fuchsia-500/5 p-4">
            <textarea
              value={editDraft}
              onChange={(e) => onEditDraftChange(e.target.value)}
              className="h-24 w-full resize-none rounded-2xl border border-black/10 bg-white/70 p-4 outline-none dark:border-white/10 dark:bg-white/5"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => onEditMediaClick()}
                className="rounded-full border border-black/10 px-4 py-2 text-xs font-black dark:border-white/10"
              >
                ▧ Change media
              </button>
              {!isRecordingEdit ? (
                <button
                  onClick={onStartVoiceRecordingForEdit}
                  className="rounded-full border border-black/10 px-4 py-2 text-xs font-black dark:border-white/10"
                >
                  🎙 Replace voice
                </button>
              ) : (
                <button
                  onClick={onStopVoiceRecordingForEdit}
                  className="rounded-full bg-red-500 px-4 py-2 text-xs font-black text-white"
                >
                  ■ Stop voice
                </button>
              )}
              {editMediaPreview && (
                <button
                  onClick={() => {
                    onEditMediaPreviewChange(null);
                    onEditMediaKindChange(null);
                  }}
                  className="rounded-full border border-red-500/30 px-4 py-2 text-xs font-black text-red-500"
                >
                  Remove media
                </button>
              )}
            </div>

            {isRecordingEdit && (
              <RecordingStatus
                label="Recording Replacement Voice..."
                seconds={recordingSeconds}
              />
            )}

            {editMediaPreview && (
              <div className="mt-3 overflow-hidden rounded-[18px] border border-black/10 dark:border-white/10">
                {editMediaKind === 'VOICE' ? (
                  <div className="bg-black/5 p-4 dark:bg-white/5">
                    <audio src={editMediaPreview} controls className="w-full" />
                  </div>
                ) : editMediaKind === 'VIDEO' ? (
                  <video src={editMediaPreview} controls className="max-h-[260px] w-full object-cover" />
                ) : (
                  <img src={editMediaPreview} alt="Edited media" className="max-h-[260px] w-full object-cover" />
                )}
              </div>
            )}

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => onSaveEdit(post.id)}
                className="rounded-full bg-fuchsia-500 px-4 py-2 text-xs font-black text-white"
              >
                Save
              </button>
              <button
                onClick={() => {
                  onCancelEdit();
                  onEditMediaPreviewChange(null);
                  onEditMediaKindChange(null);
                }}
                className="rounded-full border border-black/10 px-4 py-2 text-xs font-black dark:border-white/10"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          post.content && (
            <p className="mb-5 whitespace-pre-wrap text-base font-semibold leading-relaxed">
              {post.content}
            </p>
          )
        )}

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onReactToPost(post.id, 'LIKE')}
            className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
          >
            ❤️ {post.likes}
          </button>

          <button
            onClick={() => onReactToPost(post.id, 'DISLIKE')}
            className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
          >
            👎 {post.dislikes || 0}
          </button>

          <button
            onClick={() =>
              onOpenCommentsPostIdChange(openCommentsPostId === post.id ? null : post.id)
            }
            className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
          >
            💬 {post.comments}
          </button>

          <button
            onClick={() => {
              onOpenCommentsPostIdChange(post.id);
              onStartVoiceComment(post.id);
            }}
            className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
          >
            🎙 {recordingCommentKey === post.id ? 'Recording' : 'Voice'}
          </button>

          <button
            onClick={() => onStartEdit(post)}
            className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
          >
            ✎ Edit
          </button>

          <button
            onClick={() => onArchivePost(post.id)}
            className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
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
            className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
          >
            ↗ Reshare
          </button>
        </div>

        <CommentSection
          post={post}
          currentUserId={currentUserId}
          openCommentsPostId={openCommentsPostId}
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
      </div>
    </article>
  );
}
