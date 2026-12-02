import type { ReactNode, SelectHTMLAttributes } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

const fieldBase =
  "min-h-11 w-full rounded-xl border border-line bg-subtle text-sm text-ink placeholder:text-muted focus:border-crimson focus:outline-hidden focus:ring-2 focus:ring-crimson/20";

export function SearchInput({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(fieldBase, "pl-3.5 pr-10")}
      />
      <Search
        aria-hidden
        className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
    </label>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  children: ReactNode;
}

export function SelectField({ label, children, className, ...props }: SelectFieldProps) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <select className={cn(fieldBase, "px-3.5 font-medium", className)} {...props}>
        {children}
      </select>
    </label>
  );
}
