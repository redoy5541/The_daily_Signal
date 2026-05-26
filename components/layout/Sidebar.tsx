'use client';

import { UserButton } from '@clerk/nextjs';

import { Avatar } from '@/components/layout/Avatar';
import { evryTheme } from '@/lib/theme';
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
    <aside className={`${evryTheme.panelStrong} hidden h-full min-h-0 rounded-[28px] px-4 py-5 md:flex md:flex-col`}>
      <div className="mb-5">
        <h1 className="text-2xl font-black tracking-[0.28em] text-[rgb(var(--evry-text))]">EVRY</h1>
        <p className="mt-1 text-[10px] uppercase tracking-[0.4em] text-cyan-300/70">
          Vibe Network
        </p>
      </div>

      <nav className="space-y-2">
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
            className={`${evryTheme.navItem} ${
              mobileTab === tab
                ? evryTheme.activeNav
                : evryTheme.inactiveNav
            }`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[14px] border border-cyan-300/15 bg-cyan-400/10 text-xl text-cyan-200 shadow-[0_0_22px_rgb(34_211_238/0.12)]">{icon}</span>
            <span>
              <span className="block font-black">{label}</span>
              {sub && (
                <span className="block text-xs text-[rgb(var(--evry-muted))]">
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
          className={`${evryTheme.neonButton} mt-4 flex w-full items-center justify-center gap-3 px-4 py-3 text-sm font-black`}
        >
          ✎ Create Post
        </button>

        <button
          onClick={onSignOut}
          className="flex w-full items-center gap-4 rounded-[22px] border border-transparent px-4 py-3 text-left font-black text-red-400 transition hover:border-red-400/30 hover:bg-red-500/10"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-[16px] bg-red-500/10 text-2xl">↩</span>
          Logout
        </button>
      </nav>

      <div className="mt-auto rounded-[28px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.44)] p-5 shadow-[0_0_32px_rgb(217_70_239/0.08)]">
        <div className="flex items-center gap-3">
          <Avatar profilePreview={profilePreview} onClick={onProfilePhotoClick} />
          <div>
            <p className="font-black text-[rgb(var(--evry-text))]">{displayName}</p>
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
          className={`${evryTheme.neonButton} mt-4 w-full px-4 py-3 text-sm font-black`}
        >
          Sign out
        </button>
        <div className="mt-4 flex items-center justify-between rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input)/0.58)] px-4 py-2 text-xs font-black uppercase tracking-[0.28em] text-[rgb(var(--evry-muted))]">
          <span>System Theme</span>
          <span className="h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_16px_rgb(34_211_238/0.8)]" />
        </div>
      </div>
    </aside>
  );
}
