"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { CategoryId, HazardReport, ReportStatus, Urgency } from "@/lib/types";
import { BARANGAYS, PIPELINE, STATUS_LABEL, URGENCIES } from "@/lib/constants";
import { toggleConfirmation } from "@/actions/confirmations";
import { useRealtimeFeed } from "@/hooks/useRealtimeFeed";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SearchInput, SelectField } from "@/components/ui/Fields";
import { useToast } from "@/components/ui/Toast";
import { ReportCard } from "@/components/reports/ReportCard";
import { CategoryGrid } from "./CategoryGrid";
import { cn } from "@/lib/cn";

const STATUS_FILTERS: ReadonlyArray<ReportStatus | "all"> = ["all", ...PIPELINE];
const PAGE_SIZE = 12;

export function HomeFeed({
  initialReports,
  userId,
}: {
  initialReports: readonly HazardReport[];
  userId: string | null;
}) {
  const toast = useToast();
  const router = useRouter();
  const { reports, setReports } = useRealtimeFeed(initialReports, userId);
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [status, setStatus] = useState<ReportStatus | "all">("all");
  const [barangay, setBarangay] = useState("all");
  const [urgency, setUrgency] = useState<Urgency | "all">("all");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (r.status === "duplicate_closed") return false;
      if (category !== "all" && r.category !== category) return false;
      if (status !== "all" && r.status !== status) return false;
      if (barangay !== "all" && r.barangay !== barangay) return false;
      if (urgency !== "all" && r.urgency !== urgency) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.barangay.toLowerCase().includes(q) ||
        (r.ticketCode ?? "").toLowerCase().includes(q)
      );
    });
  }, [reports, category, status, barangay, urgency, search]);

  const filtersActive =
    category !== "all" ||
    status !== "all" ||
    barangay !== "all" ||
    urgency !== "all" ||
    search.trim() !== "";

  function clearFilters() {
    setCategory("all");
    setStatus("all");
    setBarangay("all");
    setUrgency("all");
    setSearch("");
    setLimit(PAGE_SIZE);
  }

  const displayed = useMemo(() => visible.slice(0, limit), [visible, limit]);
  const hasMore = visible.length > displayed.length;

  async function toggleConfirm(id: string) {
    if (!userId) {
      toast.show("Sign in to confirm a report.");
      router.push("/login?next=/");
      return;
    }
    const target = reports.find((r) => r.id === id);
    if (!target) return;

    // Show the change right away, then settle on what the server says.
    const nowConfirmed = !target.confirmedByMe;
    const apply = (confirmed: boolean, count: number) =>
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, confirmedByMe: confirmed, confirmCount: count } : r)),
      );
    apply(nowConfirmed, Math.max(0, target.confirmCount + (nowConfirmed ? 1 : -1)));

    const result = await toggleConfirmation(id);
    if (!result.ok) {
      apply(target.confirmedByMe, target.confirmCount);
      toast.show(result.error);
      return;
    }
    apply(result.confirmed, result.count);
    toast.show(result.confirmed ? "Thanks, your confirmation was added." : "Confirmation removed.");
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="categories-heading">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 id="categories-heading" className="text-lg font-bold text-ink">
              Report categories
            </h2>
            <p className="text-xs text-muted md:text-sm">
              Tap a category to filter the feed, or start a new report.
            </p>
          </div>
          {category !== "all" && (
            <button
              type="button"
              onClick={() => setCategory("all")}
              className="min-h-11 shrink-0 text-xs font-semibold text-crimson hover:underline"
            >
              Show all categories
            </button>
          )}
        </div>
        <CategoryGrid selected={category} onSelect={setCategory} />
      </section>

      <section aria-labelledby="feed-heading" className="space-y-4 border-t border-line pt-6">
        <h2 id="feed-heading" className="sr-only">
          Community reports
        </h2>

        <div
          role="group"
          aria-label="Filter by status"
          className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0"
        >
          {STATUS_FILTERS.map((s) => {
            const active = status === s;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={active}
                onClick={() => setStatus(s)}
                className={cn(
                  "min-h-11 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors md:min-h-9",
                  active
                    ? "border-crimson bg-crimson text-white"
                    : "border-line bg-surface text-muted hover:border-muted",
                )}
              >
                {s === "all" ? "All" : STATUS_LABEL[s]}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_12rem_9rem]">
          <div className="col-span-2 md:col-span-1">
            <SearchInput
              label="Search reports"
              value={search}
              onChange={setSearch}
              placeholder="Search barangay or issue"
            />
          </div>
          <SelectField
            label="Filter by barangay"
            value={barangay}
            onChange={(e) => setBarangay(e.target.value)}
          >
            <option value="all">All barangays</option>
            {BARANGAYS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Filter by urgency"
            value={urgency}
            onChange={(e) => setUrgency(e.target.value as Urgency | "all")}
          >
            <option value="all">Any urgency</option>
            {URGENCIES.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </SelectField>
        </div>

        <p aria-live="polite" className="text-xs text-muted">
          Showing {visible.length} of {reports.filter((r) => r.status !== "duplicate_closed").length}{" "}
          reports
        </p>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-subtle px-6 py-10 text-center">
            <p className="text-sm font-semibold text-ink">No reports match these filters.</p>
            <p className="mt-1 text-sm text-muted">
              Clear the filters to see everything, or file a report if you spotted something new.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {filtersActive && (
                <Button variant="soft" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
              <ButtonLink href="/report/new">File a report</ButtonLink>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {displayed.map((report) => (
                <ReportCard key={report.id} report={report} onToggleConfirm={toggleConfirm} />
              ))}
            </div>
            {hasMore && (
              <div className="flex justify-center pt-2">
                <Button variant="soft" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
                  Show more reports ({visible.length - displayed.length} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
