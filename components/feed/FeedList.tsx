'use client';

import type { RefObject } from 'react';

import { FeedSkeleton } from '@/components/feed/FeedSkeleton';
import { PostCard } from '@/components/feed/PostCard';
import { evryTheme } from '@/lib/theme';
import type { CommentItem, MediaKind, Post } from '@/types/social';

type FeedListProps = {
  postsLoading: boolean;
  postsError: boolean;
  rankedPosts: Post[];
  userId?: string;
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
  isFetchingMore: boolean;
  hasMorePosts: boolean;
  loadMoreRef: RefObject<HTMLDivElement | null>;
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

export function FeedList({
  postsLoading,
  postsError,
  rankedPosts,
  userId,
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
  isFetchingMore,
  hasMorePosts,
  loadMoreRef,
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
}: FeedListProps) {
  if (postsLoading) return <FeedSkeleton />;

  if (postsError) {
    return (
      <div className={`${evryTheme.card} rounded-[28px] p-8 text-center`}>
        <p className="text-lg font-black">Could not load pulses</p>
        <p className="mt-2 text-sm text-slate-400">
          Refresh EVRY or try again in a moment.
        </p>
      </div>
    );
  }

  if (rankedPosts.length === 0) {
    return (
      <div className={`${evryTheme.card} overflow-hidden rounded-[28px] p-7 text-center`}>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[24px] border border-cyan-300/20 bg-cyan-400/10 text-3xl shadow-[0_0_24px_rgba(34,211,238,0.16)]">
          ✦
        </div>
        <p className="mt-5 text-2xl font-black text-[rgb(var(--evry-text))]">
          Build your EVRY feed
        </p>
        <p className="mx-auto mt-2 max-w-sm text-sm font-semibold leading-relaxed text-[rgb(var(--evry-muted))]">
          Start your first post, follow creators, or upload a photo to bring your social graph to life.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {['Start your first post', 'Follow creators', 'Upload a photo'].map((item) => (
            <div
              key={item}
              className="rounded-[18px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.52)] px-4 py-3 text-xs font-black text-[rgb(var(--evry-text))]"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {rankedPosts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUserId={userId}
          profilePreview={profilePreview}
          editingPostId={editingPostId}
          editDraft={editDraft}
          editMediaPreview={editMediaPreview}
          editMediaKind={editMediaKind}
          isRecordingEdit={isRecordingEdit}
          recordingSeconds={recordingSeconds}
          openCommentsPostId={openCommentsPostId}
          commentDrafts={commentDrafts}
          commentVoiceDrafts={commentVoiceDrafts}
          recordingCommentKey={recordingCommentKey}
          editingCommentId={editingCommentId}
          editCommentDraft={editCommentDraft}
          editCommentVoiceUrl={editCommentVoiceUrl}
          getTimeLeft={getTimeLeft}
          onProfilePhotoClick={onProfilePhotoClick}
          onEditMediaClick={onEditMediaClick}
          onEditDraftChange={onEditDraftChange}
          onEditMediaPreviewChange={onEditMediaPreviewChange}
          onEditMediaKindChange={onEditMediaKindChange}
          onStartVoiceRecordingForEdit={onStartVoiceRecordingForEdit}
          onStopVoiceRecordingForEdit={onStopVoiceRecordingForEdit}
          onSaveEdit={onSaveEdit}
          onCancelEdit={onCancelEdit}
          onReactToPost={onReactToPost}
          onOpenCommentsPostIdChange={onOpenCommentsPostIdChange}
          onStartVoiceComment={onStartVoiceComment}
          onStartEdit={onStartEdit}
          onArchivePost={onArchivePost}
          onDeleteTargetChange={onDeleteTargetChange}
          onReshare={onReshare}
          onCommentDraftsChange={onCommentDraftsChange}
          onEditCommentDraftChange={onEditCommentDraftChange}
          onAddComment={onAddComment}
          onStopVoiceComment={onStopVoiceComment}
          onCancelVoiceComment={onCancelVoiceComment}
          onRemoveVoiceDraft={onRemoveVoiceDraft}
          onStartCommentEdit={onStartCommentEdit}
          onSaveCommentEdit={onSaveCommentEdit}
          onCancelCommentEdit={onCancelCommentEdit}
          onDeleteComment={onDeleteComment}
        />
      ))}

      <div ref={loadMoreRef} />

      {isFetchingMore && (
        <div className="mt-6">
          <FeedSkeleton />
        </div>
      )}

      {!hasMorePosts && !postsLoading && (
        <div className="mt-6 grid gap-4 pb-6 md:grid-cols-2">
          <div className={`${evryTheme.panel} rounded-[24px] p-5`}>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-cyan-200/70">
              Explore EVRY
            </p>
            <p className="mt-2 text-sm font-semibold text-white/75">
              Follow real accounts to keep this feed moving.
            </p>
          </div>
          <div className={`${evryTheme.panel} rounded-[24px] p-5`}>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-fuchsia-200/70">
              All caught up
            </p>
            <p className="mt-2 text-sm font-semibold text-white/75">
              New posts and media will appear here live.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
