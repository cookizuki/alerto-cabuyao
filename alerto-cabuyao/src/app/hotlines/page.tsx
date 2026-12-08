import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import type { HotlineGroup } from "@/lib/types";
import { HOTLINES } from "@/lib/hotlines";
import { HotlineCard } from "@/components/hotlines/HotlineCard";

export const metadata: Metadata = { title: "City hotlines" };

const SECTIONS: { group: HotlineGroup; title: string; subtitle: string }[] = [
  {
    group: "emergency",
    title: "Emergency & Rescue Services",
    subtitle: "Immediate police, fire, rescue, and medical dispatch.",
  },
  {
    group: "health_utilities",
    title: "Health & Utilities",
    subtitle: "City health office, water district, and power outage hotlines.",
  },
  {
    group: "barangay",
    title: "Barangay Hall Directory",
    subtitle: "Landline and mobile contacts across all 18 barangays of Cabuyao.",
  },
];

export default function HotlinesPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-extrabold text-ink md:text-2xl">
          Cabuyao emergency and civic directory
        </h1>
        <p className="mt-1 text-sm text-muted">
          Active emergency, rescue, health, utility, and barangay contacts across Cabuyao City,
          Laguna.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-crimson-border bg-crimson-soft p-4">
        <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-crimson" />
        <div className="space-y-1 text-sm text-ink">
          <p className="font-bold">Life-threatening situations go to 911.</p>
          <p className="text-muted">
            Alerto-Cabuyao is for infrastructure hazards like broken streetlights, open drainage and
            potholes. It does not send police, firefighters or ambulances. For fires, violent crime
            or medical emergencies, call 911 right away.
          </p>
        </div>
      </div>

      {SECTIONS.map((section) => {
        const items = HOTLINES.filter((h) => h.group === section.group);
        return (
          <section key={section.group} aria-labelledby={`heading-${section.group}`} className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-2.5">
              <div>
                <h2 id={`heading-${section.group}`} className="text-lg font-bold text-ink">
                  {section.title}
                </h2>
                <p className="text-xs text-muted">{section.subtitle}</p>
              </div>
              <span className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-semibold text-muted">
                {items.length} {items.length === 1 ? "contact" : "contacts"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((hotline) => (
                <HotlineCard key={hotline.id} hotline={hotline} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
