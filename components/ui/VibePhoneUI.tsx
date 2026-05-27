'use client';

import type { ReactNode } from 'react';

import type { MobileTab } from '@/types/social';

type VibePhoneUIProps = {
  topbar: ReactNode;
  feed: ReactNode;
  mobileTab: MobileTab;
  onChangeTab: (tab: MobileTab) => void;
};

export function VibePhoneUI({
  topbar,
  feed,
  mobileTab,
  onChangeTab,
}: VibePhoneUIProps) {
  return (
    <section className="grid min-h-screen w-screen grid-rows-[72px_minmax(0,1fr)] overflow-hidden bg-[rgb(var(--evry-bg))] text-[rgb(var(--evry-text))] lg:hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(0,210,255,0.10),transparent_35%),radial-gradient(circle_at_bottom,rgba(255,0,200,0.055),transparent_40%)]" />

      <div className="relative min-w-0">{topbar}</div>

      <div className="evry-app-region relative min-h-0 w-screen overflow-hidden">
        {feed}

        <button
          onClick={() => onChangeTab('CREATE')}
          className="fixed bottom-[calc(5.65rem+env(safe-area-inset-bottom))] right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-blue-300/30 bg-gradient-to-br from-blue-500 to-cyan-500 text-3xl font-light text-white shadow-[0_0_28px_rgba(37,99,235,0.55)]"
          aria-label="Create post"
        >
          +
        </button>

        <nav className="fixed inset-x-3 bottom-3 z-40 rounded-[24px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.86)] px-4 py-3 shadow-[var(--evry-glow-soft)] backdrop-blur-xl">
          <div className="grid grid-cols-5 gap-1">
            {[
              ['HOME', '⌂', 'Home'],
              ['FRIENDS', '⌕', 'Explore'],
              ['CREATE', '+', 'Create'],
              ['MESSAGES', '☵', 'Messages'],
              ['PROFILE', '♙', 'Profile'],
            ].map(([key, icon, label]) => (
              <button
                key={key}
                onClick={() => {
                  onChangeTab(key as MobileTab);
                  if (key === 'CREATE') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className={`flex flex-col items-center gap-1 text-[10px] transition ${
                  mobileTab === key ? 'text-blue-400' : 'text-white/45 hover:text-white'
                }`}
              >
                <span className="text-[19px] leading-none">{icon}</span>
                <span className="font-semibold">{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </section>
  );
}
