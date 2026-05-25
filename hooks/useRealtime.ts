'use client';

import { useEffect } from 'react';

import { subscribeRealtime, type RealtimeEvent } from '@/lib/realtime/events';

export function useRealtime(onEvent: (event: RealtimeEvent) => void) {
  useEffect(() => {
    return subscribeRealtime(onEvent);
  }, [onEvent]);
}
