'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { RefObject } from 'react';

import { PostComposer } from '@/components/composer/PostComposer';
import { FeedSkeleton } from '@/components/feed/FeedSkeleton';
import { Avatar } from '@/components/layout/Avatar';
import { MessagesPanel } from '@/components/messages/MessagesPanel';
import { PostCard } from '@/components/post/PostCard';
import { StoriesRail } from '@/components/stories/StoriesRail';
import { evryTheme } from '@/lib/theme';
import type {
  ChatMessage,
  CommentItem,
  ComposerMode,
  Friend,
  MediaKind,
  MobileTab,
  Post,
  Visibility,
} from '@/types/social';

type FeedProps = {
  mobileTab: MobileTab;
  accountResults: Friend[];
  accountSearchActive: boolean;
  accountSearchLoading: boolean;
  userId?: string;
  username?: string | null;
  displayName: string;
  profilePreview: string | null;
  coverPreview: string | null;
  storyUsers: import('@/types/social').StoryUser[];
  storiesRef: RefObject<HTMLDivElement | null>;
  friends: Friend[];
  userResults: Friend[];
  friendNameDraft: string;
  friendUsernameDraft: string;
  activeChat: Friend | null;
  chatMessages: ChatMessage[];
  chatDraft: string;
  profilePosts: Post[];
  postsLoading: boolean;
  postsError: boolean;
  rankedPosts: Post[];
  draft: string;
  mode: ComposerMode;
  visibility: Visibility;
  mediaPreview: string | null;
  mediaKind: MediaKind;
  loading: boolean;
  uploadingMedia: boolean;
  isRecordingPost: boolean;
  recordingSeconds: number;
  fileInputRef: RefObject<HTMLInputElement | null>;
  editFileInputRef: RefObject<HTMLInputElement | null>;
  editingPostId: string | null;
  editDraft: string;
  editMediaPreview: string | null;
  editMediaKind: MediaKind;
  isRecordingEdit: boolean;
  openCommentsPostId: string | null;
  commentDrafts: Record<string, string>;
  commentVoiceDrafts: Record<string, string>;
  recordingCommentKey: string | null;
  editingCommentId: string | null;
  editCommentDraft: string;
  editCommentVoiceUrl: string | null;
  feedView: 'EVERYONE' | 'FOLLOWING';
  isFetchingMore: boolean;
  hasMorePosts: boolean;
  onFeedViewChange: (mode: 'EVERYONE' | 'FOLLOWING') => void;
  onMobileTabChange: (tab: MobileTab) => void;
  onProfilePhotoClick: () => void;
  onCoverPhotoClick: () => void;
  onScrollStories: (direction: 'left' | 'right') => void;
  getTimeLeft: (expiresAt: string, archived: boolean) => string;
  loadMoreRef: RefObject<HTMLDivElement | null>;
  onFriendNameDraftChange: (value: string) => void;
  onFriendUsernameDraftChange: (value: string) => void;
  onCreateFriend: () => void;
  onFollowUser: (friend: Friend) => void;
  onActiveChatChange: (friend: Friend) => void;
  onChatDraftChange: (value: string) => void;
  onSendMessage: () => void;
  onDraftChange: (value: string) => void;
  onModeChange: (mode: ComposerMode) => void;
  onVisibilityChange: (visibility: Visibility) => void;
  onFileChange: (file: File | undefined) => void;
  onEditFileChange: (file: File | undefined) => void;
  onOpenCamera: () => void;
  onStartVoice: () => void;
  onStopVoice: () => void;
  onClearComposer: () => void;
  onClearMedia: () => void;
  onPublish: () => void;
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

export function Feed({
  mobileTab,
  accountResults,
  accountSearchActive,
  accountSearchLoading,
  userId,
  username,
  displayName,
  profilePreview,
  coverPreview,
  storyUsers,
  storiesRef,
  friends,
  userResults,
  friendNameDraft,
  friendUsernameDraft,
  activeChat,
  chatMessages,
  chatDraft,
  profilePosts,
  postsLoading,
  postsError,
  rankedPosts,
  draft,
  mode,
  visibility,
  mediaPreview,
  mediaKind,
  uploadingMedia,
  loading,
  isRecordingPost,
  recordingSeconds,
  fileInputRef,
  editFileInputRef,
  editingPostId,
  editDraft,
  editMediaPreview,
  editMediaKind,
  isRecordingEdit,
  openCommentsPostId,
  commentDrafts,
  commentVoiceDrafts,
  recordingCommentKey,
  editingCommentId,
  editCommentDraft,
  editCommentVoiceUrl,
  getTimeLeft,
  feedView,
  isFetchingMore,
  hasMorePosts,
  onFeedViewChange,
  onMobileTabChange,
  onProfilePhotoClick,
  onCoverPhotoClick,
  onScrollStories,
  loadMoreRef,
  onFriendNameDraftChange,
  onFriendUsernameDraftChange,
  onCreateFriend,
  onFollowUser,
  onActiveChatChange,
  onChatDraftChange,
  onSendMessage,
  onDraftChange,
  onModeChange,
  onVisibilityChange,
  onFileChange,
  onEditFileChange,
  onOpenCamera,
  onStartVoice,
  onStopVoice,
  onClearComposer,
  onClearMedia,
  onPublish,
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
}: FeedProps) {
  return (
    <motion.section
      className="h-full min-h-0 min-w-0 overflow-y-auto overscroll-contain px-0 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-1 [scrollbar-width:none] lg:pb-4 xl:pr-1"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <div className="mx-auto w-full max-w-[900px]">
        {(mobileTab === 'HOME' || mobileTab === 'CREATE') && (
          <>
            <StoriesRail
              storyUsers={storyUsers}
              storiesRef={storiesRef}
              onScrollStories={onScrollStories}
            />
            <div className="mb-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {[
                ['For You', 'EVERYONE'],
                ['Following', 'FOLLOWING'],
                ['World', 'EVERYONE'],
                ['Close Friends', 'FOLLOWING'],
              ].map(([label, mode]) => (
                <button
                  key={label}
                  onClick={() => onFeedViewChange(mode as 'EVERYONE' | 'FOLLOWING')}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-black transition ${
                    (label === 'For You' && feedView === 'EVERYONE') ||
                    (label === 'Following' && feedView === 'FOLLOWING')
                      ? 'border-cyan-300/50 bg-cyan-400/15 text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.28)]'
                      : 'border-white/10 bg-[#0a1020]/70 text-white/50 hover:border-fuchsia-400/40 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </>
        )}

        {accountSearchActive && (
          <section className={`${evryTheme.panel} mb-5 rounded-[28px] p-5`}>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.35em] text-fuchsia-500">
                  Accounts
                </p>
                <h3 className="text-xl font-black text-[rgb(var(--evry-text))]">EVRY account search</h3>
              </div>
              {accountSearchLoading && (
                <span className="rounded-full bg-white/5 px-3 py-2 text-xs font-black text-white/70">
                  Searching
                </span>
              )}
            </div>

            {!accountSearchLoading && accountResults.length === 0 ? (
              <p className="rounded-[20px] bg-[rgb(var(--evry-surface)/0.48)] p-4 text-sm font-black text-[rgb(var(--evry-muted))]">
                No EVRY account found.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {accountResults.map((account) => (
                  <Link
                    key={account.username}
                    href={`/u/${account.username}`}
                    className="group flex items-center gap-3 rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.5)] p-3 transition hover:border-cyan-300/30 hover:bg-cyan-400/10"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white shadow-[0_0_22px_rgba(217,70,239,0.25)]">
                      {account.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-black">{account.name}</p>
                      <p className="truncate text-xs text-[rgb(var(--evry-muted))]">
                        @{account.username}
                      </p>
                    </div>
                    <span className={`${evryTheme.pill} px-3 py-2 text-xs font-black`}>
                      Open
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {mobileTab === 'PROFILE' && (
          <div className="space-y-6">
            <section className={`${evryTheme.card} overflow-hidden rounded-[28px]`}>
              <button
                onClick={onCoverPhotoClick}
                className="relative block h-56 w-full overflow-hidden bg-gradient-to-br from-fuchsia-500 via-blue-500 to-black text-left"
              >
                {coverPreview ? (
                  <Image
                    src={coverPreview}
                    alt="Cover"
                    fill
                    unoptimized
                    sizes="(max-width: 1280px) 100vw, 980px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm font-black uppercase tracking-[0.35em] text-white/80">
                    Add cover photo
                  </div>
                )}
              </button>

              <div className="p-6">
                <div className="-mt-16 flex flex-wrap items-end gap-4">
                  <Avatar
                    profilePreview={profilePreview}
                    onClick={onProfilePhotoClick}
                    size="lg"
                  />
                  <div className="pb-2">
                    <h2 className="text-3xl font-black text-[rgb(var(--evry-text))]">{displayName}</h2>
                    <p className="text-sm text-[rgb(var(--evry-muted))]">
                      @{username || 'evry'} · posts expire after 24 hours
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <button
                    onClick={onProfilePhotoClick}
                    className={`${evryTheme.pill} rounded-[22px] px-4 py-3 text-sm font-black`}
                  >
                    Change profile photo
                  </button>
                  <button
                    onClick={onCoverPhotoClick}
                    className={`${evryTheme.pill} rounded-[22px] px-4 py-3 text-sm font-black`}
                  >
                    Change cover
                  </button>
                  <button
                    onClick={() => {
                      onMobileTabChange('CREATE');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`${evryTheme.neonButton} rounded-[18px] px-4 py-3 text-sm font-black`}
                  >
                    Create pulse
                  </button>
                </div>
              </div>
            </section>

            <section className={`${evryTheme.card} rounded-[28px] p-6`}>
              <h3 className="text-2xl font-black text-[rgb(var(--evry-text))]">Friends</h3>
              {friends.length === 0 ? (
                <p className="mt-3 text-sm text-[rgb(var(--evry-muted))]">
                  Add friends to show them on your profile.
                </p>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {friends.map((friend) => (
                    <div key={friend.username} className="flex items-center gap-3 rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)] p-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                        {friend.avatar}
                      </div>
                      <div>
                        <p className="font-black">{friend.name}</p>
                        <p className="text-xs text-white/45">
                          @{friend.username}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className={`${evryTheme.card} rounded-[28px] p-6`}>
              <h3 className="text-2xl font-black text-[rgb(var(--evry-text))]">Your 24 hour posts</h3>
              {profilePosts.length === 0 ? (
                <p className="mt-3 text-sm text-[rgb(var(--evry-muted))]">
                  You have no active profile posts yet.
                </p>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {profilePosts.map((post) => (
                    <article key={post.id} className="overflow-hidden rounded-[20px] bg-[#081025]/90">
                      {post.imageUrl && (
                        post.type === 'VIDEO' || post.imageUrl.startsWith('data:video') ? (
                          <video src={post.imageUrl} controls className="h-48 w-full object-cover" />
                        ) : post.type === 'VOICE' ? (
                          <div className="p-4">
                            <audio src={post.imageUrl} controls className="w-full" />
                          </div>
                        ) : (
                          <div className="relative h-48 w-full">
                            <Image
                              src={post.imageUrl}
                              alt="Profile post"
                              fill
                              unoptimized
                              sizes="(max-width: 640px) 100vw, 50vw"
                              className="object-cover"
                            />
                          </div>
                        )
                      )}
                      <div className="p-4">
                        <p className="whitespace-pre-wrap text-sm font-semibold">{post.content}</p>
                        <p className="mt-3 text-xs font-black text-fuchsia-500">
                          {getTimeLeft(post.expiresAt, post.archived)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {mobileTab === 'MESSAGES' && (
          <MessagesPanel
            variant="full"
            friends={friends}
            activeChat={activeChat}
            chatMessages={chatMessages}
            chatDraft={chatDraft}
            onActiveChatChange={onActiveChatChange}
            onChatDraftChange={onChatDraftChange}
            onSendMessage={onSendMessage}
          />
        )}

        {mobileTab === 'FRIENDS' && (
          <section className={`${evryTheme.card} rounded-[28px] p-6`}>
            <h2 className="text-3xl font-black text-[rgb(var(--evry-text))]">Friends</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <input
                value={friendNameDraft}
                onChange={(e) => onFriendNameDraftChange(e.target.value)}
                placeholder="Friend name"
                className={`${evryTheme.input} rounded-full px-4 py-3 text-sm`}
              />
              <input
                value={friendUsernameDraft}
                onChange={(e) => onFriendUsernameDraftChange(e.target.value)}
                placeholder="@username"
                className={`${evryTheme.input} rounded-full px-4 py-3 text-sm`}
              />
              <button
                onClick={onCreateFriend}
                className={`${evryTheme.neonButton} px-5 py-3 text-sm font-black`}
              >
                Add friend
              </button>
            </div>

            {userResults.length > 0 && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {userResults.map((friend) => {
                  const isFollowing = friends.some((item) => item.username === friend.username);

                  return (
                    <div key={friend.username} className="flex items-center gap-3 rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)] p-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                        {friend.avatar}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-black">{friend.name}</p>
                        <p className="truncate text-sm text-[rgb(var(--evry-muted))]">
                          @{friend.username}
                        </p>
                      </div>
                      <button
                        onClick={() => onFollowUser(friend)}
                        disabled={isFollowing}
                        className={`${evryTheme.pill} px-4 py-2 text-xs font-black disabled:opacity-50`}
                      >
                        {isFollowing ? 'Added' : 'Follow'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {friends.length === 0 ? (
                <p className="text-sm text-[rgb(var(--evry-muted))]">
                  No friends yet.
                </p>
              ) : (
                friends.map((friend) => (
                  <div key={friend.username} className="flex items-center gap-3 rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)] p-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                      {friend.avatar}
                    </div>
                    <div>
                      <p className="font-black">{friend.name}</p>
                      <p className="text-sm text-[rgb(var(--evry-muted))]">@{friend.username}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {(mobileTab === 'HOME' || mobileTab === 'CREATE') && (
          <>
            <PostComposer
              draft={draft}
              mode={mode}
              visibility={visibility}
              mediaPreview={mediaPreview}
              mediaKind={mediaKind}
              profilePreview={profilePreview}
              loading={loading}
              uploadingMedia={uploadingMedia}
              isRecordingPost={isRecordingPost}
              recordingSeconds={recordingSeconds}
              fileInputRef={fileInputRef}
              editFileInputRef={editFileInputRef}
              onDraftChange={onDraftChange}
              onModeChange={onModeChange}
              onVisibilityChange={onVisibilityChange}
              onFileChange={onFileChange}
              onEditFileChange={onEditFileChange}
              onOpenCamera={onOpenCamera}
              onStartVoice={onStartVoice}
              onStopVoice={onStopVoice}
              onClear={onClearComposer}
              onClearMedia={onClearMedia}
              onPublish={onPublish}
              onProfilePhotoClick={onProfilePhotoClick}
            />

            {postsLoading ? (
              <FeedSkeleton />
            ) : postsError ? (
              <div className={`${evryTheme.card} rounded-[28px] p-8 text-center`}>
                <p className="text-lg font-black">Could not load pulses</p>
                <p className="mt-2 text-sm text-[rgb(var(--evry-muted))]">
                  Refresh EVRY or try again in a moment.
                </p>
              </div>
            ) : rankedPosts.length === 0 ? (
              <div className={`${evryTheme.card} rounded-[28px] p-8 text-center`}>
                <p className="text-lg font-black">No pulses found</p>
                <p className="mt-2 text-sm text-[rgb(var(--evry-muted))]">
                  Try a different search or publish the first pulse.
                </p>
              </div>
            ) : (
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
                  <div className={`${evryTheme.panel} mt-6 rounded-[28px] p-5 text-center text-sm font-black text-[rgb(var(--evry-muted))]`}>
                    You’re all caught up.
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </motion.section>
  );
}
