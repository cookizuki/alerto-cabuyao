import Link from 'next/link';

export default function LandingPage() {
  return (
    <section className="max-w-2xl space-y-6 py-6">
      <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
        City of Cabuyao, Laguna / I.H.E.L.P. Protection Pillar
      </p>
      <h1 className="text-3xl font-semibold leading-tight text-zinc-50 sm:text-4xl">
        Report a broken streetlight, open manhole, or pothole in your barangay.
      </h1>
      <p className="text-base leading-relaxed text-zinc-400">
        Take a photo, drop a pin, and send it to the city. You can follow the ticket from
        Reported to Resolved and see the after-repair photo when the crew is done.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/report/new"
          className="flex h-12 items-center justify-center rounded-lg bg-zinc-100 px-6 text-base font-medium text-zinc-950 transition hover:bg-white"
        >
          Report a hazard
        </Link>
        <Link
          href="/login"
          className="flex h-12 items-center justify-center rounded-lg border border-zinc-700 px-6 text-base text-zinc-100 transition hover:border-zinc-500"
        >
          Sign in
        </Link>
      </div>
    </section>
  );
}
