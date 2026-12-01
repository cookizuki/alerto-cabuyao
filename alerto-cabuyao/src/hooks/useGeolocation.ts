'use client';

import { useCallback, useState } from 'react';

export type GeoStatus = 'idle' | 'locating' | 'ready' | 'denied' | 'unavailable' | 'timeout';

export type GeoState = {
  status: GeoStatus;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
};

const INITIAL: GeoState = { status: 'idle', lat: null, lng: null, accuracy: null };

export function useGeolocation() {
  const [state, setState] = useState<GeoState>(INITIAL);

  const locate = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setState({ ...INITIAL, status: 'unavailable' });
      return;
    }
    setState((s) => ({ ...s, status: 'locating' }));
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setState({
          status: 'ready',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        }),
      (err) => {
        const status: GeoStatus =
          err.code === err.PERMISSION_DENIED
            ? 'denied'
            : err.code === err.TIMEOUT
              ? 'timeout'
              : 'unavailable';
        setState({ ...INITIAL, status });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, []);

  return { geo: state, locate };
}
