import Link from "next/link";
import { ArrowRight, CheckCircle2, Flame, PhoneCall } from "lucide-react";
import type { HazardReport } from "@/lib/types";
import { barangayLabel, formatMinutesAgo, getCategory } from "@/lib/constants";
import { ButtonLink } from "@/components/ui/Button";

export function Hero({ reports = [] }: { reports?: readonly HazardReport[] }) {
  const activeReports = reports.filter((r) => r.status !== "duplicate_closed");
  const resolved = activeReports.filter((r) => r.status === "resolved");
  const inProgress = activeReports.filter((r) => r.status === "crew_dispatched");
  const openCount = activeReports.filter(
    (r) => r.status === "reported" || r.status === "verified",
  ).length;

  const spotlight =
    resolved[0] ??
    activeReports.find((r) => r.urgency === "critical" || r.urgency === "high") ??
    activeReports[0] ??
    null;

  const spotlightIsResolved = spotlight?.status === "resolved";
  const spotlightCategory = spotlight ? getCategory(spotlight.category) : null;

  return (
    <section className="relative left-1/2 -mt-5 w-screen -translate-x-1/2 overflow-hidden bg-slate-950 py-8 text-white shadow-xl dark:border-b dark:border-line md:-mt-8 md:py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-crimson/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 left-1/3 size-72 rounded-full bg-crimson/10 blur-3xl"
      />

      <div className="relative grid w-full items-center gap-8 px-4 md:px-8 lg:grid-cols-[1.25fr_1fr] lg:px-12">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">
            <span aria-hidden className="size-2 rounded-full bg-emerald-400 animate-pulse" />
            City of Cabuyao · 18 Barangays Connected
          </span>

          <h1 className="text-2xl font-extrabold leading-[1.12] tracking-tight md:text-4xl">
            See an issue in Cabuyao?{" "}
            <span className="text-rose-400">Watch it get fixed.</span>
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-slate-300 md:text-base">
            Pin damaged streetlights, clogged drainage, or road hazards in seconds and follow city
            crews from verification to repair.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <ButtonLink href="/report/new" variant="primary" className="font-bold shadow-lg">
              File a report now
            </ButtonLink>
            <Link
              href="/hotlines"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
            >
              <PhoneCall aria-hidden className="size-4 text-rose-400" />
              Emergency hotlines
            </Link>
          </div>
        </div>

        {/* Spotlight + Live City Pulse */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl backdrop-blur-sm">
          {spotlight ? (
            <>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={
                    spotlightIsResolved
                      ? "inline-flex items-center gap-1.5 font-bold text-emerald-400"
                      : "inline-flex items-center gap-1.5 font-bold text-rose-400"
                  }
                >
                  {spotlightIsResolved ? (
                    <CheckCircle2 aria-hidden className="size-3.5" />
                  ) : (
                    <Flame aria-hidden className="size-3.5" />
                  )}
                  {spotlightIsResolved ? "Recently Resolved" : "Active Spotlight"}
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {spotlight.ticketCode ?? barangayLabel(spotlight.barangay)}
                </span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200">
                    {barangayLabel(spotlight.barangay)}
                  </span>
                  <span>{formatMinutesAgo(spotlight.minutesAgo)}</span>
                </div>
                <h2 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-white">
                  {spotlight.title}
                </h2>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">{spotlight.description}</p>
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">{spotlightCategory?.name}</span>
                  {spotlight.ticketCode && (
                    <Link
                      href={`/reports/${spotlight.ticketCode}`}
                      className="inline-flex items-center gap-1 font-semibold text-rose-400 hover:text-rose-300"
                    >
                      Inspect
                      <ArrowRight aria-hidden className="size-3" />
                    </Link>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-300">
              No active reports yet. Be the first to report a hazard in your barangay.
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-lg font-extrabold text-white">{openCount}</div>
              <div className="text-[11px] text-slate-400">Open</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-lg font-extrabold text-sky-400">{inProgress.length}</div>
              <div className="text-[11px] text-slate-400">Dispatched</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-lg font-extrabold text-emerald-400">{resolved.length}</div>
              <div className="text-[11px] text-slate-400">Resolved</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
