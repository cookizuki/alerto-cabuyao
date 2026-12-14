"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { signOut } from "@/actions/auth";
import type { Role } from "@/lib/auth/route-access";

const ROLE_LABEL: Record<Role, string> = {
  citizen: "Citizen",
  responder: "Responder",
  admin: "Admin",
};

type Props = {
  fullName: string;
  email: string | null;
  role: Role;
  links: { href: string; label: string }[];
};

export function UserMenu({ fullName, email, role, links }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initial = (fullName.trim()[0] ?? "?").toUpperCase();

  return (
    <div ref={rootRef} className="relative flex items-center gap-2">
      <span className="hidden rounded-full bg-crimson-soft px-2.5 py-1 text-[11px] font-bold text-crimson sm:inline-flex">
        {ROLE_LABEL[role]}
      </span>

      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface py-1 pl-1 pr-2.5 text-ink transition-colors hover:border-crimson-border"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-crimson text-sm font-bold text-white">
          {initial}
        </span>
        <ChevronDown aria-hidden className="size-4 text-muted" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-[60] mt-2 w-64 rounded-2xl border border-line bg-surface p-2 shadow-xl"
        >
          <div className="space-y-1 border-b border-line px-3 pb-3 pt-2">
            <p className="truncate text-sm font-bold text-ink">{fullName}</p>
            {email && <p className="truncate text-xs text-muted">{email}</p>}
            <span className="inline-flex rounded-full bg-crimson-soft px-2.5 py-1 text-[11px] font-bold text-crimson">
              {ROLE_LABEL[role]}
            </span>
          </div>

          <div className="py-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-ink transition-colors hover:bg-crimson-soft hover:text-crimson"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <form action={signOut} className="border-t border-line pt-1">
            <button
              type="submit"
              role="menuitem"
              className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium text-ink transition-colors hover:bg-crimson-soft hover:text-crimson"
            >
              <LogOut aria-hidden className="size-4" />
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
