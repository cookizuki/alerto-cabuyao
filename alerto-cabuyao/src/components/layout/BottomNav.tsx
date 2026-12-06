"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, House, Map as MapIcon, Phone, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/report/new", label: "Report", icon: Plus },
  { href: "/map", label: "Map", icon: MapIcon },
  { href: "/tracker", label: "Tracker", icon: ClipboardList },
  { href: "/hotlines", label: "Hotlines", icon: Phone },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5 gap-1 px-2 py-1.5">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px]",
                  active ? "font-bold text-crimson" : "font-medium text-muted hover:text-crimson",
                )}
              >
                <Icon aria-hidden className="size-5" strokeWidth={active ? 2.5 : 2} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
