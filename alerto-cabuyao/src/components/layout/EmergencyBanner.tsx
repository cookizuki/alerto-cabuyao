import Link from "next/link";
import { PhoneCall } from "lucide-react";

export function EmergencyBanner() {
  return (
    <div className="border-b border-crimson-border bg-crimson-soft">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-xs text-crimson md:px-6">
        <p className="flex min-w-0 items-center gap-1.5 font-medium">
          <PhoneCall aria-hidden className="size-3.5 shrink-0" />
          <span>
            Fire, crime or medical emergency?{" "}
            <a href="tel:911" className="font-bold underline underline-offset-2">
              Call 911
            </a>
          </span>
        </p>
        <Link href="/hotlines" className="shrink-0 font-semibold hover:underline">
          All hotlines
        </Link>
      </div>
    </div>
  );
}
