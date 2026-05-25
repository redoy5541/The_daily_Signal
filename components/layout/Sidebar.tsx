'use client';

import { UserButton } from '@clerk/nextjs';

import { Avatar } from '@/components/layout/Avatar';
import type { MobileTab } from '@/types/social';

type SidebarProps = {
  mobileTab: MobileTab;
  profilePreview: string | null;
  displayName: string;
  onChangeTab: (tab: MobileTab) => void;
  onProfilePhotoClick: () => void;
  onSignOut: () => void;
};

export function Sidebar({
  mobileTab,
  profilePreview,
  displayName,
  onChangeTab,
  onProfilePhotoClick,
  onSignOut,
}: SidebarProps) {
  return (
    <aside className="hidden border-r border-black/10 bg-white/70 px-5 py-8 backdrop-blur-3xl dark:border-white/5 dark:bg-[#070914]/80 xl:flex xl:flex-col">
      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-[0.35em]">EVRY</h1>
        <p className="mt-2 text-xs uppercase tracking-[0.5em] text-black/40 dark:text-white/40">
          Social Future
        </p>
      </div>

      <nav className="space-y-3">
        {[
          ['🏠', 'Home', '24h feed', 'HOME'],
          ['◉', 'Pulse', 'Create posts', 'CREATE'],
          ['☵', 'Messages', 'Friend chats', 'MESSAGES'],
          ['◎', 'Friends', 'Your network', 'FRIENDS'],
          ['♙', 'Profile', 'Your space', 'PROFILE'],
        ].map(([icon, label, sub, tab]) => (
          <button
            key={label}
            onClick={() => {
              const nextTab = tab as MobileTab;
              onChangeTab(nextTab);
              if (nextTab === 'CREATE') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className={`group flex w-full items-center gap-4 rounded-[18px] px-4 py-3 text-left transition ${
              mobileTab === tab
                ? 'bg-gradient-to-r from-fuchsia-600/80 to-blue-600/50 text-white shadow-[0_0_35px_rgba(217,70,239,0.35)]'
                : 'bg-black/[0.03] hover:bg-black/10 dark:bg-transparent dark:hover:bg-white/8'
            }`}
          >
            <span className="text-2xl">{icon}</span>
            <span>
              <span className="block font-black">{label}</span>
              {sub && (
                <span className="block text-xs text-black/45 dark:text-white/45">
                  {sub}
                </span>
              )}
            </span>
          </button>
        ))}

        <button
          onClick={onSignOut}
          className="flex w-full items-center gap-4 rounded-[18px] px-4 py-3 text-left font-black text-red-500 transition hover:bg-red-500 hover:text-white"
        >
          <span className="text-2xl">↩</span>
          Logout
        </button>
      </nav>

      <div className="mt-auto border-t border-black/10 pt-5 dark:border-white/10">
        <div className="flex items-center gap-3">
          <Avatar profilePreview={profilePreview} onClick={onProfilePhotoClick} />
          <div>
            <p className="font-black">{displayName}</p>
            <p className="text-sm text-black/45 dark:text-white/45">
              profile photo lasts 24h
            </p>
          </div>
          <div className="ml-auto">
            <UserButton />
          </div>
        </div>
      </div>
    </aside>
  );
}
