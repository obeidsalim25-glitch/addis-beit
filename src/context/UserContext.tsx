import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '@/context/AuthContext';

const USER_STORAGE_KEY = '@addis_beit/user_profile';

export type CurrencyCode = 'USD' | 'ETB';

export interface UserProfileState {
  legalName: string;
  preferredName: string;
  phone: string;
  whatsapp: string;
  email: string;
  role: string;
  dob?: string;
  address: string;
  currency: CurrencyCode;
  notificationsEnabled: boolean;
  isSignedIn: boolean;
  hasCompletedOnboarding: boolean;
  savedPaymentMethods: string[];
}

const DEFAULT_USER_STATE: UserProfileState = {
  legalName: '',
  preferredName: '',
  phone: '',
  whatsapp: '',
  email: '',
  role: 'guest',
  address: '',
  currency: 'USD',
  notificationsEnabled: false,
  isSignedIn: false,
  hasCompletedOnboarding: false,
  savedPaymentMethods: [],
};

interface UserContextValue {
  profile: UserProfileState;
  hydrated: boolean;
  updateProfile: (patch: Partial<UserProfileState>) => void;
  clearProfile: () => void;
  addPaymentMethod: (label: string) => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const [storedProfile, setStoredProfile] = useState<UserProfileState>(DEFAULT_USER_STATE);
  const [localHydrated, setLocalHydrated] = useState(false);
  const hasInteractedRef = useRef(false);

  useEffect(() => {
    let active = true;
    const fallbackTimer = setTimeout(() => {
      if (active) setLocalHydrated(true);
    }, 600);

    const hydrateProfile = async () => {
      try {
        const raw = await AsyncStorage.getItem(USER_STORAGE_KEY);
        if (!active || hasInteractedRef.current || !raw) return;
        const parsed = JSON.parse(raw) as Partial<UserProfileState>;
        if (parsed && typeof parsed === 'object') {
          setStoredProfile((prev) => ({
            ...prev,
            ...parsed,
            isSignedIn: false,
          }));
        }
      } catch (error) {
        console.error('Could not load the saved user profile.', error);
      } finally {
        clearTimeout(fallbackTimer);
        if (active) setLocalHydrated(true);
      }
    };

    void hydrateProfile();

    return () => {
      active = false;
      clearTimeout(fallbackTimer);
    };
  }, []);

  const persistProfile = useCallback((next: UserProfileState) => {
    void AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ ...next, isSignedIn: false }),
    ).catch((error: unknown) => {
      console.error('Could not save the user profile on this device.', error);
    });
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfileState>) => {
      hasInteractedRef.current = true;
      setStoredProfile((prev) => {
        const next = { ...prev, ...patch, isSignedIn: false };
        persistProfile(next);
        return next;
      });
    },
    [persistProfile],
  );

  const clearProfile = useCallback(() => {
    hasInteractedRef.current = true;
    setStoredProfile(DEFAULT_USER_STATE);
    void AsyncStorage.removeItem(USER_STORAGE_KEY).catch((error: unknown) => {
      console.error('Could not clear the saved user profile.', error);
    });
  }, []);

  const addPaymentMethod = useCallback((label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    hasInteractedRef.current = true;
    setStoredProfile((prev) => {
      const nextMethods = prev.savedPaymentMethods.includes(trimmed)
        ? prev.savedPaymentMethods
        : [...prev.savedPaymentMethods, trimmed];
      const next = { ...prev, savedPaymentMethods: nextMethods, isSignedIn: false };
      persistProfile(next);
      return next;
    });
  }, [persistProfile]);

  const serverName =
    auth.profile?.full_name ??
    (typeof auth.session?.user.user_metadata.full_name === 'string'
      ? auth.session.user.user_metadata.full_name
      : null);
  const profile = useMemo<UserProfileState>(() => {
    const firstName = serverName?.trim().split(/\s+/)[0] ?? '';
    return {
      ...storedProfile,
      legalName: serverName ?? storedProfile.legalName,
      preferredName: storedProfile.preferredName || firstName,
      phone: auth.profile?.phone ?? '',
      whatsapp: auth.profile?.whatsapp ?? '',
      email: auth.session?.user.email ?? auth.profile?.email ?? storedProfile.email,
      role: auth.profile?.role ?? storedProfile.role,
      isSignedIn: Boolean(auth.session),
    };
  }, [auth.profile, auth.session, serverName, storedProfile]);

  const hydrated = localHydrated && !auth.loading;

  const value = useMemo<UserContextValue>(
    () => ({ profile, hydrated, updateProfile, clearProfile, addPaymentMethod }),
    [profile, hydrated, updateProfile, clearProfile, addPaymentMethod],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return ctx;
}
