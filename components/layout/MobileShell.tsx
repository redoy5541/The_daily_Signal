'use client';

import type { ReactNode } from 'react';

import { evryTheme } from '@/lib/theme';

type MobileShellProps = {
  feed: ReactNode;
};

export function MobileShell({ feed }: MobileShellProps) {
  return (
    <section className={`${evryTheme.mobileShell} md:hidden`}>
      {feed}
    </section>
  );
}
