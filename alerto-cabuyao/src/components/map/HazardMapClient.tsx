'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/Skeleton';

export const HazardMapClient = dynamic(() => import('./HazardMap'), {
  ssr: false,
  loading: () => <Skeleton className="h-[60dvh] min-h-[360px] w-full" />,
});
