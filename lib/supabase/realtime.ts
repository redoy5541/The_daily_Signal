import type { SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/lib/supabase/database.types';

export function subscribeToFeed(
  supabase: SupabaseClient<Database>,
  onChange: () => void
) {
  return supabase
    .channel('evry-feed')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, onChange)
    .subscribe();
}

export function subscribeToNotifications(
  supabase: SupabaseClient<Database>,
  userId: string,
  onChange: () => void
) {
  return supabase
    .channel(`evry-notifications-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      onChange
    )
    .subscribe();
}

export function subscribeToPresence(
  supabase: SupabaseClient<Database>,
  userId: string,
  metadata: Record<string, string>
) {
  const channel = supabase.channel('evry-presence', {
    config: {
      presence: {
        key: userId,
      },
    },
  });

  channel.subscribe(async (status) => {
    if (status === 'SUBSCRIBED') {
      await channel.track(metadata);
    }
  });

  return channel;
}
