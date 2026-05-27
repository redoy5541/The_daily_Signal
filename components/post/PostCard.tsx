'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

import { Avatar } from '@/components/layout/Avatar';
import { RecordingStatus } from '@/components/composer/RecordingStatus';
import { CommentSection } from '@/components/comments/CommentSection';
import { PostActions } from '@/components/post/PostActions';
import { evryTheme } from '@/lib/theme';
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
  const mediaBlock = post.imageUrl ? (
    <div className="mb-3 overflow-hidden rounded-[18px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input)/0.52)]">
      <div className="relative">
        {post.type === 'VOICE' ? (
          <div className="bg-white/5 p-8">
            <audio src={post.imageUrl} controls className="w-full" />
          </div>
        ) : post.type === 'VIDEO' || post.imageUrl.startsWith('data:video') ? (
          <video
            src={post.imageUrl}
            controls
            preload="metadata"
            className="h-[230px] w-full object-cover sm:h-[290px] xl:h-[310px]"
          />
        ) : (
          <Image
            src={post.imageUrl}
            alt="EVRY post"
            width={960}
            height={540}
            loading="lazy"
            unoptimized
            className="h-[230px] w-full object-cover sm:h-[290px] xl:h-[310px]"
          />
        )}

        {(post.type === 'VIDEO' || post.type === 'VOICE') && (
          <div className="absolute left-4 top-4 rounded-full border border-fuchsia-300/30 bg-fuchsia-500/25 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-fuchsia-100 shadow-[0_0_20px_rgb(217_70_239/0.28)]">
            Live
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

        <div className="absolute right-4 top-4 rounded-full border border-cyan-300/20 bg-[rgb(var(--evry-surface-strong)/0.84)] px-4 py-2 text-xs font-bold text-cyan-200 shadow-[0_0_18px_rgb(34_211_238/0.18)] backdrop-blur-2xl">
          {getTimeLeft(post.expiresAt, post.archived)}
        </div>
      </div>
    </div>
  ) : (
    <div className="mb-3 overflow-hidden rounded-[18px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input)/0.72)]">
      <div className="relative flex min-h-[210px] items-center justify-center overflow-hidden px-6 py-8 text-center sm:min-h-[250px]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(34,211,238,0.16),transparent_28%),radial-gradient(circle_at_80%_70%,rgba(217,70,239,0.12),transparent_32%),linear-gradient(135deg,rgba(255,255,255,0.04),rgba(255,255,255,0.015))]" />
        <div className="relative max-w-sm">
          <p className="text-xs font-black uppercase tracking-[0.32em] text-cyan-200/55">
            EVRY pulse
          </p>
          <p className="mt-3 line-clamp-5 whitespace-pre-wrap text-lg font-black leading-snug text-white/88">
            {post.content || '24 hour social signal'}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <motion.article
      className="overflow-hidden rounded-[24px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-card)/0.90)] p-4 shadow-[var(--evry-card-shadow)] backdrop-blur-xl transition-all duration-200 hover:border-cyan-400/25 hover:shadow-[var(--evry-glow-soft)]"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div>
        <div className="mb-3 flex items-center gap-3">
          <Avatar
            profilePreview={profilePreview}
            onClick={() => onProfilePhotoClick()}
          />
          <div className="min-w-0 flex-1 overflow-hidden">
            <p className="max-w-[14rem] truncate text-sm font-semibold text-[rgb(var(--evry-text))]">{post.authorName}</p>
            <p className="truncate text-sm text-[rgb(var(--evry-muted))]">
              @{post.authorUsername || 'you'} · {post.visibility || 'EVERYONE'}
            </p>
          </div>
        </div>

        {editingPostId === post.id ? (
          <div className="mb-5 rounded-[22px] border border-fuchsia-500/20 bg-fuchsia-500/5 p-4">
            <textarea
              value={editDraft}
              onChange={(e) => onEditDraftChange(e.target.value)}
              className={`${evryTheme.input} h-24 w-full resize-none rounded-2xl p-4`}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => onEditMediaClick()}
                className={`${evryTheme.pill} px-4 py-2 text-xs font-black`}
              >
                ▧ Change media
              </button>
              {!isRecordingEdit ? (
                <button
                  onClick={onStartVoiceRecordingForEdit}
                  className={`${evryTheme.pill} px-4 py-2 text-xs font-black`}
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
              <div className="mt-3 overflow-hidden rounded-[18px] border border-white/10">
                {editMediaKind === 'VOICE' ? (
                  <div className="bg-white/5 p-4">
                    <audio src={editMediaPreview} controls className="w-full" />
                  </div>
                ) : editMediaKind === 'VIDEO' ? (
                  <video src={editMediaPreview} controls className="max-h-[260px] w-full object-cover" />
                ) : (
                  <Image
                    src={editMediaPreview}
                    alt="Edited media"
                    width={720}
                    height={405}
                    unoptimized
                    className="max-h-[260px] w-full object-cover"
                  />
                )}
              </div>
            )}

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => onSaveEdit(post.id)}
                className={`${evryTheme.neonButton} px-4 py-2 text-xs font-black`}
              >
                Save
              </button>
              <button
                onClick={() => {
                  onCancelEdit();
                  onEditMediaPreviewChange(null);
                  onEditMediaKindChange(null);
                }}
                className={`${evryTheme.pill} px-4 py-2 text-xs font-black`}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          post.content && post.imageUrl && (
            <p className="mb-3 line-clamp-4 whitespace-pre-wrap text-[15px] font-medium leading-relaxed text-white/82">
              {post.content}
            </p>
          )
        )}

        {mediaBlock}

        <PostActions
          post={post}
          openCommentsPostId={openCommentsPostId}
          recordingCommentKey={recordingCommentKey}
          onReactToPost={onReactToPost}
          onOpenCommentsPostIdChange={onOpenCommentsPostIdChange}
          onStartVoiceComment={onStartVoiceComment}
          onStartEdit={onStartEdit}
          onArchivePost={onArchivePost}
          onDeleteTargetChange={onDeleteTargetChange}
          onReshare={onReshare}
        />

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
    </motion.article>
  );
}
