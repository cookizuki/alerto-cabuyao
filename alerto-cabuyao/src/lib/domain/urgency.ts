import type { Database } from '@/types/database.types';

export type UrgencyLevel = Database['public']['Enums']['urgency_level'];

// Heat scale. Color is reserved for urgency, status, and map pins, so these are the
// only colors on the form and cards besides the status pipeline.
export const URGENCY_LEVELS: { value: UrgencyLevel; hint: string; dot: string; color: string }[] = [
  { value: 'Low', hint: 'Cosmetic, no risk', dot: 'bg-lime-400', color: '#a3e635' },
  { value: 'Moderate', hint: 'Needs repair soon', dot: 'bg-yellow-400', color: '#facc15' },
  { value: 'High', hint: 'Risk of injury', dot: 'bg-orange-400', color: '#fb923c' },
  { value: 'Critical', hint: 'Immediate danger', dot: 'bg-red-500', color: '#ef4444' },
];

export const URGENCY_VALUES = URGENCY_LEVELS.map((u) => u.value) as [
  UrgencyLevel,
  ...UrgencyLevel[],
];

export const URGENCY_COLOR = Object.fromEntries(
  URGENCY_LEVELS.map((u) => [u.value, u.color])
) as Record<UrgencyLevel, string>;
