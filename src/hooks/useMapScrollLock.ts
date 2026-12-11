import { useCallback, useState } from 'react';

export function useMapScrollLock() {
  const [mapGestureActive, setMapGestureActive] = useState(false);

  const onMapGestureStart = useCallback(() => setMapGestureActive(true), []);
  const onMapGestureEnd = useCallback(() => setMapGestureActive(false), []);

  return {
    scrollEnabled: !mapGestureActive,
    onMapGestureStart,
    onMapGestureEnd,
  };
}
