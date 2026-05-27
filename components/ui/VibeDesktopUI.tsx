'use client';

import type { ReactNode } from 'react';

type VibeDesktopUIProps = {
  topbar: ReactNode;
  sidebar: ReactNode;
  feed: ReactNode;
  rightRail: ReactNode;
};

export function VibeDesktopUI({
  topbar,
  sidebar,
  feed,
  rightRail,
}: VibeDesktopUIProps) {
  return (
    <section className="hidden h-screen min-h-screen w-screen overflow-hidden bg-[rgb(var(--evry-bg))] text-[rgb(var(--evry-text))] lg:grid lg:grid-rows-[72px_minmax(0,1fr)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(90,80,255,0.10),transparent_28%),radial-gradient(circle_at_top_right,rgba(0,210,255,0.08),transparent_26%),radial-gradient(circle_at_bottom,rgba(255,0,200,0.035),transparent_34%)]" />

      <div className="relative min-w-0">{topbar}</div>

      <div className="evry-app-region relative grid min-h-0 w-screen grid-cols-[250px_minmax(600px,1fr)] gap-4 overflow-hidden px-4 py-4 min-[1400px]:grid-cols-[260px_minmax(620px,1fr)_340px] xl:px-6">
        {sidebar}
        {feed}
        {rightRail}
      </div>
    </section>
  );
}
