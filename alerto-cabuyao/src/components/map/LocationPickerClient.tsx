'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/Skeleton';

// Leaflet reads window on import, so it is never rendered on the server.
export const LocationPickerClient = dynamic(() => import('./LocationPicker'), {
  ssr: false,
  loading: () => <Skeleton className="h-80 w-full rounded-none sm:h-96" />,
});
