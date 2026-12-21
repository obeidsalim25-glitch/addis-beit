import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/context/AuthContext';
import type { Database } from '@/lib/database.types';
import { createRealtimeChannel, supabase } from '@/lib/supabase';

export type AppNotification =
  Database['public']['Tables']['notifications']['Row'];

interface NotificationLoadState {
  requestKey: string;
  notifications: AppNotification[];
  unreadCount: number;
  error: Error | null;
}

export function useNotifications() {
  const { session, loading: authLoading } = useAuth();
  const userId = session?.user.id;
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [result, setResult] = useState<NotificationLoadState | null>(null);
  const [actionError, setActionError] = useState<Error | null>(null);
  const requestKey = userId ? `${userId}:${refreshVersion}` : '';
  const hasCurrentResult = Boolean(requestKey && result?.requestKey === requestKey);

  const reload = useCallback(() => {
    if (userId) setRefreshVersion((version) => version + 1);
  }, [userId]);

  useEffect(() => {
    if (authLoading || !userId) return;

    let active = true;
    let requestId = 0;
    let channel: ReturnType<typeof createRealtimeChannel> | null = null;
    let retryCount = 0;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let warnedRealtimeIssue = false;
    let refreshedAfterRealtimeIssue = false;

    const loadNotifications = async () => {
      const currentRequestId = ++requestId;
      try {
        const [notificationResult, unreadResult] = await Promise.all([
          supabase
            .from('notifications')
            .select('id, user_id, booking_id, listing_id, type, title, body, is_read, created_at')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(50),
          supabase
            .from('notifications')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('is_read', false),
        ]);

        if (notificationResult.error) throw notificationResult.error;
        if (unreadResult.error) throw unreadResult.error;
        if (!active || currentRequestId !== requestId) return;

        setResult({
          requestKey,
          notifications: notificationResult.data,
          unreadCount: unreadResult.count ?? 0,
          error: null,
        });
      } catch (cause) {
        console.error('Unable to load notifications.', cause);
        if (!active || currentRequestId !== requestId) return;
        setResult({
          requestKey,
          notifications: [],
          unreadCount: 0,
          error:
            cause instanceof Error
              ? cause
              : new Error('Unable to load notifications.'),
        });
      }
    };

    void loadNotifications();

    const subscribe = () => {
      if (!active) return;

      const nextChannel = createRealtimeChannel(`notifications-${userId}`).on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          void loadNotifications();
        },
      );
      channel = nextChannel;
      nextChannel.subscribe((status, cause) => {
        if (
          !active ||
          channel !== nextChannel ||
          (status !== 'TIMED_OUT' &&
            status !== 'CLOSED' &&
            status !== 'CHANNEL_ERROR')
        ) {
          return;
        }

        if (!warnedRealtimeIssue) {
          console.warn(
            'Notification realtime is temporarily unavailable.',
            cause ?? new Error(`Realtime subscription status: ${status}`),
          );
          warnedRealtimeIssue = true;
        }

        if (!refreshedAfterRealtimeIssue) {
          refreshedAfterRealtimeIssue = true;
          void loadNotifications();
        }

        if (retryCount >= 2 || retryTimer) return;
        const delay = retryCount === 0 ? 1500 : 4000;
        retryCount += 1;
        retryTimer = setTimeout(() => {
          retryTimer = null;
          if (!active || channel !== nextChannel) return;

          channel = null;
          void supabase
            .removeChannel(nextChannel)
            .then(() => {
              if (active) subscribe();
            })
            .catch((removeError: unknown) => {
              if (active) {
                console.warn(
                  'Unable to remove the notifications realtime channel.',
                  removeError,
                );
              }
            });
        }, delay);
      });
    };

    subscribe();

    return () => {
      active = false;
      requestId += 1;
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = null;
      const currentChannel = channel;
      channel = null;
      if (currentChannel) {
        void supabase.removeChannel(currentChannel).catch((cause: unknown) => {
          console.warn('Unable to unsubscribe from notifications.', cause);
        });
      }
    };
  }, [authLoading, requestKey, userId]);

  const markAsRead = useCallback(
    async (notificationId: string): Promise<boolean> => {
      if (!userId) return false;
      const notification = result?.notifications.find(
        (item) => item.id === notificationId,
      );
      if (!notification) return false;
      if (notification.is_read) return true;

      setActionError(null);
      try {
        const { data, error } = await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('id', notificationId)
          .eq('user_id', userId)
          .select('id')
          .maybeSingle();

        if (error) throw error;
        if (!data) throw new Error('Notification could not be marked as read.');

        setResult((current) =>
          current?.requestKey === requestKey
            ? {
                ...current,
                notifications: current.notifications.map((item) =>
                  item.id === notificationId ? { ...item, is_read: true } : item,
                ),
                unreadCount: Math.max(0, current.unreadCount - 1),
              }
            : current,
        );
        return true;
      } catch (cause) {
        console.error('Unable to mark notification as read.', cause);
        setActionError(
          cause instanceof Error
            ? cause
            : new Error('Notification could not be marked as read.'),
        );
        return false;
      }
    },
    [requestKey, result, userId],
  );

  const isSignedIn = Boolean(userId);
  const currentResult = hasCurrentResult ? result : null;

  return {
    notifications: currentResult?.notifications ?? [],
    unreadCount: currentResult?.unreadCount ?? 0,
    loading: authLoading || (isSignedIn && !hasCurrentResult),
    error: currentResult?.error ?? null,
    actionError,
    markAsRead,
    reload,
  };
}
