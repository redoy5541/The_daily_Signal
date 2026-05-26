'use client';

import type { RefObject } from 'react';

import type { StoryUser } from '@/types/social';
import { evryTheme } from '@/lib/theme';

type StoriesRailProps = {
  storyUsers: StoryUser[];
  storiesRef: RefObject<HTMLDivElement | null>;
  onScrollStories: (direction: 'left' | 'right') => void;
};

export function StoriesRail({
  storyUsers,
  storiesRef,
  onScrollStories,
}: StoriesRailProps) {
  return (
    <div
      className={`${evryTheme.panel} mb-4 rounded-[24px] p-4`}
      onMouseMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const middle = box.left + box.width / 2;
        onScrollStories(e.clientX < middle ? 'left' : 'right');
      }}
    >
      <h3 className="sr-only">Stories</h3>

      <div ref={storiesRef} className="flex gap-4 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none]">
        {storyUsers.length === 0 && (
          <p className="py-5 text-sm font-semibold text-[rgb(var(--evry-muted))]">
            Real stories appear here when EVRY users post.
          </p>
        )}
        {storyUsers.map((story) => (
          <div key={story.id || story.username || story.name} className="min-w-[64px] text-center">
            <div className="evry-story-ring mx-auto rounded-full p-[2px]">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[rgb(var(--evry-surface-strong))] text-xl font-black text-[rgb(var(--evry-text))]">
                {story.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={story.avatarUrl} alt={story.name} className="h-full w-full object-cover" />
                ) : (
                  story.avatar
                )}
              </div>
            </div>
            <p className="mt-2 truncate text-xs text-[rgb(var(--evry-muted))]">{story.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
