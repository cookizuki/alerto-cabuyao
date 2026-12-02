import type { CategoryId, ReportStatus, Urgency } from "./types";

/** The 18 barangays of Cabuyao City, as listed in the UI prototype. */
export const BARANGAYS = [
  "Baclaran",
  "Banay-Banay",
  "Banlic",
  "Barangay I Poblacion",
  "Barangay II Poblacion",
  "Barangay III Poblacion",
  "Bigaa",
  "Butong",
  "Casile",
  "Diezmo",
  "Gulod",
  "Mamatid",
  "Marinig",
  "Niugan",
  "Pittland",
  "Pulo",
  "Sala",
  "San Isidro",
] as const;

const ICON_ROAD = "/assets/category-icons/icon-road-traffic.png";
const ICON_DRAINAGE = "/assets/category-icons/icon-flooding-drainage.png";
const ICON_UTILITIES = "/assets/category-icons/icon-streetlights-utilities.png";
const ICON_SAFETY = "/assets/category-icons/icon-emergency-safety.png";

export interface CategoryDef {
  id: CategoryId;
  name: string;
  short: string;
  desc: string;
  icon: string;
}

/**
 * The six standardized damage categories from the approved spec.
 * The four prototype icons are shared until dedicated icons are drawn.
 */
export const CATEGORIES: readonly CategoryDef[] = [
  {
    id: "streetlight",
    name: "Busted Streetlights",
    short: "Streetlights",
    desc: "Dark lamps and dead poles",
    icon: ICON_UTILITIES,
  },
  {
    id: "drainage",
    name: "Open Drainage / Manholes",
    short: "Drainage",
    desc: "Missing covers, clogged canals",
    icon: ICON_DRAINAGE,
  },
  {
    id: "pothole",
    name: "Road Potholes",
    short: "Potholes",
    desc: "Holes and broken road surface",
    icon: ICON_ROAD,
  },
  {
    id: "utility_wire",
    name: "Fallen Utility Wires",
    short: "Wires",
    desc: "Low or fallen cables and lines",
    icon: ICON_UTILITIES,
  },
  {
    id: "sidewalk",
    name: "Obstructed Sidewalks",
    short: "Sidewalks",
    desc: "Blocked or broken walkways",
    icon: ICON_ROAD,
  },
  {
    id: "public_property",
    name: "Damaged Public Property",
    short: "Property",
    desc: "Benches, sheds, signs, railings",
    icon: ICON_SAFETY,
  },
];

export function getCategory(id: CategoryId): CategoryDef {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export const URGENCIES: ReadonlyArray<{ id: Urgency; label: string }> = [
  { id: "low", label: "Low" },
  { id: "moderate", label: "Moderate" },
  { id: "high", label: "High" },
  { id: "critical", label: "Critical" },
];

export const URGENCY_LABEL: Record<Urgency, string> = {
  low: "Low",
  moderate: "Moderate",
  high: "High",
  critical: "Critical",
};

/** The enforced 4-stage repair pipeline. `duplicate_closed` sits outside it. */
export const PIPELINE: readonly ReportStatus[] = [
  "reported",
  "verified",
  "crew_dispatched",
  "resolved",
];

export const STATUS_LABEL: Record<ReportStatus, string> = {
  reported: "Reported",
  verified: "Verified",
  crew_dispatched: "Crew Dispatched",
  resolved: "Resolved",
  duplicate_closed: "Duplicate / Closed",
};

export function barangayLabel(name: string): string {
  return name.startsWith("Barangay") ? name : `Brgy. ${name}`;
}

export function formatMinutesAgo(minutes: number): string {
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  if (minutes < 1440) {
    const hours = Math.floor(minutes / 60);
    return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  }
  if (minutes < 2880) return "Yesterday";
  return `${Math.floor(minutes / 1440)} days ago`;
}
