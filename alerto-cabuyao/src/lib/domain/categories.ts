import {
  Building2,
  Construction,
  Footprints,
  LightbulbOff,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Database } from '@/types/database.types';

export type HazardCategory = Database['public']['Enums']['hazard_category'];

export const CATEGORIES: { value: HazardCategory; hint: string; icon: LucideIcon }[] = [
  { value: 'Busted Streetlights', hint: 'Dark or flickering street lamp', icon: LightbulbOff },
  { value: 'Open Drainage / Manholes', hint: 'Missing cover or open canal', icon: Waves },
  { value: 'Road Potholes', hint: 'Holes or broken pavement', icon: Construction },
  { value: 'Fallen Utility Wires', hint: 'Low or fallen cables and poles', icon: Zap },
  { value: 'Obstructed Sidewalks', hint: 'Blocked or broken walkway', icon: Footprints },
  { value: 'Damaged Public Property', hint: 'Benches, signs, railings, walls', icon: Building2 },
];

export const CATEGORY_VALUES = CATEGORIES.map((c) => c.value) as [
  HazardCategory,
  ...HazardCategory[],
];
