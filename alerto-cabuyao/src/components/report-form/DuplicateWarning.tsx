import { TriangleAlert } from 'lucide-react';
import type { Database } from '@/types/database.types';

export type NearbyDuplicate =
  Database['public']['Functions']['check_nearby_duplicates']['Returns'][number];

type Props = {
  duplicates: NearbyDuplicate[];
  acknowledged: boolean;
  onAcknowledge: (value: boolean) => void;
};

export function DuplicateWarning({ duplicates, acknowledged, onAcknowledge }: Props) {
  if (duplicates.length === 0) return null;

  return (
    <div role="alert" className="space-y-3 rounded-lg border border-zinc-600 bg-zinc-900 p-4">
      <div className="flex items-start gap-2">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-zinc-100" aria-hidden />
        <div className="space-y-1">
          <p className="text-sm font-medium text-zinc-50">
            {duplicates.length === 1
              ? 'A similar report is already open within 25 m.'
              : `${duplicates.length} similar reports are already open within 25 m.`}
          </p>
          <p className="text-sm text-zinc-400">
            If this is the same hazard, you don't need to send it again. The city is already
            working from that ticket.
          </p>
        </div>
      </div>

      <ul className="space-y-2">
        {duplicates.map((d) => (
          <li
            key={d.id}
            className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
          >
            <p className="font-mono text-xs text-zinc-500">{d.ticket_code}</p>
            <p className="text-zinc-100">{d.title}</p>
            <p className="text-xs text-zinc-500">
              {Math.round(d.distance_m)} m away / {d.status} / {d.urgency} urgency /{' '}
              {d.barangay_name}
            </p>
          </li>
        ))}
      </ul>

      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-zinc-200">
        <input
          type="checkbox"
          checked={acknowledged}
          onChange={(e) => onAcknowledge(e.target.checked)}
          className="mt-0.5 h-5 w-5 accent-zinc-100"
        />
        <span>This is a different hazard. Submit my report anyway.</span>
      </label>
    </div>
  );
}
