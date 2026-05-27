'use client';

import { useEffect, useRef, useState } from 'react';
import type { NotificationItem } from '@/lib/api/notifications';

type NotificationDropdownProps = {
  notifications: NotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  onMarkAllRead: () => void;
};

function formatRelativeTime(value: string, now: number | null) {
  if (!now) return 'Just now';

  const date = new Date(value);
  const diffSeconds = Math.floor((date.getTime() - now) / 1000);
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  const absSeconds = Math.abs(diffSeconds);
  if (absSeconds < 60) return formatter.format(diffSeconds, 'second');
  const diffMinutes = Math.round(diffSeconds / 60);
  if (Math.abs(diffMinutes) < 60) return formatter.format(diffMinutes, 'minute');
  const diffHours = Math.round(diffSeconds / 3600);
  if (Math.abs(diffHours) < 24) return formatter.format(diffHours, 'hour');
  const diffDays = Math.round(diffSeconds / 86400);
  return formatter.format(diffDays, 'day');
}

export function NotificationDropdown({
  notifications,
  unreadCount,
  isLoading,
  onMarkAllRead,
}: NotificationDropdownProps) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const syncTime = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => {
      window.clearTimeout(syncTime);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="group inline-flex max-w-full items-center gap-3 overflow-hidden rounded-[22px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.82)] px-4 py-3 text-sm font-black uppercase tracking-[0.24em] text-[rgb(var(--evry-text))] transition-all duration-200 hover:border-cyan-300/30"
      >
        <span className="text-lg">🔔</span>
        <span className="truncate">Notifications</span>
        {unreadCount > 0 && (
          <span className="rounded-full bg-fuchsia-500 px-2 py-0.5 text-[11px] font-black text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-[28px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface)/0.94)] p-4 shadow-[var(--evry-glow-soft)] backdrop-blur-2xl">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="min-w-0 flex-1 overflow-hidden">
              <p className="text-sm font-black uppercase tracking-[0.35em] text-white/80">
                Activity
              </p>
              <p className="truncate text-xs text-[rgb(var(--evry-muted))]">
                {unreadCount ? `${unreadCount} unread` : 'All caught up'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onMarkAllRead();
              }}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-black uppercase tracking-[0.35em] text-white/80 transition hover:bg-white/10"
            >
              Mark all read
            </button>
          </div>

          <div className="mt-4 space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-[24px] bg-white/5 p-4"
                >
                  <div className="h-4 w-3/4 rounded-full bg-white/10" />
                  <div className="mt-3 h-3 w-1/2 rounded-full bg-white/10" />
                </div>
              ))
            ) : notifications.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-white/10 bg-white/5 p-6 text-center text-sm text-white/50">
                No notifications yet.
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`overflow-hidden rounded-[20px] border px-4 py-3 transition-all duration-200 ${
                    notification.read
                      ? 'border-white/10 bg-white/5'
                      : 'border-fuchsia-500/20 bg-fuchsia-500/10'
                  }`}
                >
                  <p className="truncate text-sm font-black text-[rgb(var(--evry-text))]">{notification.text}</p>
                  <p className="mt-2 truncate text-xs text-[rgb(var(--evry-muted))]">
                    {formatRelativeTime(notification.createdAt, now)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
