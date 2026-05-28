'use client';

import type { RefObject } from 'react';

import type { StoryUser } from '@/types/social';

type StoryBarProps = {
  storyUsers: StoryUser[];
  storiesRef: RefObject<HTMLDivElement | null>;
  onScrollStories: (direction: 'left' | 'right') => void;
  onOpenStory: (index: number) => void;
};

export function StoryBar({
  storyUsers,
  storiesRef,
  onScrollStories,
  onOpenStory,
}: StoryBarProps) {
  return (
    <section
      className="mb-4 overflow-hidden rounded-[24px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] px-4 py-4 shadow-[var(--evry-glow-soft)] backdrop-blur-xl transition-all duration-200"
      onMouseMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        onScrollStories(event.clientX < box.left + box.width / 2 ? 'left' : 'right');
      }}
    >
      <div ref={storiesRef} className="flex gap-4 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none]">
        {storyUsers.length === 0 ? (
          <p className="py-5 text-sm font-semibold text-slate-500">
            Real stories appear here when EVRY users post.
          </p>
        ) : (
          storyUsers.map((story, index) => (
            <button
              type="button"
              key={story.id || story.username || story.name}
              onClick={() => onOpenStory(index)}
              className="flex min-w-[66px] flex-col items-center text-center transition hover:-translate-y-0.5"
            >
              <div
                className={`relative rounded-full p-[2px] ${
                  index === 0
                    ? 'bg-gradient-to-br from-cyan-400 via-fuchsia-500 to-violet-500 shadow-[0_0_20px_rgba(34,211,238,0.30)]'
                    : 'bg-gradient-to-br from-blue-500 via-fuchsia-500 to-amber-400'
                }`}
              >
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#0d1018] p-[2px] text-lg font-black text-white sm:h-16 sm:w-16">
                  {story.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={story.avatarUrl} alt={story.name} className="h-full w-full rounded-full object-cover" />
                  ) : (
                    story.avatar
                  )}
                </div>
                {index === 0 && (
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#05060a] bg-blue-500 text-xs font-black text-white shadow-[0_0_14px_rgba(59,130,246,0.8)]">
                    +
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-[72px] truncate text-[11px] font-semibold text-white/70">
                {index === 0 ? 'Your Story' : story.name}
              </p>
            </button>
          ))
        )}
      </div>
    </section>
  );
}
