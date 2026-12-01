import { TriangleAlert } from 'lucide-react';

export function EmergencyBanner() {
  return (
    <div
      role="note"
      className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-900/90 backdrop-blur-md"
    >
      <p className="mx-auto flex max-w-5xl items-start gap-2 px-4 py-2 text-xs leading-snug text-zinc-300 sm:items-center sm:text-sm">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-zinc-100 sm:mt-0" aria-hidden />
        <span>
          Life-threatening emergency, fire, crime in progress, or medical emergency? Call{' '}
          <span className="font-semibold text-zinc-100">911</span> now. ALERTO-CABUYAO is only
          for damaged public property and community hazards, and it is not monitored for
          emergencies.
        </span>
      </p>
    </div>
  );
}
