import Image from "next/image";
import Link from "next/link";
import { Phone, ShieldAlert } from "lucide-react";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Community feed" },
      { href: "/map", label: "Live map" },
      { href: "/tracker", label: "Tracker" },
      { href: "/hotlines", label: "City hotlines" },
    ],
  },
  {/*  */
    title: "Get involved",
    links: [
      { href: "/report/new", label: "Submit a report" },
      { href: "/my-reports", label: "My reports" },
      { href: "/register", label: "Create an account" },
      { href: "/login", label: "Sign in" },
    ],
  },
  {
    title: "About",
    links: [{ href: "/privacy", label: "Privacy notice" }],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="grid w-full gap-10 px-4 py-10 md:grid-cols-[1.4fr_repeat(3,1fr)] md:px-8 md:py-12 lg:px-12">
        <div className="space-y-4">
          <Link href="/" aria-label="Alerto-Cabuyao home" className="inline-block">
            <Image
              src="/assets/logos/logo-horizontal-transparent.png"
              alt="Alerto-Cabuyao"
              width={2034}
              height={582}
              className="h-9 w-auto dark:rounded-lg dark:bg-white/95 dark:px-1.5 dark:py-0.5"
            />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-muted">
            Report broken streetlights, open drainage, potholes and other community hazards in any of
            Cabuyao&apos;s 18 barangays, then follow the repair.
          </p>
          <div className="flex max-w-xs items-start gap-2.5 rounded-xl border border-crimson-border bg-crimson-soft p-3">
            <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-crimson" />
            <p className="text-xs leading-relaxed text-ink">
              Not an emergency service. For fire, crime or medical emergencies, call{" "}
              <a
                href="tel:911"
                className="inline-flex items-center gap-1 font-bold text-crimson hover:text-crimson-dark"
              >
                <Phone aria-hidden className="size-3" />
                911
              </a>
              .
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-3">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink">{col.title}</h2>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-crimson"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-line">
        <div className="flex w-full flex-col gap-1 px-4 py-5 text-xs text-muted md:flex-row md:items-center md:justify-between md:px-8 lg:px-12">
          <p>&copy; {year} Alerto-Cabuyao. All rights reserved.</p>
          <p>
            University of Cabuyao &middot; College of Computing Studies &middot; City of Cabuyao I.H.E.L.P.
            Protection Pillar
          </p>
        </div>
      </div>
    </footer>
  );
}
