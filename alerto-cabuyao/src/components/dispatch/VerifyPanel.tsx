'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { verifyReport } from '@/actions/transitions';
import { CATEGORIES, type HazardCategory } from '@/lib/domain/categories';
import { URGENCY_LEVELS, type UrgencyLevel } from '@/lib/domain/urgency';
import { PanelShell } from './PanelShell';

type Props = { reportId: string; category: HazardCategory; urgency: UrgencyLevel };

export function VerifyPanel({ reportId, category: initialCategory, urgency: initialUrgency }: Props) {
  const router = useRouter();
  const [category, setCategory] = useState(initialCategory);
  const [urgency, setUrgency] = useState(initialUrgency);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setPending(true);
    setError(null);
    const result = await verifyReport(reportId, { category, urgency });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <PanelShell
      title="Verify on site"
      description="Confirm the hazard is real and correct the type or urgency if the report got it wrong."
    >
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Hazard type</span>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as HazardCategory)}
          className="h-12 w-full rounded-xl border border-line bg-subtle px-3 text-base text-ink focus:border-crimson focus:outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.value}
            </option>
          ))}
        </select>
      </label>

      <div className="space-y-1.5">
        <span className="text-sm font-medium text-ink">Urgency</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Urgency">
          {URGENCY_LEVELS.map((u) => (
            <button
              key={u.value}
              type="button"
              role="radio"
              aria-checked={urgency === u.value}
              onClick={() => setUrgency(u.value)}
              className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition ${
                urgency === u.value
                  ? 'border-crimson bg-crimson-soft text-crimson'
                  : 'border-line bg-surface text-ink hover:border-crimson-border'
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${u.dot}`} aria-hidden />
              {u.value}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-crimson">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={pending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-crimson text-base font-bold text-white transition hover:bg-crimson-dark disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Confirm hazard on site
      </button>
    </PanelShell>
  );
}
