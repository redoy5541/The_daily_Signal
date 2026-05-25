'use client';

import type { RefObject } from 'react';

import { ChatPanel } from '@/components/chat/ChatPanel';
import { StoriesSection } from '@/components/stories/StoriesSection';
import type { ChatMessage, Friend, StoryUser, TrendingTerm } from '@/types/social';

type RightRailProps = {
  storyUsers: StoryUser[];
  storiesRef: RefObject<HTMLDivElement | null>;
  trendingTerms: TrendingTerm[];
  friends: Friend[];
  friendNameDraft: string;
  friendUsernameDraft: string;
  activeChat: Friend | null;
  chatMessages: ChatMessage[];
  chatDraft: string;
  onScrollStories: (direction: 'left' | 'right') => void;
  onSearchChange: (query: string) => void;
  onFriendNameDraftChange: (value: string) => void;
  onFriendUsernameDraftChange: (value: string) => void;
  onCreateFriend: () => void;
  onActiveChatChange: (friend: Friend) => void;
  onChatDraftChange: (value: string) => void;
  onSendMessage: () => void;
};

export function RightRail({
  storyUsers,
  storiesRef,
  trendingTerms,
  friends,
  friendNameDraft,
  friendUsernameDraft,
  activeChat,
  chatMessages,
  chatDraft,
  onScrollStories,
  onSearchChange,
  onFriendNameDraftChange,
  onFriendUsernameDraftChange,
  onCreateFriend,
  onActiveChatChange,
  onChatDraftChange,
  onSendMessage,
}: RightRailProps) {
  return (
    <aside className="hidden border-l border-black/10 bg-white/70 px-5 py-8 backdrop-blur-3xl dark:border-white/5 dark:bg-[#070914]/80 xl:block">
      <StoriesSection
        storyUsers={storyUsers}
        storiesRef={storiesRef}
        onScrollStories={onScrollStories}
      />

      <div className="mb-6 rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/85">
        <h3 className="text-2xl font-black">Trending</h3>
        <div className="mt-5 space-y-3">
          {trendingTerms.length === 0 ? (
            <p className="text-sm text-black/50 dark:text-white/50">
              Trends appear as people post and react.
            </p>
          ) : (
            trendingTerms.map((trend) => (
              <button
                key={trend.term}
                onClick={() => onSearchChange(trend.term)}
                className="flex w-full items-center justify-between rounded-[18px] bg-black/[0.03] px-4 py-3 text-left transition hover:bg-black/10 dark:bg-white/[0.04] dark:hover:bg-white/10"
              >
                <span className="text-sm font-black">{trend.term}</span>
                <span className="text-xs text-black/45 dark:text-white/45">
                  {trend.score}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="mb-6 rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/85">
        <h3 className="text-2xl font-black">Add friends</h3>
        <div className="mt-5 space-y-3">
          <input
            value={friendNameDraft}
            onChange={(e) => onFriendNameDraftChange(e.target.value)}
            placeholder="Friend name"
            className="w-full rounded-full border border-black/10 bg-white px-4 py-3 text-sm outline-none dark:border-white/10 dark:bg-[#070914]"
          />
          <input
            value={friendUsernameDraft}
            onChange={(e) => onFriendUsernameDraftChange(e.target.value)}
            placeholder="@username"
            className="w-full rounded-full border border-black/10 bg-white px-4 py-3 text-sm outline-none dark:border-white/10 dark:bg-[#070914]"
          />
          <button
            onClick={onCreateFriend}
            className="w-full rounded-full bg-fuchsia-500 px-4 py-3 text-sm font-black text-white"
          >
            Add friend
          </button>

          {friends.length > 0 && (
            <div className="space-y-2 pt-2">
              {friends.slice(0, 4).map((friend) => (
                <div key={friend.username} className="flex items-center gap-3 rounded-[18px] bg-black/[0.03] p-3 dark:bg-white/[0.04]">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                    {friend.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-black">{friend.name}</p>
                    <p className="text-xs text-black/45 dark:text-white/45">@{friend.username}</p>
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
    </aside>
  );
}
