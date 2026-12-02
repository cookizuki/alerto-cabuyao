import type { Hotline } from "./types";

/**
 * Only 911 is verified. Set `number` on the other entries once the LGU
 * confirms them; the card switches to a call button automatically.
 */
export const HOTLINES: readonly Hotline[] = [
  {
    id: "national-911",
    unit: "National Emergency Hotline",
    note: "Police, fire and medical dispatch",
    number: "911",
    fallback: "911",
  },
  {
    id: "city-hall",
    unit: "Cabuyao City Hall Trunkline",
    note: "General city government concerns",
    number: null,
    fallback: "Number coming soon",
  },
  {
    id: "barangay-desk",
    unit: "Barangay Emergency Desk",
    note: "First-responder coordination in your barangay",
    number: null,
    fallback: "Ask your barangay hall",
  },
];
