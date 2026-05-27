'use client';

import { ChatPanel } from '@/components/chat/ChatPanel';
import { NotificationDropdown } from '@/components/notifications/NotificationDropdown';
import { evryTheme } from '@/lib/theme';
import type { ChatMessage, Friend, TrendingTerm } from '@/types/social';
import type { NotificationItem } from '@/lib/api/notifications';

type RightRailProps = {
  trendingTerms: TrendingTerm[];
  friends: Friend[];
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
  onActiveChatChange: (friend: Friend) => void;
  onChatDraftChange: (value: string) => void;
  onSendMessage: () => void;
};

export function RightRail({
  trendingTerms,
  friends,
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
  onActiveChatChange,
  onChatDraftChange,
  onSendMessage,
}: RightRailProps) {
  return (
    <aside className="hidden h-full min-h-0 overflow-y-auto pr-1 text-[rgb(var(--evry-text))] [scrollbar-width:none] min-[1400px]:block">
      <div className="mb-4">
        <NotificationDropdown
          notifications={notifications}
          unreadCount={unreadCount}
          isLoading={notificationsLoading}
          onMarkAllRead={onMarkNotificationsRead}
        />
      </div>

      <div className="evry-solid-surface mb-4 min-w-0 overflow-hidden rounded-[24px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] p-4 shadow-[var(--evry-glow-soft)] backdrop-blur-xl transition-all duration-200">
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
                className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[14px] border border-transparent px-3 py-2 text-left text-[rgb(var(--evry-text))] transition-all duration-200 hover:bg-[rgb(var(--evry-surface-strong))]"
              >
                <span className="text-xs text-[rgb(var(--evry-muted))]">{index + 1}</span>
                <span className="min-w-0 overflow-hidden">
                  <span className="block truncate text-sm font-black">{trend.term}</span>
                  <span className="block text-xs text-[rgb(var(--evry-muted))]">{trend.score} pulses</span>
                </span>
                <span className="flex h-8 w-16 items-end gap-0.5">
                  {[35, 50, 42, 66, 58, 82].map((height, point) => (
                    <span
                      key={point}
                      className="w-1 rounded-full bg-gradient-to-t from-blue-500 via-cyan-300 to-fuchsia-400 shadow-[0_0_10px_rgba(34,211,238,0.35)]"
                      style={{ height: `${Math.max(8, height - index * 5)}%` }}
                    />
                  ))}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="evry-solid-surface mb-4 min-w-0 overflow-hidden rounded-[24px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] p-4 shadow-[var(--evry-glow-soft)] backdrop-blur-xl transition-all duration-200">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 overflow-hidden">
            <h3 className="text-sm font-black uppercase tracking-[0.18em] text-[rgb(var(--evry-text))]">Suggested for you</h3>
            <p className="truncate text-xs text-[rgb(var(--evry-muted))]">Real EVRY accounts</p>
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

      <div className="evry-solid-surface mt-4 min-w-0 overflow-hidden rounded-[24px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] p-4 shadow-[var(--evry-glow-soft)] backdrop-blur-xl transition-all duration-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-[rgb(var(--evry-text))]">EVRY status</h3>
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
            <p className="mt-4 font-black text-[rgb(var(--evry-text))]">Global EVRY</p>
            <p className="text-xs text-[rgb(var(--evry-muted))]">Real network only</p>
          </div>
        </div>
      </div>

      <div className="evry-solid-surface mt-4 min-w-0 overflow-hidden rounded-[24px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] p-4 shadow-[var(--evry-glow-soft)] backdrop-blur-xl transition-all duration-200">
        <h3 className="truncate text-xl font-black uppercase tracking-[0.12em] text-[rgb(var(--evry-text))]">Active now</h3>
        <div className="mt-5 min-w-0 overflow-hidden rounded-[18px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input))] p-3">
          <p className="truncate text-sm font-semibold text-[rgb(var(--evry-text))]">
            {friends.length} friend{friends.length === 1 ? '' : 's'} connected
          </p>
          <p className="mt-1 truncate text-xs text-[rgb(var(--evry-muted))]">
            Open Messages to see conversations.
          </p>
        </div>
      </div>
    </aside>
  );
}
