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

const IMG_ROAD = '/assets/category-icons/icon-road-traffic.png';
const IMG_DRAINAGE = '/assets/category-icons/icon-flooding-drainage.png';
const IMG_UTILITIES = '/assets/category-icons/icon-streetlights-utilities.png';
const IMG_SAFETY = '/assets/category-icons/icon-emergency-safety.png';

// `image` is the red shield icon shown on the report form and the community feed.
// The four prototype icons are shared until dedicated icons are drawn.
export const CATEGORIES: { value: HazardCategory; hint: string; icon: LucideIcon; image: string }[] = [
  { value: 'Busted Streetlights', hint: 'Dark or flickering street lamp', icon: LightbulbOff, image: IMG_UTILITIES },
  { value: 'Open Drainage / Manholes', hint: 'Missing cover or open canal', icon: Waves, image: IMG_DRAINAGE },
  { value: 'Road Potholes', hint: 'Holes or broken pavement', icon: Construction, image: IMG_ROAD },
  { value: 'Fallen Utility Wires', hint: 'Low or fallen cables and poles', icon: Zap, image: IMG_UTILITIES },
  { value: 'Obstructed Sidewalks', hint: 'Blocked or broken walkway', icon: Footprints, image: IMG_ROAD },
  { value: 'Damaged Public Property', hint: 'Benches, signs, railings, walls', icon: Building2, image: IMG_SAFETY },
];

export const CATEGORY_VALUES = CATEGORIES.map((c) => c.value) as [
  HazardCategory,
  ...HazardCategory[],
];
