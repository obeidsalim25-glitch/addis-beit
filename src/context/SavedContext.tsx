import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { hapticLight } from '@/utils/haptics';

const SAVED_STORAGE_KEY = '@addis_beit/saved_ids';

interface SavedContextValue {
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
}

const SavedContext = createContext<SavedContextValue | null>(null);

const INITIAL_SAVED_IDS: string[] = [];

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>(INITIAL_SAVED_IDS);
  const hasUserInteractedRef = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(SAVED_STORAGE_KEY)
      .then((raw) => {
        if (!active || hasUserInteractedRef.current || !raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
          setSavedIds(parsed);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const toggleSaved = useCallback((id: string) => {
    hasUserInteractedRef.current = true;
    hapticLight();
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      void AsyncStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const value = useMemo<SavedContextValue>(
    () => ({ savedIds, isSaved, toggleSaved }),
    [savedIds, isSaved, toggleSaved],
  );

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved(): SavedContextValue {
  const ctx = useContext(SavedContext);
  if (!ctx) {
    throw new Error('useSaved must be used within a SavedProvider');
  }
  return ctx;
}
