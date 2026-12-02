import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { HOTLINES } from "@/lib/hotlines";
import { HotlineCard } from "@/components/hotlines/HotlineCard";

export const metadata: Metadata = { title: "City hotlines" };

export default function HotlinesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-ink md:text-2xl">
          Cabuyao emergency and civic directory
        </h1>
        <p className="mt-1 text-sm text-muted">
          Quick-access contacts for urgent incidents across Cabuyao City.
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {HOTLINES.map((hotline) => (
          <HotlineCard key={hotline.id} hotline={hotline} />
        ))}
      </div>
    </div>
  );
}
