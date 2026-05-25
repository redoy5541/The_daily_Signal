'use client';

import type { RefObject } from 'react';

import type { StoryUser } from '@/types/social';

type StoriesSectionProps = {
  storyUsers: StoryUser[];
  storiesRef: RefObject<HTMLDivElement | null>;
  onScrollStories: (direction: 'left' | 'right') => void;
};

export function StoriesSection({
  storyUsers,
  storiesRef,
  onScrollStories,
}: StoriesSectionProps) {
  return (
    <div
      className="mb-6 rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/85"
      onMouseMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const middle = box.left + box.width / 2;
        onScrollStories(e.clientX < middle ? 'left' : 'right');
      }}
    >
      <h3 className="text-2xl font-black">Stories</h3>

      <div ref={storiesRef} className="mt-5 flex gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none]">
        {storyUsers.map((story) => (
          <div key={story.name} className="min-w-[64px] text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-fuchsia-500 bg-white text-xl font-black shadow-lg dark:bg-[#101322]">
              {story.avatar}
            </div>
            <p className="mt-2 truncate text-xs">{story.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
