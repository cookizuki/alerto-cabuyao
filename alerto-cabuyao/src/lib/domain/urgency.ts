import type { Database } from '@/types/database.types';

export type UrgencyLevel = Database['public']['Enums']['urgency_level'];

// Color is reserved for urgency, so these dots are the only colored form controls.
export const URGENCY_LEVELS: { value: UrgencyLevel; hint: string; dot: string }[] = [
  { value: 'Low', hint: 'Cosmetic, no risk', dot: 'bg-sky-400' },
  { value: 'Moderate', hint: 'Needs repair soon', dot: 'bg-amber-400' },
  { value: 'High', hint: 'Risk of injury', dot: 'bg-orange-500' },
  { value: 'Critical', hint: 'Immediate danger', dot: 'bg-red-500' },
];

export const URGENCY_VALUES = URGENCY_LEVELS.map((u) => u.value) as [
  UrgencyLevel,
  ...UrgencyLevel[],
];
