import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useAuth } from '@/context/AuthContext';
import { findApartmentById, type Apartment } from '@/data/apartments';
import { mapListingToApartment } from '@/data/listings';
import { createRealtimeChannel, supabase } from '@/lib/supabase';
import { getErrorMessage, toError } from '@/utils/errors';
import { hapticLight } from '@/utils/haptics';

interface SavedContextValue {
  savedIds: string[];
  savedApartments: Apartment[];
  loading: boolean;
  error: Error | null;
  isSaving: (id: string) => boolean;
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => Promise<void>;
  reload: () => Promise<void>;
}

const SavedContext = createContext<SavedContextValue | null>(null);

function isListingId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id,
  );
}

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const { session, loading: authLoading } = useAuth();
  const userId = session?.user.id ?? null;
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedApartments, setSavedApartments] = useState<Apartment[]>([]);
  const [guestIds, setGuestIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const pendingRef = useRef(new Set<string>());
  const requestId = useRef(0);
  const previousUserId = useRef<string | null>(null);

  const reload = useCallback(async () => {
    const request = ++requestId.current;
    if (authLoading) {
      setLoading(true);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const previewIds = guestIds.filter((id) => Boolean(findApartmentById(id)));
      const previewApartments = previewIds.flatMap((id) => {
        const apartment = findApartmentById(id);
        return apartment ? [apartment] : [];
      });
      let listingIds = guestIds.filter(isListingId);

      if (userId) {
        const { data, error: savedError } = await supabase
          .from('saved_listings')
          .select('listing_id')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (savedError) throw savedError;
        listingIds = data.map((item) => item.listing_id);
      }

      if (listingIds.length === 0) {
        if (request === requestId.current) {
          setSavedIds(previewIds);
          setSavedApartments(previewApartments);
        }
        return;
      }

      const { data: listings, error: listingsError } = await supabase
        .from('listings')
        .select('*')
        .in('id', listingIds)
        .in('status', ['active', 'listed']);

      if (listingsError) throw listingsError;
      if (request === requestId.current) {
        const orderedListings = listingIds.flatMap((id) => {
          const listing = listings.find((item) => item.id === id);
          return listing ? [listing] : [];
        });
        setSavedIds([...previewIds, ...orderedListings.map((listing) => listing.id)]);
        setSavedApartments([
          ...previewApartments,
          ...orderedListings.map(mapListingToApartment),
        ]);
      }
    } catch (caught) {
      if (request === requestId.current) {
        const loadError = toError(caught);
        if (__DEV__) {
          console.log('Unable to load saved listings:', getErrorMessage(caught));
        }
        setError(loadError);
      }
    } finally {
      if (request === requestId.current) setLoading(false);
    }
  }, [authLoading, guestIds, userId]);

  useEffect(() => {
    if (authLoading) return;
    if (previousUserId.current !== userId) {
      previousUserId.current = userId;
      setGuestIds([]);
      setSavedIds([]);
      setSavedApartments([]);
    }
  }, [authLoading, userId]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void reload();
    });

    return () => {
      active = false;
      requestId.current += 1;
    };
  }, [reload]);

  useEffect(() => {
    if (!userId) return;

    const channel = createRealtimeChannel(`saved-listings:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'saved_listings',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          void reload();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [reload, userId]);

  const toggleSaved = useCallback(
    async (id: string) => {
      const previewApartment = findApartmentById(id);
      if (!isListingId(id) && !previewApartment) {
        throw new Error('Bundled preview listings cannot be saved.');
      }
      if (pendingRef.current.has(id)) return;

      hapticLight();
      if (previewApartment) {
        const wasSaved = guestIds.includes(id);
        setGuestIds((current) =>
          current.includes(id)
            ? current.filter((savedId) => savedId !== id)
            : [id, ...current],
        );
        setSavedIds((current) =>
          wasSaved
            ? current.filter((savedId) => savedId !== id)
            : [id, ...current],
        );
        setSavedApartments((current) =>
          wasSaved
            ? current.filter((apartment) => apartment.id !== id)
            : [previewApartment, ...current],
        );
        return;
      }

      if (userId && loading) {
        throw new Error('Saved listings are still loading.');
      }

      const wasSaved = savedIds.includes(id);

      if (!userId) {
        setGuestIds((current) =>
          current.includes(id)
            ? current.filter((savedId) => savedId !== id)
            : [id, ...current],
        );
        return;
      }

      pendingRef.current.add(id);
      setPendingIds((current) => [...current, id]);
      try {
        if (wasSaved) {
          const { error: deleteError } = await supabase
            .from('saved_listings')
            .delete()
            .eq('user_id', userId)
            .eq('listing_id', id);
          if (deleteError) throw deleteError;

          setSavedIds((current) => current.filter((savedId) => savedId !== id));
          setSavedApartments((current) => current.filter((apartment) => apartment.id !== id));
        } else {
          const { data: listing, error: listingError } = await supabase
            .from('listings')
            .select('*')
            .eq('id', id)
            .in('status', ['active', 'listed'])
            .maybeSingle();
          if (listingError) throw listingError;
          if (!listing) throw new Error('This listing is no longer available.');

          const { error: insertError } = await supabase
            .from('saved_listings')
            .insert({ user_id: userId, listing_id: id });
          if (insertError) throw insertError;

          setSavedIds((current) => (current.includes(id) ? current : [id, ...current]));
          setSavedApartments((current) =>
            current.some((apartment) => apartment.id === id)
              ? current
              : [mapListingToApartment(listing), ...current],
          );
        }
      } catch (caught) {
        throw toError(caught);
      } finally {
        pendingRef.current.delete(id);
        setPendingIds((current) => current.filter((pendingId) => pendingId !== id));
      }
    },
    [guestIds, loading, savedIds, userId],
  );

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);
  const isSaving = useCallback((id: string) => pendingIds.includes(id), [pendingIds]);

  const value = useMemo<SavedContextValue>(
    () => ({
      savedIds,
      savedApartments,
      loading,
      error,
      isSaving,
      isSaved,
      toggleSaved,
      reload,
    }),
    [savedIds, savedApartments, loading, error, isSaving, isSaved, toggleSaved, reload],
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
