import { useCallback, useEffect, useState } from 'react';

import { findApartmentById, type Apartment } from '@/data/apartments';
import { fetchApartmentById } from '@/data/listings';

export function useApartmentListing(id: string | undefined) {
  const seededApartment = findApartmentById(id);
  const [requestResult, setRequestResult] = useState<{
    id: string;
    attempt: number;
    apartment: Apartment | undefined;
    error: boolean;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id) return;

    let active = true;
    fetchApartmentById(id)
      .then((apartment) => {
        if (active) setRequestResult({ id, attempt, apartment, error: false });
      })
      .catch((cause: unknown) => {
        console.error('Unable to load active listing details.', cause);
        if (active) setRequestResult({ id, attempt, apartment: undefined, error: true });
      });

    return () => {
      active = false;
    };
  }, [attempt, id]);

  const retry = useCallback(() => setAttempt((previous) => previous + 1), []);
  const currentResult =
    requestResult && requestResult.id === id && requestResult.attempt === attempt
      ? requestResult
      : undefined;

  return {
    apartment: currentResult
      ? currentResult.error
        ? undefined
        : currentResult.apartment ?? seededApartment
      : undefined,
    loading: Boolean(id) && !currentResult,
    error: currentResult?.error === true,
    retry,
  };
}
