'use client';

import Link from 'next/link';

import { ChatPanel } from '@/components/chat/ChatPanel';
import { NotificationDropdown } from '@/components/notifications/NotificationDropdown';
import { evryTheme } from '@/lib/theme';
import type { ChatMessage, Friend, TrendingTerm } from '@/types/social';
import type { NotificationItem } from '@/lib/api/notifications';

type RightRailProps = {
  trendingTerms: TrendingTerm[];
  friends: Friend[];
  userResults: Friend[];
  friendNameDraft: string;
  friendUsernameDraft: string;
  activeChat: Friend | null;
  chatMessages: ChatMessage[];
  chatDraft: string;
  notifications: NotificationItem[];
  unreadCount: number;
  notificationsLoading: boolean;
  onMarkNotificationsRead: () => void;
  onSearchChange: (query: string) => void;
  onFriendNameDraftChange: (value: string) => void;
  onFriendUsernameDraftChange: (value: string) => void;
  onCreateFriend: () => void;
  onFollowUser: (friend: Friend) => void;
  onActiveChatChange: (friend: Friend) => void;
  onChatDraftChange: (value: string) => void;
  onSendMessage: () => void;
};

export function RightRail({
  trendingTerms,
  friends,
  userResults = [],
  friendNameDraft,
  friendUsernameDraft,
  activeChat,
  chatMessages,
  chatDraft,
  notifications,
  unreadCount,
  notificationsLoading,
  onMarkNotificationsRead,
  onSearchChange,
  onFriendNameDraftChange,
  onFriendUsernameDraftChange,
  onCreateFriend,
  onFollowUser,
  onActiveChatChange,
  onChatDraftChange,
  onSendMessage,
}: RightRailProps) {
  return (
    <aside className="hidden h-full min-h-0 overflow-y-auto pr-1 text-white [scrollbar-width:none] xl:block">
      <div className="mb-6">
        <NotificationDropdown
          notifications={notifications}
          unreadCount={unreadCount}
          isLoading={notificationsLoading}
          onMarkAllRead={onMarkNotificationsRead}
        />
      </div>

      <div className={`${evryTheme.panel} mb-4 rounded-[24px] p-5`}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-black uppercase tracking-[0.18em] text-[rgb(var(--evry-text))]">Trending now</h3>
          <span className="text-xs uppercase tracking-[0.35em] text-cyan-300/70">Live</span>
        </div>
        <div className="mt-5 space-y-3">
          {trendingTerms.length === 0 ? (
            <p className="text-sm text-[rgb(var(--evry-muted))]">
              Trends appear as people post and react.
            </p>
          ) : (
            trendingTerms.map((trend, index) => (
              <button
                key={trend.term}
                onClick={() => onSearchChange(trend.term)}
                className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[18px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.42)] px-3 py-2.5 text-left text-[rgb(var(--evry-text))] transition hover:border-cyan-300/30 hover:bg-cyan-400/10"
              >
                <span className="text-xs text-[rgb(var(--evry-muted))]">{index + 1}</span>
                <span>
                  <span className="block text-sm font-black">{trend.term}</span>
                  <span className="block text-xs text-[rgb(var(--evry-muted))]">{trend.score} pulses</span>
                </span>
                <span className="flex h-8 w-16 items-end gap-0.5">
                  {[35, 50, 42, 66, 58, 82].map((height, point) => (
                    <span
                      key={point}
                      className="w-1 rounded-full bg-gradient-to-t from-blue-500 to-cyan-300"
                      style={{ height: `${Math.max(8, height - index * 5)}%` }}
                    />
                  ))}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className={`${evryTheme.panel} mb-4 rounded-[24px] p-5`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.18em] text-[rgb(var(--evry-text))]">Suggested for you</h3>
            <p className="text-xs text-[rgb(var(--evry-muted))]">Real EVRY accounts</p>
          </div>
          <button
            onClick={onCreateFriend}
            className={`${evryTheme.pill} px-3 py-2 text-xs font-black uppercase tracking-[0.35em]`}
          >
            Add
          </button>
        </div>
        <div className="mt-5 space-y-3">
          <input
            value={friendNameDraft}
            onChange={(e) => onFriendNameDraftChange(e.target.value)}
            placeholder="Search display name"
            className={`${evryTheme.input} w-full rounded-full px-4 py-3 text-sm`}
          />
          <input
            value={friendUsernameDraft}
            onChange={(e) => onFriendUsernameDraftChange(e.target.value)}
            placeholder="@username to follow"
            className={`${evryTheme.input} w-full rounded-full px-4 py-3 text-sm`}
          />
          <button
            onClick={onCreateFriend}
            className={`${evryTheme.neonButton} w-full px-4 py-3 text-sm font-black`}
          >
            Add friend
          </button>

          {userResults.length > 0 && (
            <div className="space-y-2 pt-2">
              {userResults.map((friend) => {
                const isFollowing = friends.some((item) => item.username === friend.username);

                return (
                  <div key={friend.username} className="flex items-center gap-3 rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)] p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                      {friend.avatar}
                    </div>
                    <Link href={`/u/${friend.username}`} className="min-w-0 flex-1">
                      <p className="truncate text-sm font-black text-[rgb(var(--evry-text))]">{friend.name}</p>
                      <p className="truncate text-xs text-[rgb(var(--evry-muted))]">
                        @{friend.username}
                      </p>
                    </Link>
                    <button
                      onClick={() => onFollowUser(friend)}
                      disabled={isFollowing}
                      className={`${evryTheme.pill} px-3 py-2 text-xs font-black disabled:opacity-50`}
                    >
                      {isFollowing ? 'Added' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {userResults.length === 0 && friends.length === 0 && (
            <p className="pt-2 text-sm text-[rgb(var(--evry-muted))]">
              Search real EVRY users to follow. No suggested users yet.
            </p>
          )}

          {friends.length > 0 && (
            <div className="space-y-2 pt-2">
              {friends.slice(0, 4).map((friend) => (
                <div key={friend.username} className="flex items-center gap-3 rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.48)] p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                    {friend.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-black text-[rgb(var(--evry-text))]">{friend.name}</p>
                    <p className="text-xs text-[rgb(var(--evry-muted))]">@{friend.username}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ChatPanel
        variant="rail"
        friends={friends}
        activeChat={activeChat}
        chatMessages={chatMessages}
        chatDraft={chatDraft}
        onActiveChatChange={onActiveChatChange}
        onChatDraftChange={onChatDraftChange}
        onSendMessage={onSendMessage}
      />

      <div className={`${evryTheme.panel} mt-4 rounded-[24px] p-5`}>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black uppercase tracking-[0.12em] text-[rgb(var(--evry-text))]">Vibe status</h3>
          <span className="text-[rgb(var(--evry-muted))]">•••</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-[22px] border border-emerald-300/20 bg-emerald-400/10 p-4 shadow-[0_0_24px_rgb(52_211_153/0.1)]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-200 shadow-[0_0_18px_rgb(52_211_153/0.28)]">◉</div>
            <p className="mt-4 font-black text-[rgb(var(--evry-text))]">Online</p>
            <p className="text-xs text-[rgb(var(--evry-muted))]">Good connection</p>
          </div>
          <div className="overflow-hidden rounded-[22px] border border-fuchsia-300/20 bg-fuchsia-400/10 p-4 shadow-[0_0_24px_rgb(217_70_239/0.1)]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-400/15 text-cyan-200 shadow-[0_0_18px_rgb(34_211_238/0.28)]">✦</div>
            <p className="mt-4 font-black text-[rgb(var(--evry-text))]">Global Vibe</p>
            <p className="text-xs text-[rgb(var(--evry-muted))]">Real network only</p>
          </div>
        </div>
      </div>

      <div className={`${evryTheme.panel} mt-4 rounded-[24px] p-5`}>
        <h3 className="text-xl font-black uppercase tracking-[0.12em] text-[rgb(var(--evry-text))]">Active now</h3>
        <div className="mt-5 space-y-3">
          {friends.length === 0 ? (
            <p className="text-sm text-[rgb(var(--evry-muted))]">Follow friends to see activity here.</p>
          ) : (
            friends.slice(0, 3).map((friend) => (
              <button
                key={friend.username}
                onClick={() => onActiveChatChange(friend)}
                className="flex w-full items-center gap-3 rounded-[20px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.45)] p-3 text-left transition hover:border-cyan-300/30 hover:bg-cyan-400/10"
              >
                <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-fuchsia-500 font-black text-white">
                  {friend.avatar}
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border border-[rgb(var(--evry-bg))] bg-emerald-400" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-black text-[rgb(var(--evry-text))]">{friend.name}</span>
                  <span className="block truncate text-xs text-[rgb(var(--evry-muted))]">@{friend.username}</span>
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
