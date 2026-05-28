'use client';

import { Avatar } from '@/components/layout/Avatar';
import type { ThemeMode } from '@/types/social';

type TopHeaderProps = {
  searchQuery: string;
  profilePreview: string | null;
  displayName: string;
  unreadCount: number;
  themeMode: ThemeMode;
  onSearchQueryChange: (value: string) => void;
  onCreateClick: () => void;
  onNotificationsClick: () => void;
  onProfilePhotoClick: () => void;
  onThemeModeChange: (mode: ThemeMode) => void;
};

export function TopHeader({
  searchQuery,
  profilePreview,
  displayName,
  unreadCount,
  themeMode,
  onSearchQueryChange,
  onCreateClick,
  onNotificationsClick,
  onProfilePhotoClick,
  onThemeModeChange,
}: TopHeaderProps) {
  return (
    <header className="evry-solid-surface sticky top-0 z-50 flex h-[72px] shrink-0 items-center border-b border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] px-4 text-[rgb(var(--evry-text))] shadow-[var(--evry-glow-soft)] backdrop-blur-xl lg:px-5">
      <div className="flex w-full items-center gap-3">
        <div className="lg:hidden">
          <Avatar profilePreview={profilePreview} onClick={onProfilePhotoClick} size="sm" />
        </div>

        <div className="hidden min-w-[220px] items-center gap-2 lg:flex">
          <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-cyan-400 via-violet-500 to-fuchsia-500 shadow-[0_0_20px_rgba(0,200,255,0.25)]" />
          <p className="text-xl font-black tracking-tight text-[rgb(var(--evry-text))]">
            EVRY
          </p>
        </div>

        <div className="evry-search mx-auto flex w-full max-w-[500px] items-center rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input))] px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] lg:max-w-[560px]">
          <span className="mr-2 text-cyan-200/70">⌕</span>
          <input
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Search EVRY"
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[rgb(var(--evry-text))] outline-none placeholder:text-slate-400 dark:placeholder:text-[rgb(var(--evry-muted))]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={themeMode}
            onChange={(event) => onThemeModeChange(event.target.value as ThemeMode)}
            aria-label="Theme"
            className="evry-search h-9 rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input))] px-2 text-[11px] font-black text-[rgb(var(--evry-text))] outline-none lg:hidden"
          >
            <option value="system">System</option>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
          <div className="evry-search hidden rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input))] p-1 lg:flex">
            {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onThemeModeChange(mode)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-black capitalize transition-all duration-200 ${
                  themeMode === mode
                    ? 'bg-cyan-400 text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                    : 'text-[rgb(var(--evry-muted))] hover:text-[rgb(var(--evry-text))]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <button
            onClick={onCreateClick}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] p-0 text-sm text-[rgb(var(--evry-muted))] transition-all duration-200 hover:bg-cyan-400/10 hover:text-[rgb(var(--evry-text))]"
            aria-label="Create post"
          >
            ✎
          </button>
          <button
            onClick={onNotificationsClick}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] p-0 text-sm text-[rgb(var(--evry-muted))] transition-all duration-200 hover:bg-cyan-400/10 hover:text-[rgb(var(--evry-text))]"
            aria-label="Notifications"
          >
            ♢
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-fuchsia-500 px-1.5 py-0.5 text-[10px] font-black text-white shadow-[0_0_14px_rgba(217,70,239,0.7)]">
                {unreadCount}
              </span>
            )}
          </button>
          <div
            role="button"
            onClick={onProfilePhotoClick}
            className="hidden min-w-0 cursor-pointer items-center gap-2 rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] py-1 pl-1 pr-3 lg:flex"
          >
            <Avatar profilePreview={profilePreview} onClick={onProfilePhotoClick} size="sm" />
            <span className="max-w-28 truncate text-sm font-black text-[rgb(var(--evry-text))]">{displayName}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
