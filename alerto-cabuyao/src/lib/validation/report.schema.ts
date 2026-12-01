import { z } from 'zod';
import { CATEGORY_VALUES } from '@/lib/domain/categories';
import { URGENCY_VALUES } from '@/lib/domain/urgency';

const OUTSIDE = 'That pin is outside Cabuyao City.';

export const reportSchema = z.object({
  category: z.enum(CATEGORY_VALUES),
  urgency: z.enum(URGENCY_VALUES),
  title: z
    .string()
    .trim()
    .min(5, 'Title needs at least 5 characters.')
    .max(120, 'Keep the title under 120 characters.'),
  description: z
    .string()
    .trim()
    .min(10, 'Add a few details (at least 10 characters).')
    .max(1000, 'Keep the description under 1000 characters.'),
  landmark: z.string().trim().max(160, 'Landmark is too long.').optional(),
  latitude: z.number().min(14.15, OUTSIDE).max(14.35, OUTSIDE),
  longitude: z.number().min(121.0, OUTSIDE).max(121.2, OUTSIDE),
  gpsAccuracy: z.number().min(0).max(100000).nullable(),
  barangayId: z.number().int().min(1).max(18),
});

export type ReportInput = z.infer<typeof reportSchema>;
