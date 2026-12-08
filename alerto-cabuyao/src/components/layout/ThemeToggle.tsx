"use client";

import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "alerto-theme";

export function ThemeToggle() {
  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      title="Toggle light or dark mode"
      className="flex size-10 items-center justify-center rounded-xl border border-line bg-surface text-muted transition-colors hover:border-crimson-border hover:text-ink"
    >
      <Moon aria-hidden className="size-4 dark:hidden" />
      <Sun aria-hidden className="hidden size-4 dark:block" />
    </button>
  );
}
