"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { LiveIndicator } from "./LiveIndicator";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/", label: "Community feed" },
  { href: "/tracker", label: "Tracker" },
  { href: "/hotlines", label: "City hotlines" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" aria-label="Alerto-Cabuyao home" className="shrink-0">
            <Image
              src="/assets/logos/logo-horizontal-transparent.png"
              alt="Alerto-Cabuyao"
              width={2034}
              height={582}
              priority
              className="h-8 w-auto md:h-10"
            />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
            {LINKS.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "text-sm font-medium transition-colors",
                    active ? "font-semibold text-crimson" : "text-muted hover:text-ink",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <LiveIndicator />
          </div>
          <div className="hidden md:block">
            <ButtonLink href="/report/new">
              <Plus aria-hidden className="size-4" />
              Submit report
            </ButtonLink>
          </div>
          <Link
            href="/report/new"
            aria-label="Submit a report"
            className="flex size-11 items-center justify-center rounded-full bg-crimson-soft text-crimson transition-colors hover:bg-crimson-border/60 md:hidden"
          >
            <Plus aria-hidden className="size-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
