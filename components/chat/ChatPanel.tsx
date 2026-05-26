'use client';

import type { ChatMessage, Friend } from '@/types/social';

type ChatPanelProps = {
  variant: 'full' | 'rail';
  friends: Friend[];
  activeChat: Friend | null;
  chatMessages: ChatMessage[];
  chatDraft: string;
  onActiveChatChange: (friend: Friend) => void;
  onChatDraftChange: (value: string) => void;
  onSendMessage: () => void;
};

function formatMessageTime(timestamp: string) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function ChatPanel({
  variant,
  friends,
  activeChat,
  chatMessages,
  chatDraft,
  onActiveChatChange,
  onChatDraftChange,
  onSendMessage,
}: ChatPanelProps) {
  if (variant === 'full') {
    return (
      <section className="rounded-[24px] border border-white/10 bg-[rgba(10,15,35,0.72)] p-6 shadow-2xl  ">
        <h2 className="text-3xl font-black">Messages</h2>
        <div className="mt-6 grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="space-y-3">
            {friends.length === 0 ? (
              <p className="text-sm text-slate-400 ">
                Add friends before messaging.
              </p>
            ) : (
              friends.map((friend) => (
                <button
                  key={friend.username}
                  onClick={() => onActiveChatChange(friend)}
                    className={`flex w-full items-center gap-3 rounded-[18px] p-3 text-left transition ${
                    activeChat?.username === friend.username
                      ? 'bg-fuchsia-500 text-white'
                      : 'bg-white/[0.04]'
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#050816] text-white ">
                    {friend.avatar}
                  </div>
                  <div>
                    <p className="font-black">{friend.name}</p>
                    <p className="text-xs opacity-70">@{friend.username}</p>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="min-h-[420px] rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
            {activeChat ? (
              <>
                <h3 className="font-black">{activeChat.name}</h3>
                <div className="mt-4 h-[290px] space-y-2 overflow-y-auto pr-2">
                  {chatMessages.filter((message) => message.friendUsername === activeChat.username).length === 0 ? (
                    <div className="flex h-full items-center justify-center rounded-[22px] border border-dashed border-white/10 bg-white/5 p-6 text-center text-sm text-slate-400 ">
                      No messages yet. Start the conversation.
                    </div>
                  ) : (
                    chatMessages
                      .filter((message) => message.friendUsername === activeChat.username)
                      .map((message) => (
                        <div
                          key={message.id}
                          className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                          message.mine
                            ? 'ml-auto bg-fuchsia-500 text-white'
                            : 'mr-auto bg-[#081022] '
                        }`}
                      >
                        <div>{message.text}</div>
                        <p className="mt-2 text-[10px] uppercase tracking-[0.25em] text-white/50">
                          {formatMessageTime(message.createdAt)}
                        </p>
                      </div>
                    ))) }
                </div>
                <div className="mt-4 flex gap-2">
                  <input
                    value={chatDraft}
                    onChange={(e) => onChatDraftChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') onSendMessage();
                    }}
                    placeholder="Message your friend..."
                    className="min-w-0 flex-1 rounded-full border border-white/10 bg-[#081022] px-4 py-3 text-sm outline-none  "
                  />
                  <button
                    onClick={onSendMessage}
                    className="rounded-full bg-fuchsia-500 px-5 py-3 text-sm font-black text-white"
                  >
                    Send
                  </button>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-center text-sm text-slate-400 ">
                Select a friend to see all messages.
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="rounded-[24px] border border-white/10 bg-[rgba(10,15,35,0.72)] p-6 shadow-2xl  ">
      <h3 className="text-2xl font-black">Messages</h3>
      <div className="mt-5 flex flex-wrap gap-2">
        {friends.length === 0 && (
          <p className="text-sm text-slate-400 ">
            Add a friend to start messaging.
          </p>
        )}
        {friends.map((friend) => (
          <button
            key={friend.username}
            onClick={() => onActiveChatChange(friend)}
            className={`rounded-full px-4 py-2 text-xs font-black transition ${
              activeChat?.username === friend.username
                ? 'bg-fuchsia-500 text-white'
                : 'bg-white/5 text-slate-400 hover:bg-white/10 '
            }`}
          >
            {friend.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {activeChat && (
        <div className="mt-5 rounded-[20px] border border-white/10 bg-white/[0.04] p-4">
          <p className="font-black">{activeChat.name}</p>
          <div className="mt-4 max-h-[220px] space-y-2 overflow-y-auto pr-1">
            {chatMessages.filter((message) => message.friendUsername === activeChat.username).length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-[20px] border border-dashed border-white/10 bg-white/5 p-6 text-center text-sm text-slate-400 ">
                No messages yet. Send the first note.
              </div>
            ) : (
              chatMessages
                .filter((message) => message.friendUsername === activeChat.username)
                .map((message) => (
                  <div
                    key={message.id}
                    className={`rounded-2xl px-3 py-2 text-sm ${
                      message.mine
                        ? 'ml-auto bg-fuchsia-500 text-white'
                        : 'mr-auto bg-[#081022] '
                    } max-w-[85%]`}
                  >
                    <div>{message.text}</div>
                    <p className="mt-2 text-[10px] uppercase tracking-[0.25em] text-white/50">
                      {formatMessageTime(message.createdAt)}
                    </p>
                  </div>
                ))
            )}
          </div>
          <div className="mt-4 flex gap-2">
            <input
              value={chatDraft}
              onChange={(e) => onChatDraftChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSendMessage();
              }}
              placeholder="Message..."
              className="min-w-0 flex-1 rounded-full border border-white/10 bg-[#081022] px-4 py-3 text-sm outline-none  "
            />
            <button
              onClick={onSendMessage}
              className="rounded-full bg-fuchsia-500 px-4 py-2 text-xs font-black text-white"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
