import Image from "next/image";
import type { CategoryId } from "@/lib/types";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/cn";

export function CategoryGrid({
  selected,
  onSelect,
}: {
  selected: CategoryId | "all";
  onSelect: (id: CategoryId | "all") => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {CATEGORIES.map((category) => {
        const active = selected === category.id;
        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={active}
            aria-label={category.name}
            onClick={() => onSelect(active ? "all" : category.id)}
            className={cn(
              "flex min-h-11 flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition-all md:flex-row md:gap-3.5 md:p-4 md:text-left",
              active
                ? "border-crimson bg-crimson-soft ring-2 ring-crimson/15"
                : "border-line bg-surface hover:border-crimson-border hover:bg-crimson-soft/40",
            )}
          >
            <Image
              src={category.icon}
              alt=""
              width={96}
              height={96}
              className="size-10 shrink-0 object-contain md:size-12"
            />
            <span className="min-w-0">
              <span className="block text-xs font-bold text-ink md:text-sm">
                <span className="md:hidden">{category.short}</span>
                <span className="hidden md:inline">{category.name}</span>
              </span>
              <span className="hidden text-xs text-muted md:block">{category.desc}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
