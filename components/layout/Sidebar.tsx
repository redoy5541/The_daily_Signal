'use client';

import { UserButton } from '@clerk/nextjs';

import { Avatar } from '@/components/layout/Avatar';
import type { MobileTab } from '@/types/social';

type SidebarProps = {
  mobileTab: MobileTab;
  profilePreview: string | null;
  displayName: string;
  unreadCount: number;
  onChangeTab: (tab: MobileTab) => void;
  onProfilePhotoClick: () => void;
  onSignOut: () => void;
};

export function Sidebar({
  mobileTab,
  profilePreview,
  displayName,
  unreadCount,
  onChangeTab,
  onProfilePhotoClick,
  onSignOut,
}: SidebarProps) {
  return (
    <aside className="evry-solid-surface hidden h-full min-h-0 rounded-[24px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] p-4 shadow-[var(--evry-glow-soft)] backdrop-blur-xl lg:flex lg:flex-col">
      <nav className="space-y-3">
        {[
          ['⌂', 'Home', '24h feed', 'HOME', ''],
          ['⌕', 'Explore', 'Discover', 'HOME', ''],
          ['♢', 'Notifications', 'Live activity', 'HOME', unreadCount ? String(unreadCount) : ''],
          ['◌', 'Messages', 'Friend chats', 'MESSAGES', ''],
          ['▱', 'Bookmarks', 'Saved pulses', 'HOME', ''],
          ['♙', 'Profile', 'Your space', 'PROFILE', ''],
          ['•••', 'More', 'Settings', 'FRIENDS', ''],
        ].map(([icon, label, sub, tab, badge]) => (
          <button
            key={label}
            onClick={() => {
              const nextTab = tab as MobileTab;
              onChangeTab(nextTab);
              if (nextTab === 'CREATE') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-200 ${
              mobileTab === tab
                ? 'evry-nav-active border-cyan-400/30 bg-cyan-500/10 text-white shadow-[0_0_24px_rgba(0,200,255,0.18)]'
                : 'evry-nav-inactive border-transparent text-[rgb(var(--evry-muted))] hover:bg-[rgb(var(--evry-surface-strong))] hover:text-[rgb(var(--evry-text))]'
            }`}
          >
            <span className="flex h-6 w-6 items-center justify-center text-xl text-cyan-300">{icon}</span>
            <span>
              <span className="block text-sm font-semibold">{label}</span>
              {sub && (
                <span className="evry-muted-text hidden text-xs text-[rgb(var(--evry-muted))] 2xl:block">
                  {sub}
                </span>
              )}
            </span>
            {badge && (
              <span className="ml-auto rounded-full bg-blue-500 px-2 py-0.5 text-xs font-black text-white shadow-[0_0_18px_rgb(59_130_246/0.45)]">
                {badge}
              </span>
            )}
          </button>
        ))}

        <button
          onClick={() => {
            onChangeTab('CREATE');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_0_18px_rgba(0,180,255,0.18)] transition-all duration-200 hover:-translate-y-0.5"
        >
          ✎ Create Post
        </button>

        <button
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-2xl border border-transparent px-4 py-3 text-left text-sm font-semibold text-red-400 transition-all duration-200 hover:border-red-400/30 hover:bg-red-500/10"
        >
          <span className="flex h-6 w-6 items-center justify-center text-xl">↩</span>
          Logout
        </button>
      </nav>

      <div className="mt-auto rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input))] p-3">
        <div className="flex items-center gap-3">
          <Avatar profilePreview={profilePreview} onClick={onProfilePhotoClick} />
          <div>
            <p className="max-w-28 truncate text-sm font-semibold text-[rgb(var(--evry-text))]">{displayName}</p>
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-300/70">
              active now
            </p>
          </div>
          <div className="ml-auto">
            <UserButton />
          </div>
        </div>
        <button
          onClick={onSignOut}
          className="mt-4 w-full rounded-full border border-white/10 bg-white px-4 py-2.5 text-sm font-black text-black transition hover:bg-cyan-50"
        >
          Sign out
        </button>
        <div className="mt-4 flex items-center justify-between rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] px-4 py-2 text-xs font-semibold text-[rgb(var(--evry-muted))]">
          <span>Dark Mode</span>
          <span className="relative inline-block h-5 w-10 rounded-full border border-cyan-400/20 bg-cyan-500/30">
            <span className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-cyan-400" />
          </span>
        </div>
      </div>
    </aside>
  );
}
