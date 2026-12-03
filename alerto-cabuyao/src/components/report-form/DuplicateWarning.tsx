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
    <div role="alert" className="space-y-3 rounded-3xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex items-start gap-3">
        <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden />
        <div className="space-y-1">
          <p className="text-sm font-bold text-slate-900">
            {duplicates.length === 1
              ? 'A similar report is already open within 25 m.'
              : `${duplicates.length} similar reports are already open within 25 m.`}
          </p>
          <p className="text-sm text-slate-700">
            If this is the same hazard, you don&apos;t need to send it again. The city is already
            working from that ticket.
          </p>
        </div>
      </div>

      <ul className="space-y-2">
        {duplicates.map((d) => (
          <li key={d.id} className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm">
            <p className="font-mono text-xs text-slate-500">{d.ticket_code}</p>
            <p className="font-semibold text-slate-900">{d.title}</p>
            <p className="text-xs text-slate-600">
              {Math.round(d.distance_m)} m away / {d.status} / {d.urgency} urgency /{' '}
              {d.barangay_name}
            </p>
          </li>
        ))}
      </ul>

      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm font-medium text-slate-800">
        <input
          type="checkbox"
          checked={acknowledged}
          onChange={(e) => onAcknowledge(e.target.checked)}
          className="mt-0.5 size-5 accent-[#D31135]"
        />
        <span>This is a different hazard. Submit my report anyway.</span>
      </label>
    </div>
  );
}
