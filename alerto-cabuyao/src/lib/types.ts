export type CategoryId =
  | "streetlight"
  | "drainage"
  | "pothole"
  | "utility_wire"
  | "sidewalk"
  | "public_property";

export type Urgency = "low" | "moderate" | "high" | "critical";

export type ReportStatus =
  | "reported"
  | "verified"
  | "crew_dispatched"
  | "resolved"
  | "duplicate_closed";

export interface HazardReport {
  id: string;
  /** Ticket number such as ALC-2026-000001. Missing on the old mock data. */
  ticketCode?: string;
  category: CategoryId;
  barangay: string;
  title: string;
  description: string;
  status: ReportStatus;
  urgency: Urgency;
  /** Minutes since the report was filed. Replaced by created_at once Supabase is wired in. */
  minutesAgo: number;
  confirmCount: number;
  confirmedByMe: boolean;
}

export type HotlineGroup = "emergency" | "health_utilities" | "barangay";

export interface Hotline {
  id: string;
  unit: string;
  note: string;
  group: HotlineGroup;
  /** Set to the real number once verified with the LGU. While null, `fallback` is shown. */
  number: string | null;
  /** Optional second phone number (e.g. alternate mobile line). */
  secondaryNumber?: string | null;
  /** Optional raw number to dial when `number` includes extra text like "loc. 303". */
  dialNumber?: string | null;
  fallback: string;
}
