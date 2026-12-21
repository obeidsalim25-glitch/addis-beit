import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/context/AuthContext';
import type { Database } from '@/lib/database.types';
import { createRealtimeChannel, supabase } from '@/lib/supabase';

type BookingRequestRow =
  Database['public']['Views']['host_booking_requests']['Row'];
type BookingListing = {
  title: string;
  neighborhood: string | null;
  currency: string | null;
};

function toActionError(cause: unknown): Error {
  if (cause instanceof Error) return cause;
  if (
    typeof cause === 'object' &&
    cause !== null &&
    'message' in cause &&
    typeof cause.message === 'string'
  ) {
    return new Error(cause.message);
  }
  return new Error('Unable to update booking request.');
}

export interface HostBookingRequest
  extends Pick<
    BookingRequestRow,
    | 'id'
    | 'guest_name'
    | 'guest_phone'
    | 'guest_email'
    | 'deposit_status'
    | 'status'
    | 'check_in'
    | 'check_out'
    | 'total_amount'
    | 'adults'
    | 'children'
    | 'infants'
    | 'created_at'
  > {
  listing: BookingListing | null;
}

interface RequestsLoadState {
  requestKey: string;
  requests: HostBookingRequest[];
  error: Error | null;
}

export function useHostBookingRequests() {
  const { session, loading: authLoading } = useAuth();
  const userId = session?.user.id;
  const [requestVersion, setRequestVersion] = useState(0);
  const [result, setResult] = useState<RequestsLoadState | null>(null);
  const [actionError, setActionError] = useState<Error | null>(null);
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);
  const requestKey = userId ? `${userId}:${requestVersion}` : '';
  const hasCurrentResult = Boolean(requestKey && result?.requestKey === requestKey);

  const reload = useCallback(() => {
    if (userId) setRequestVersion((version) => version + 1);
  }, [userId]);

  useEffect(() => {
    if (authLoading || !userId) return;

    let active = true;
    const loadRequests = async () => {
      try {
        const { data, error: requestError } = await supabase
          .from('host_booking_requests')
          .select(
            'id, guest_name, guest_phone, guest_email, deposit_status, status, check_in, check_out, total_amount, adults, children, infants, created_at, listing_title, neighborhood, currency',
          )
          .eq('host_id', userId)
          .in('status', ['pending', 'confirmed'])
          .order('created_at', { ascending: false });

        if (requestError) throw requestError;
        if (active) {
          setResult({
            requestKey,
            requests: data.map(
              ({ listing_title, neighborhood, currency, ...request }) => ({
                ...request,
                listing: listing_title
                  ? { title: listing_title, neighborhood, currency }
                  : null,
              }),
            ),
            error: null,
          });
        }
      } catch (cause) {
        console.error('Unable to load host booking requests.', cause);
        if (active) {
          setResult({
            requestKey,
            requests: [],
            error:
              cause instanceof Error
                ? cause
                : new Error('Unable to load booking requests.'),
          });
        }
      }
    };

    void loadRequests();
    const channel = createRealtimeChannel(`host-booking-requests-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `host_id=eq.${userId}`,
        },
        () => {
          void loadRequests();
        },
      )
      .subscribe((status, cause) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error(
            'Unable to subscribe to host booking requests.',
            cause ?? new Error(`Realtime subscription status: ${status}`),
          );
        }
      });

    return () => {
      active = false;
      void supabase.removeChannel(channel).catch((cause: unknown) => {
        console.error('Unable to unsubscribe from host booking requests.', cause);
      });
    };
  }, [authLoading, requestKey, userId]);

  const respond = useCallback(
    async (bookingId: string, status: 'confirmed' | 'declined') => {
      if (!userId) return false;
      setUpdatingBookingId(bookingId);
      setActionError(null);
      try {
        const { data, error: updateError } = await supabase
          .from('bookings')
          .update({ status })
          .eq('id', bookingId)
          .eq('host_id', userId)
          .eq('status', 'pending')
          .select('id')
          .maybeSingle();

        if (updateError) throw updateError;
        if (!data) throw new Error('Booking request is no longer pending.');
        await reload();
        return true;
      } catch (cause) {
        setActionError(toActionError(cause));
        return false;
      } finally {
        setUpdatingBookingId(null);
      }
    },
    [reload, userId],
  );

  return {
    requests: hasCurrentResult && result ? result.requests : [],
    loading: authLoading || (Boolean(userId) && !hasCurrentResult),
    error: hasCurrentResult && result ? result.error : null,
    actionError,
    updatingBookingId,
    reload,
    respond,
  };
}
