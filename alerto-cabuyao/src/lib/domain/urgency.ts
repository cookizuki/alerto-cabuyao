import type { Database } from '@/types/database.types';

export type UrgencyLevel = Database['public']['Enums']['urgency_level'];

// Green to red scale. `dot` is the small marker, `edge` is the left border on the
// form cards, `tint` is the soft background used when a card is selected.
export const URGENCY_LEVELS: {
  value: UrgencyLevel;
  hint: string;
  dot: string;
  color: string;
  edge: string;
  tint: string;
}[] = [
  {
    value: 'Low',
    hint: 'Cosmetic, no risk',
    dot: 'bg-green-500',
    color: '#22c55e',
    edge: 'border-l-green-500',
    tint: 'border-green-500 bg-green-50 dark:bg-green-500/15',
  },
  {
    value: 'Moderate',
    hint: 'Needs repair soon',
    dot: 'bg-amber-500',
    color: '#f59e0b',
    edge: 'border-l-amber-500',
    tint: 'border-amber-500 bg-amber-50 dark:bg-amber-500/15',
  },
  {
    value: 'High',
    hint: 'Risk of injury',
    dot: 'bg-orange-500',
    color: '#f97316',
    edge: 'border-l-orange-500',
    tint: 'border-orange-500 bg-orange-50 dark:bg-orange-500/15',
  },
  {
    value: 'Critical',
    hint: 'Immediate danger',
    dot: 'bg-red-600',
    color: '#dc2626',
    edge: 'border-l-red-600',
    tint: 'border-red-600 bg-red-50 dark:bg-red-500/15',
  },
];

export const URGENCY_VALUES = URGENCY_LEVELS.map((u) => u.value) as [
  UrgencyLevel,
  ...UrgencyLevel[],
];

export const URGENCY_COLOR = Object.fromEntries(
  URGENCY_LEVELS.map((u) => [u.value, u.color])
) as Record<UrgencyLevel, string>;
