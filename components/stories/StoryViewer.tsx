'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { StoryUser } from '@/types/social';

type StoryViewerProps = {
  stories: StoryUser[];
  activeIndex: number | null;
  onActiveIndexChange: (index: number | null) => void;
};

const STORY_DURATION_MS = 5000;

export function StoryViewer({
  stories,
  activeIndex,
  onActiveIndexChange,
}: StoryViewerProps) {
  const [progress, setProgress] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const activeStory = activeIndex === null ? null : stories[activeIndex] || null;

  const storyMediaKind = useMemo(() => {
    if (!activeStory?.mediaUrl) return 'IMAGE';
    if (activeStory.type === 'VIDEO' || activeStory.mediaUrl.startsWith('data:video')) return 'VIDEO';
    return 'IMAGE';
  }, [activeStory]);

  useEffect(() => {
    if (activeIndex === null || stories.length === 0) return;

    const resetTimer = window.setTimeout(() => setProgress(0), 0);
    const startedAt = performance.now();
    const timer = window.setInterval(() => {
      const nextProgress = Math.min(
        ((performance.now() - startedAt) / STORY_DURATION_MS) * 100,
        100
      );
      setProgress(nextProgress);

      if (nextProgress >= 100) {
        onActiveIndexChange(activeIndex >= stories.length - 1 ? null : activeIndex + 1);
      }
    }, 80);

    return () => {
      window.clearTimeout(resetTimer);
      window.clearInterval(timer);
    };
  }, [activeIndex, onActiveIndexChange, stories.length]);

  if (!activeStory || activeIndex === null) return null;

  function goToPrevious() {
    if (activeIndex === null) return;
    onActiveIndexChange(activeIndex <= 0 ? null : activeIndex - 1);
  }

  function goToNext() {
    if (activeIndex === null) return;
    onActiveIndexChange(activeIndex >= stories.length - 1 ? null : activeIndex + 1);
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-xl"
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const diff = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        touchStartX.current = null;

        if (Math.abs(diff) < 42) return;
        if (diff > 0) goToPrevious();
        else goToNext();
      }}
    >
      <div className="relative h-[min(760px,92vh)] w-full max-w-[430px] overflow-hidden rounded-[28px] border border-white/10 bg-[#050812] shadow-[0_0_55px_rgba(34,211,238,0.18)]">
        <div className="absolute left-0 right-0 top-0 z-20 flex gap-1 p-4">
          {stories.map((story, index) => (
            <div key={story.id || story.username || story.name} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white transition-[width] duration-100"
                style={{
                  width:
                    index < activeIndex
                      ? '100%'
                      : index === activeIndex
                      ? `${progress}%`
                      : '0%',
                }}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onActiveIndexChange(null)}
          className="absolute right-4 top-8 z-30 rounded-full border border-white/10 bg-black/35 px-3 py-2 text-xs font-black text-white backdrop-blur-xl transition hover:bg-white/10"
        >
          Close
        </button>

        <div className="absolute left-4 top-10 z-30 flex min-w-0 max-w-[70%] items-center gap-3 overflow-hidden">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-gradient-to-br from-cyan-400 to-fuchsia-500 p-[2px] font-black text-white">
            {activeStory.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={activeStory.avatarUrl} alt={activeStory.name} className="h-full w-full rounded-full object-cover" />
            ) : (
              activeStory.avatar
            )}
          </div>
          <div className="min-w-0 overflow-hidden">
            <p className="truncate text-sm font-black text-white">{activeStory.name}</p>
            <p className="truncate text-xs text-white/60">@{activeStory.username || 'evry'}</p>
          </div>
        </div>

        {activeStory.mediaUrl ? (
          storyMediaKind === 'VIDEO' ? (
            <video
              src={activeStory.mediaUrl}
              autoPlay
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <Image
              src={activeStory.mediaUrl}
              alt={activeStory.name}
              fill
              unoptimized
              sizes="430px"
              className="object-cover"
            />
          )
        ) : (
          <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_35%_20%,rgba(34,211,238,0.24),transparent_28%),radial-gradient(circle_at_80%_80%,rgba(217,70,239,0.18),transparent_34%),linear-gradient(135deg,#050812,#0b1020)] px-8 text-center">
            <p className="text-3xl font-black text-white">{activeStory.name}</p>
          </div>
        )}

        <button
          type="button"
          onClick={goToPrevious}
          className="absolute left-0 top-24 h-[calc(100%-6rem)] w-1/3"
          aria-label="Previous story"
        />
        <button
          type="button"
          onClick={goToNext}
          className="absolute right-0 top-24 h-[calc(100%-6rem)] w-1/3"
          aria-label="Next story"
        />
      </div>
    </div>
  );
}
