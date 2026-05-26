'use client';

import type { ReactNode } from 'react';

import { evryTheme } from '@/lib/theme';

type DesktopShellProps = {
  sidebar: ReactNode;
  feed: ReactNode;
  rightRail: ReactNode;
};

export function DesktopShell({ sidebar, feed, rightRail }: DesktopShellProps) {
  return (
    <section className={`${evryTheme.desktopShell} hidden md:grid`}>
      <div className={evryTheme.dashboard}>
        {sidebar}
        {feed}
        {rightRail}
      </div>
    </section>
  );
}
