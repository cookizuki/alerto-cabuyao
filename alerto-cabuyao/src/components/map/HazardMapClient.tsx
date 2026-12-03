'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/Skeleton';

export const HazardMapClient = dynamic(() => import('./HazardMap'), {
  ssr: false,
  loading: () => <Skeleton className="h-[calc(100dvh-220px)] min-h-[420px] w-full rounded-none" />,
});
