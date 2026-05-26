'use client';

import { UserButton } from '@clerk/nextjs';

import { Avatar } from '@/components/layout/Avatar';
import { evryTheme } from '@/lib/theme';

type TopHeaderProps = {
  searchQuery: string;
  profilePreview: string | null;
  displayName: string;
  unreadCount: number;
  onSearchQueryChange: (value: string) => void;
  onCreateClick: () => void;
  onProfilePhotoClick: () => void;
};

export function TopHeader({
  searchQuery,
  profilePreview,
  displayName,
  unreadCount,
  onSearchQueryChange,
  onCreateClick,
  onProfilePhotoClick,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-50 flex h-[72px] shrink-0 items-center border-b border-white/10 bg-[#050816]/80 px-6 backdrop-blur-2xl shadow-[0_18px_60px_rgba(0,0,0,0.28)]">
      <div className="flex w-full items-center gap-4">
        <div className="hidden items-center gap-2 md:flex">
          <span className="h-3 w-3 rounded-full bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.45)]" />
          <span className="h-3 w-3 rounded-full bg-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.35)]" />
          <span className="h-3 w-3 rounded-full bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.35)]" />
        </div>

        <button
          onClick={onProfilePhotoClick}
          className="md:hidden"
          aria-label="Open profile photo"
        >
          <Avatar profilePreview={profilePreview} onClick={onProfilePhotoClick} size="sm" />
        </button>

        <div className="hidden min-w-[190px] items-center gap-3 pl-3 md:flex">
          <p className="text-3xl font-black italic tracking-[-0.08em] text-white drop-shadow-[0_0_18px_rgba(34,211,238,0.25)]">
            EVRY
          </p>
          <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.9)]" />
        </div>

        <div className="mx-auto flex w-full max-w-[620px] items-center rounded-full border border-white/10 bg-[#0b1020]/82 px-5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_0_28px_rgba(34,211,238,0.08)]">
          <span className="mr-2 text-cyan-200/70">⌕</span>
          <input
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Search EVRY"
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-white outline-none placeholder:text-white/35"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onCreateClick}
            className={`${evryTheme.pill} flex h-10 w-10 items-center justify-center p-0 text-lg text-cyan-100`}
            aria-label="Create post"
          >
            ✎
          </button>
          <button
            className={`${evryTheme.pill} relative flex h-10 w-10 items-center justify-center p-0 text-lg text-cyan-100`}
            aria-label="Notifications"
          >
            ♢
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-fuchsia-500 px-1.5 py-0.5 text-[10px] font-black text-white shadow-[0_0_14px_rgba(217,70,239,0.7)]">
                {unreadCount}
              </span>
            )}
          </button>
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 md:flex">
            <Avatar profilePreview={profilePreview} onClick={onProfilePhotoClick} size="sm" />
            <span className="max-w-28 truncate text-sm font-black text-white">{displayName}</span>
            <UserButton />
          </div>
        </div>
      </div>
    </header>
  );
}
