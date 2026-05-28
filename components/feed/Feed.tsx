'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { RefObject } from 'react';

import { Composer } from '@/components/feed/Composer';
import { FeedList } from '@/components/feed/FeedList';
import { StoryBar } from '@/components/feed/StoryBar';
import { MessagesPanel } from '@/components/messages/MessagesPanel';
import type { NotificationItem } from '@/lib/api/notifications';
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
  postSearchResults: Post[];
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
  activeChat: Friend | null;
  chatMessages: ChatMessage[];
  chatDraft: string;
  notifications: NotificationItem[];
  unreadCount: number;
  notificationsLoading: boolean;
  bookmarkedPosts: Post[];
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
  onOpenStory: (index: number) => void;
  getTimeLeft: (expiresAt: string, archived: boolean) => string;
  loadMoreRef: RefObject<HTMLDivElement | null>;
  onFollowUser: (friend: Friend) => void;
  onActiveChatChange: (friend: Friend) => void;
  onChatDraftChange: (value: string) => void;
  onSendMessage: () => void;
  onMarkNotificationsRead: () => void;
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
  postSearchResults,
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
  activeChat,
  chatMessages,
  chatDraft,
  notifications,
  unreadCount,
  notificationsLoading,
  bookmarkedPosts,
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
  onOpenStory,
  loadMoreRef,
  onFollowUser,
  onActiveChatChange,
  onChatDraftChange,
  onSendMessage,
  onMarkNotificationsRead,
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
  const archivedPosts = bookmarkedPosts;
  const recentPublicPosts = rankedPosts.filter((post) => !post.archived).slice(0, 6);

  return (
    <motion.section
      className="h-full min-h-0 min-w-0 overflow-y-auto overscroll-contain px-3 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-3 [scrollbar-width:none] sm:px-4 lg:px-0 lg:pb-4 lg:pt-0 xl:pr-1"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <div className="w-full">
        {(mobileTab === 'HOME' || mobileTab === 'CREATE') && (
          <>
            <StoryBar
              storyUsers={storyUsers}
              storiesRef={storiesRef}
              onScrollStories={onScrollStories}
              onOpenStory={onOpenStory}
            />
            <div className="mb-4 flex gap-2 overflow-x-auto rounded-full border border-white/10 bg-white/[0.03] p-1 [scrollbar-width:none] md:bg-transparent md:border-0 md:p-0">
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

        {accountSearchActive && (mobileTab === 'HOME' || mobileTab === 'EXPLORE') && (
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

        {mobileTab === 'EXPLORE' && (
          <div className="space-y-5">
            <section className={`${evryTheme.card} rounded-[28px] p-6`}>
              <p className="text-xs font-black uppercase tracking-[0.35em] text-fuchsia-500">
                Explore
              </p>
              <h2 className="mt-2 text-3xl font-black text-[rgb(var(--evry-text))]">
                Discover EVRY
              </h2>
              <p className="mt-2 text-sm font-semibold text-[rgb(var(--evry-muted))]">
                Search real accounts from the top bar, follow creators, and browse recent public pulses.
              </p>
            </section>

            <section className={`${evryTheme.card} rounded-[28px] p-6`}>
              <h3 className="text-xl font-black text-[rgb(var(--evry-text))]">Accounts</h3>
              {userResults.length === 0 ? (
                <p className="mt-3 text-sm text-[rgb(var(--evry-muted))]">
                  No EVRY accounts to suggest yet.
                </p>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {userResults.slice(0, 8).map((friend) => {
                    const isFollowing = friends.some((item) => item.username === friend.username);

                    return (
                      <div key={friend.username} className="flex min-w-0 items-center gap-3 overflow-hidden rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)] p-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                          {friend.avatar}
                        </div>
                        <div className="min-w-0 flex-1 overflow-hidden">
                          <p className="truncate font-black">{friend.name}</p>
                          <p className="truncate text-sm text-[rgb(var(--evry-muted))]">
                            @{friend.username}
                          </p>
                        </div>
                        <button
                          onClick={() => onFollowUser(friend)}
                          disabled={isFollowing}
                          className={`${evryTheme.pill} shrink-0 px-4 py-2 text-xs font-black disabled:opacity-50`}
                        >
                          {isFollowing ? 'Added' : 'Follow'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className={`${evryTheme.card} rounded-[28px] p-6`}>
              <h3 className="text-xl font-black text-[rgb(var(--evry-text))]">Recent public posts</h3>
              {(accountSearchActive ? postSearchResults : recentPublicPosts).length === 0 ? (
                <p className="mt-3 text-sm text-[rgb(var(--evry-muted))]">
                  Public posts will appear here when EVRY has more activity.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {(accountSearchActive ? postSearchResults : recentPublicPosts).map((post) => (
                    <button
                      key={post.id}
                      onClick={() => onMobileTabChange('HOME')}
                      className="block w-full min-w-0 overflow-hidden rounded-[20px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)] p-4 text-left transition hover:border-cyan-300/30"
                    >
                      <p className="truncate text-sm font-black text-[rgb(var(--evry-text))]">
                        {post.authorName}
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm text-[rgb(var(--evry-muted))]">
                        {post.content || `${post.type.toLowerCase()} pulse`}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {mobileTab === 'NOTIFICATIONS' && (
          <section className={`${evryTheme.card} rounded-[28px] p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.35em] text-fuchsia-500">
                  Activity
                </p>
                <h2 className="mt-2 text-3xl font-black text-[rgb(var(--evry-text))]">
                  Notifications
                </h2>
              </div>
              <button
                onClick={onMarkNotificationsRead}
                className={`${evryTheme.pill} px-4 py-2 text-xs font-black`}
              >
                Mark all read
              </button>
            </div>

            <div className="mt-6 space-y-3">
              {notificationsLoading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-20 animate-pulse rounded-[22px] bg-[rgb(var(--evry-surface-strong))]" />
                ))
              ) : notifications.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-[rgb(var(--evry-border))] p-6 text-center">
                  <p className="text-lg font-black text-[rgb(var(--evry-text))]">
                    No notifications yet
                  </p>
                  <p className="mt-2 text-sm text-[rgb(var(--evry-muted))]">
                    Likes, comments, follows, and replies will show up here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`min-w-0 overflow-hidden rounded-[22px] border p-4 ${
                      notification.read
                        ? 'border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)]'
                        : 'border-fuchsia-400/30 bg-fuchsia-500/10'
                    }`}
                  >
                    <p className="truncate text-sm font-black text-[rgb(var(--evry-text))]">
                      {notification.text}
                    </p>
                    <p className="mt-2 truncate text-xs text-[rgb(var(--evry-muted))]">
                      {notification.type}
                    </p>
                  </div>
                ))
              )}
            </div>

            {unreadCount > 0 && (
              <p className="mt-4 text-xs font-black uppercase tracking-[0.28em] text-fuchsia-500">
                {unreadCount} unread
              </p>
            )}
          </section>
        )}

        {mobileTab === 'BOOKMARKS' && (
          <section className={`${evryTheme.card} rounded-[28px] p-6`}>
            <p className="text-xs font-black uppercase tracking-[0.35em] text-fuchsia-500">
              Saved
            </p>
            <h2 className="mt-2 text-3xl font-black text-[rgb(var(--evry-text))]">
              Bookmarks
            </h2>
            {archivedPosts.length === 0 ? (
              <div className="mt-6 rounded-[24px] border border-dashed border-[rgb(var(--evry-border))] p-6 text-center">
                <p className="text-lg font-black text-[rgb(var(--evry-text))]">
                  No saved pulses yet
                </p>
                <p className="mt-2 text-sm text-[rgb(var(--evry-muted))]">
                  Archive a post from the feed to keep it here.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {archivedPosts.map((post) => (
                  <div key={post.id} className="min-w-0 overflow-hidden rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)] p-4">
                    <p className="truncate text-sm font-black text-[rgb(var(--evry-text))]">
                      {post.authorName}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-[rgb(var(--evry-muted))]">
                      {post.content || `${post.type.toLowerCase()} pulse`}
                    </p>
                    <button
                      onClick={() => onArchivePost(post.id)}
                      className={`${evryTheme.pill} mt-4 px-4 py-2 text-xs font-black`}
                    >
                      Remove bookmark
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {mobileTab === 'MORE' && (
          <section className={`${evryTheme.card} rounded-[28px] p-6`}>
            <p className="text-xs font-black uppercase tracking-[0.35em] text-fuchsia-500">
              EVRY
            </p>
            <h2 className="mt-2 text-3xl font-black text-[rgb(var(--evry-text))]">
              More
            </h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {['Settings', 'Privacy', 'Help', 'About EVRY'].map((item) => (
                <button
                  key={item}
                  className={`${evryTheme.pill} rounded-[20px] px-4 py-4 text-left text-sm font-black`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>
        )}

        {mobileTab === 'PROFILE' && (
          <div className="space-y-6">
            <section className={`${evryTheme.card} overflow-hidden rounded-[28px]`}>
              <button
                onClick={onCoverPhotoClick}
                className="relative block h-[260px] w-full overflow-hidden rounded-t-[28px] bg-gradient-to-br from-fuchsia-500 via-blue-500 to-black text-left sm:h-[300px] lg:h-[320px]"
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

              <div className="relative px-5 pb-6 pt-[74px] sm:px-8 sm:pb-8 sm:pt-[90px]">
                <div className="absolute left-1/2 top-0 z-10 flex -translate-x-1/2 -translate-y-1/2">
                  <button
                    type="button"
                    onClick={onProfilePhotoClick}
                    className="h-[112px] w-[112px] overflow-hidden rounded-full border-4 border-[rgb(var(--evry-card))] bg-[rgb(var(--evry-surface))] text-5xl font-black text-[rgb(var(--evry-text))] shadow-[0_0_28px_rgba(34,211,238,0.22)] ring-2 ring-cyan-300/30 transition hover:scale-[1.02] sm:h-[150px] sm:w-[150px] sm:text-6xl"
                    aria-label="Change profile photo"
                  >
                    {profilePreview ? (
                      <Image
                        src={profilePreview}
                        alt="Profile"
                        width={180}
                        height={180}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      'E'
                    )}
                  </button>
                </div>

                <div className="mx-auto max-w-xl min-w-0 overflow-hidden text-center">
                  <h2 className="truncate text-3xl font-black text-[rgb(var(--evry-text))] sm:text-4xl">
                    {displayName}
                  </h2>
                  <p className="mt-2 truncate text-sm font-semibold text-[rgb(var(--evry-muted))]">
                    @{username || 'evry'}
                  </p>
                  <p className="mx-auto mt-3 max-w-md break-words text-sm leading-relaxed text-[rgb(var(--evry-muted))]">
                    Posts expire after 24 hours. Add a bio soon to make this profile feel more like you.
                  </p>
                </div>

                <div className="mx-auto mt-6 grid max-w-2xl gap-3 sm:grid-cols-3">
                  <button
                    onClick={onProfilePhotoClick}
                    className={`${evryTheme.pill} min-w-0 truncate rounded-[22px] px-4 py-3 text-sm font-black`}
                  >
                    Change profile photo
                  </button>
                  <button
                    onClick={onCoverPhotoClick}
                    className={`${evryTheme.pill} min-w-0 truncate rounded-[22px] px-4 py-3 text-sm font-black`}
                  >
                    Change cover
                  </button>
                  <button
                    onClick={() => {
                      onMobileTabChange('CREATE');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`${evryTheme.neonButton} min-w-0 truncate rounded-[18px] px-4 py-3 text-sm font-black`}
                  >
                    Create pulse
                  </button>
                </div>
              </div>
            </section>

            <section className={`${evryTheme.card} rounded-[28px] p-6`}>
              <h3 className="truncate text-2xl font-black text-[rgb(var(--evry-text))]">Friends</h3>
              {friends.length === 0 ? (
                <p className="mt-3 text-sm text-[rgb(var(--evry-muted))]">
                  Add friends to show them on your profile.
                </p>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {friends.map((friend) => (
                    <div key={friend.username} className="flex min-w-0 items-center gap-3 overflow-hidden rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)] p-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                        {friend.avatar}
                      </div>
                      <div className="min-w-0 flex-1 overflow-hidden">
                        <p className="truncate font-black">{friend.name}</p>
                        <p className="truncate text-xs text-[rgb(var(--evry-muted))]">
                          @{friend.username}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className={`${evryTheme.card} rounded-[28px] p-6`}>
              <h3 className="truncate text-2xl font-black text-[rgb(var(--evry-text))]">Your 24 hour posts</h3>
              {profilePosts.length === 0 ? (
                <p className="mt-3 text-sm text-[rgb(var(--evry-muted))]">
                  You have no active profile posts yet.
                </p>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {profilePosts.map((post) => (
                    <article key={post.id} className="min-w-0 overflow-hidden rounded-[20px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)]">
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
                      <div className="min-w-0 overflow-hidden p-4">
                        <p className="line-clamp-4 break-words text-sm font-semibold text-[rgb(var(--evry-text))]">{post.content}</p>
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

        {(mobileTab === 'HOME' || mobileTab === 'CREATE') && (
          <>
            <Composer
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

            <FeedList
              postsLoading={postsLoading}
              postsError={postsError}
              rankedPosts={rankedPosts}
              userId={userId}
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
              isFetchingMore={isFetchingMore}
              hasMorePosts={hasMorePosts}
              loadMoreRef={loadMoreRef}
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
          </>
        )}
      </div>
    </motion.section>
  );
}
