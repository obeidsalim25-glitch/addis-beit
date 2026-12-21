import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export interface NotificationCategories {
  booking_requests_enabled: boolean;
  booking_updates_enabled: boolean;
}

const DEFAULT_CATEGORIES: NotificationCategories = {
  booking_requests_enabled: true,
  booking_updates_enabled: true,
};

export function useNotificationPreferences() {
  const { session, loading: authLoading } = useAuth();
  const userId = session?.user.id;
  const [loadedState, setLoadedState] = useState<{
    requestKey: string;
    preferences: NotificationCategories;
    error: unknown | null;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<{
    userId: string;
    error: unknown;
  } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = userId ? `${userId}:${reloadKey}` : '';

  useEffect(() => {
    let active = true;
    if (authLoading || !userId) {
      return () => {
        active = false;
      };
    }

    void (async () => {
      try {
        const { data, error: queryError } = await supabase
          .from('notification_preferences')
          .select('booking_requests_enabled,booking_updates_enabled')
          .eq('user_id', userId)
          .maybeSingle();
        if (queryError) throw queryError;
        if (!active) return;
        setLoadedState({
          requestKey,
          preferences: data
            ? {
                booking_requests_enabled: data.booking_requests_enabled,
                booking_updates_enabled: data.booking_updates_enabled,
              }
            : DEFAULT_CATEGORIES,
          error: null,
        });
      } catch (queryError) {
        console.error('Could not load notification preferences.', queryError);
        if (active) {
          setLoadedState({
            requestKey,
            preferences: DEFAULT_CATEGORIES,
            error: queryError,
          });
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authLoading, requestKey, userId]);

  const savePreferences = useCallback(
    async (next: NotificationCategories): Promise<boolean> => {
      if (!userId) {
        setSaveError({
          userId: '',
          error: new Error('Sign in before changing notification preferences.'),
        });
        return false;
      }

      setSaving(true);
      setSaveError(null);
      try {
        const { data, error: saveError } = await supabase
          .from('notification_preferences')
          .upsert(
            {
              user_id: userId,
              ...next,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id' },
          )
          .select('booking_requests_enabled,booking_updates_enabled')
          .single();
        if (saveError) throw saveError;
          setLoadedState({
            requestKey,
            preferences: {
              booking_requests_enabled: data.booking_requests_enabled,
              booking_updates_enabled: data.booking_updates_enabled,
            },
            error: null,
        });
        return true;
      } catch (saveError) {
        console.error('Could not save notification preferences.', saveError);
        setSaveError({ userId, error: saveError });
        return false;
      } finally {
        setSaving(false);
      }
    },
    [requestKey, userId],
  );

  const reload = useCallback(() => {
    setSaveError(null);
    setReloadKey((key) => key + 1);
  }, []);
  const currentLoadedState =
    loadedState?.requestKey === requestKey ? loadedState : null;
  const currentSaveError =
    saveError && saveError.userId === userId ? saveError.error : null;
  const error = currentLoadedState?.error ?? currentSaveError;
  const errorKind: 'load' | 'save' | null = currentLoadedState?.error
    ? 'load'
    : currentSaveError
      ? 'save'
      : null;

  return {
    preferences: currentLoadedState?.preferences ?? DEFAULT_CATEGORIES,
    loading: authLoading || (Boolean(userId) && currentLoadedState === null),
    saving,
    error,
    errorKind,
    savePreferences,
    reload,
  };
}
