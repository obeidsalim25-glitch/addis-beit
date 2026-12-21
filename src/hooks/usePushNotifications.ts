import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { useLanguage, type Language } from '@/context/LanguageContext';
import { useUser } from '@/context/UserContext';
import { supabase } from '@/lib/supabase';

interface RegisteredPushToken {
  userId: string;
  token: string;
  language: Language;
}

async function removePushToken(
  registration: RegisteredPushToken,
  session: { user: { id: string } } | null,
): Promise<void> {
  if (!session?.user || session.user.id !== registration.userId) return;

  try {
    const { error } = await supabase
      .from('push_tokens')
      .delete()
      .eq('user_id', registration.userId)
      .eq('expo_push_token', registration.token);
    if (error) throw error;
  } catch (error) {
    console.error('Unable to remove the signed-out push token.', error);
  }
}

async function setPushTokenEnabled(
  userId: string,
  token: string,
  enabled: boolean,
): Promise<void> {
  const { error } = await supabase
    .from('push_tokens')
    .update({ enabled })
    .eq('user_id', userId)
    .eq('expo_push_token', token);
  if (error) throw error;
}

async function disableCurrentDevicePushToken(userId: string): Promise<void> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') return;

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;
  if (!projectId) {
    throw new Error('Expo EAS project ID is missing from app configuration.');
  }
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  await setPushTokenEnabled(userId, token, false);
}

export function usePushNotifications(): void {
  const { session, loading: authLoading, registerBeforeSignOut } = useAuth();
  const { profile, hydrated: profileHydrated } = useUser();
  const { language } = useLanguage();
  const userId = session?.user.id;
  const currentLanguage = useRef(language);
  const registeredToken = useRef<RegisteredPushToken | null>(null);
  const removeRegisteredTokenBeforeSignOut = useCallback(async () => {
    const registration = registeredToken.current;
    if (!session?.user || !registration || registration.userId !== session.user.id) return;

    await removePushToken(registration, session);
    registeredToken.current = null;
  }, [session]);

  useEffect(
    () => registerBeforeSignOut(removeRegisteredTokenBeforeSignOut),
    [registerBeforeSignOut, removeRegisteredTokenBeforeSignOut],
  );

  useEffect(() => {
    currentLanguage.current = language;
  }, [language]);

  useEffect(() => {
    if (authLoading || !profileHydrated) return;
    if (
      registeredToken.current &&
      registeredToken.current.userId !== userId
    ) {
      void removePushToken(registeredToken.current, session);
      registeredToken.current = null;
    }
    if (!userId) {
      const previousRegistration = registeredToken.current;
      registeredToken.current = null;
      if (previousRegistration) {
        void removePushToken(previousRegistration, session);
      }
      return;
    }

    if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;
    if (!profile.notificationsEnabled) {
      const registration = registeredToken.current;
      registeredToken.current = null;
      void (async () => {
        try {
          if (registration?.userId === userId) {
            await setPushTokenEnabled(userId, registration.token, false);
          } else {
            await disableCurrentDevicePushToken(userId);
          }
        } catch (error) {
          console.error('Unable to disable push notifications on this device.', error);
        }
      })();
      return;
    }

    let active = true;
    const registerForPushNotifications = async () => {
      try {
        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('default', {
            name: 'Default',
            importance: AndroidImportance.MAX,
          });
        }

        const { status: existingStatus } =
          await Notifications.getPermissionsAsync();
        let permissionStatus = existingStatus;
        if (existingStatus !== 'granted') {
          const permission = await Notifications.requestPermissionsAsync();
          permissionStatus = permission.status;
        }
        if (permissionStatus !== 'granted') {
          console.warn('Push notification permission was not granted.');
          return;
        }

        const projectId =
          Constants.expoConfig?.extra?.eas?.projectId ??
          Constants.easConfig?.projectId;
        if (!projectId) {
          throw new Error('Expo EAS project ID is missing from app configuration.');
        }

        const token = (
          await Notifications.getExpoPushTokenAsync({ projectId })
        ).data;
        if (!active) return;

        const platform = Platform.OS === 'ios' ? 'ios' : 'android';
        const tokenLanguage = currentLanguage.current;
        const { error } = await supabase.from('push_tokens').upsert(
          {
            user_id: userId,
            expo_push_token: token,
            platform,
            language: tokenLanguage,
            enabled: true,
          },
          { onConflict: 'user_id,expo_push_token' },
        );
        if (error) throw error;
        if (!active) {
          const {
            data: { session: activeSession },
            error: sessionError,
          } = await supabase.auth.getSession();
          if (sessionError) throw sessionError;
          await removePushToken(
            { userId, token, language: tokenLanguage },
            activeSession,
          );
          return;
        }
        const registration = {
          userId,
          token,
          language: tokenLanguage,
        };
        registeredToken.current = registration;
        if (currentLanguage.current !== tokenLanguage) {
          const latestLanguage = currentLanguage.current;
          const { error: languageError } = await supabase
            .from('push_tokens')
            .update({ language: latestLanguage })
            .eq('user_id', userId)
            .eq('expo_push_token', token);
          if (languageError) throw languageError;
          registration.language = latestLanguage;
        }
      } catch (error) {
        if (active) {
          console.error('Unable to register this device for push notifications.', {
            error,
            isPhysicalDevice: Device.isDevice,
          });
        }
      }
    };

    void registerForPushNotifications();
    return () => {
      active = false;
    };
  }, [authLoading, profile.notificationsEnabled, profileHydrated, session, userId]);

  useEffect(() => {
    const registration = registeredToken.current;
    if (
      !userId ||
      !registration ||
      registration.userId !== userId ||
      registration.language === language
    ) {
      return;
    }

    void (async () => {
      try {
        const { error } = await supabase
          .from('push_tokens')
          .update({ language })
          .eq('user_id', userId)
          .eq('expo_push_token', registration.token);
        if (error) throw error;
        registration.language = language;
      } catch (error) {
        console.error('Unable to update push notification language.', error);
      }
    })();
  }, [language, userId]);
}
