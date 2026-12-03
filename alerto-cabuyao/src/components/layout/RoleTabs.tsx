"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export function RoleTabs({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();

  // The longest matching href wins, so /admin does not light up on /admin/dispatch.
  const activeHref = links
    .filter((l) => pathname === l.href || pathname.startsWith(l.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav aria-label="Account" className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1">
      {links.map((l) => {
        const active = l.href === activeHref;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-10 shrink-0 items-center rounded-xl px-3.5 text-sm transition-colors",
              active
                ? "bg-crimson-soft font-bold text-crimson"
                : "font-medium text-muted hover:bg-subtle hover:text-ink",
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
