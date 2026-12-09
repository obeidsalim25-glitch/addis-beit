import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const USER_STORAGE_KEY = '@addis_beit/user_profile';

export type CurrencyCode = 'USD' | 'ETB';

export interface UserProfileState {
  legalName: string;
  preferredName: string;
  phone: string;
  email: string;
  dob?: string;
  address: string;
  currency: CurrencyCode;
  notificationsEnabled: boolean;
  passwordLastChangedDays: number;
  isSignedIn: boolean;
  hasCompletedOnboarding: boolean;
  savedPaymentMethods: string[];
}

const DEFAULT_USER_STATE: UserProfileState = {
  legalName: '',
  preferredName: '',
  phone: '',
  email: '',
  address: '',
  currency: 'USD',
  notificationsEnabled: false,
  passwordLastChangedDays: 0,
  isSignedIn: false,
  hasCompletedOnboarding: false,
  savedPaymentMethods: [],
};

interface UserContextValue {
  profile: UserProfileState;
  hydrated: boolean;
  updateProfile: (patch: Partial<UserProfileState>) => void;
  addPaymentMethod: (label: string) => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfileState>(DEFAULT_USER_STATE);
  const [hydrated, setHydrated] = useState(false);
  const hasInteractedRef = useRef(false);

  useEffect(() => {
    let active = true;
    const fallbackTimer = setTimeout(() => {
      if (active) setHydrated(true);
    }, 600);

    try {
      AsyncStorage.getItem(USER_STORAGE_KEY)
        .then((raw) => {
          if (!active || hasInteractedRef.current || !raw) return;
          try {
            const parsed = JSON.parse(raw) as Partial<UserProfileState>;
            if (parsed && typeof parsed === 'object') {
              setProfile((prev) => ({ ...prev, ...parsed }));
            }
          } catch {
            // Ignore malformed persisted profile JSON
          }
        })
        .catch(() => {})
        .finally(() => {
          clearTimeout(fallbackTimer);
          if (active) setHydrated(true);
        });
    } catch {
      clearTimeout(fallbackTimer);
      if (active) setHydrated(true);
    }

    return () => {
      active = false;
      clearTimeout(fallbackTimer);
    };
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfileState>) => {
    hasInteractedRef.current = true;
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      void AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const addPaymentMethod = useCallback((label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    hasInteractedRef.current = true;
    setProfile((prev) => {
      const nextMethods = prev.savedPaymentMethods.includes(trimmed)
        ? prev.savedPaymentMethods
        : [...prev.savedPaymentMethods, trimmed];
      const next = { ...prev, savedPaymentMethods: nextMethods };
      void AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<UserContextValue>(
    () => ({ profile, hydrated, updateProfile, addPaymentMethod }),
    [profile, hydrated, updateProfile, addPaymentMethod],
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
