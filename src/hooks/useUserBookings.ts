import { useEffect, useState } from 'react';

import { useAuth } from '@/context/AuthContext';
import type { Database } from '@/lib/database.types';
import { createRealtimeChannel, supabase } from '@/lib/supabase';
import { getErrorMessage, toError } from '@/utils/errors';

type BookingRow = Database['public']['Tables']['bookings']['Row'];
type BookingListing = Pick<
  Database['public']['Tables']['listings']['Row'],
  'id' | 'title' | 'neighborhood' | 'images'
>;
type ListingAccessDetails = Pick<
  Database['public']['Tables']['listing_access_details']['Row'],
  'listing_id' | 'check_in_instructions' | 'check_out_instructions'
>;

export interface UserBooking
  extends Omit<BookingRow, 'guest_phone' | 'guest_email'> {
  listing: BookingListing | null;
  accessDetails: ListingAccessDetails | null;
}

interface BookingLoadState {
  requestKey: string;
  bookings: UserBooking[];
  error: Error | null;
}

export function useUserBookings() {
  const { session, loading: authLoading } = useAuth();
  const [result, setResult] = useState<BookingLoadState>({
    requestKey: '',
    bookings: [],
    error: null,
  });
  const [retryCount, setRetryCount] = useState(0);
  const userId = session?.user.id;
  const requestKey = userId ? `${userId}:${retryCount}` : '';
  const hasCurrentResult = Boolean(requestKey && result.requestKey === requestKey);

  useEffect(() => {
    if (authLoading || !userId) return;

    let active = true;
    let requestId = 0;

    const loadBookings = async () => {
      const currentRequestId = ++requestId;

      try {
        const { data, error: bookingsError } = await supabase
          .from('bookings')
          .select(
            'id, listing_id, guest_id, host_id, check_in, check_out, total_amount, adults, children, infants, guest_name, status, deposit_status, host_payout_status, created_at, updated_at, listing:listings!bookings_listing_id_fkey(id, title, neighborhood, images)',
          )
          .eq('guest_id', userId)
          .order('check_in', { ascending: true });

        if (bookingsError) throw bookingsError;

        const listingIds = [
          ...new Set(
            data.flatMap((booking) =>
              booking.listing ? [booking.listing.id] : [],
            ),
          ),
        ];
        let accessDetails: ListingAccessDetails[] = [];

        if (listingIds.length > 0) {
          const {
            data: details,
            error: accessDetailsError,
          } = await supabase
            .from('listing_access_details')
            .select('listing_id, check_in_instructions, check_out_instructions')
            .in('listing_id', listingIds);

          if (accessDetailsError) throw accessDetailsError;
          accessDetails = details;
        }

        if (!active || currentRequestId !== requestId) return;

        const accessDetailsByListingId = new Map(
          accessDetails.map((details) => [details.listing_id, details]),
        );

        setResult({
          requestKey,
          bookings: data.map((booking) => ({
            ...booking,
            accessDetails: booking.listing
              ? accessDetailsByListingId.get(booking.listing.id) ?? null
              : null,
          })),
          error: null,
        });
      } catch (cause) {
        if (!active || currentRequestId !== requestId) return;
        const loadError = toError(cause);
        if (__DEV__) {
          console.log('Unable to load bookings:', getErrorMessage(cause));
        }
        setResult({
          requestKey,
          bookings: [],
          error: loadError,
        });
      }
    };

    void loadBookings();

    const channel = createRealtimeChannel(`guest-bookings-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `guest_id=eq.${userId}`,
        },
        () => {
          void loadBookings();
        },
      )
      .subscribe((status, cause) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error(
            'Unable to subscribe to live booking updates.',
            cause ?? new Error(`Realtime subscription status: ${status}`),
          );
        }
      });

    return () => {
      active = false;
      requestId += 1;
      void supabase.removeChannel(channel).catch((cause: unknown) => {
        console.error('Unable to unsubscribe from booking updates.', cause);
      });
    };
  }, [authLoading, requestKey, userId]);

  const retry = () => setRetryCount((count) => count + 1);
  const isSignedIn = Boolean(userId);

  return {
    bookings:
      isSignedIn && !authLoading && hasCurrentResult ? result.bookings : [],
    loading: authLoading || (isSignedIn && !hasCurrentResult),
    error:
      isSignedIn && !authLoading && hasCurrentResult ? result.error : null,
    retry,
  };
}
