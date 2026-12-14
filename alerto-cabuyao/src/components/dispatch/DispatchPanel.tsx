'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { dispatchCrew } from '@/actions/transitions';
import { PanelShell } from './PanelShell';

export function DispatchPanel({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [crew, setCrew] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setPending(true);
    setError(null);
    const result = await dispatchCrew(reportId, crew);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <PanelShell
      title="Assign a maintenance crew"
      description="The crew name shows on the public ticket. Once dispatched, the ticket can only be resolved with an after-repair photo."
    >
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">Crew</span>
        <input
          list="crew-suggestions"
          value={crew}
          onChange={(e) => setCrew(e.target.value)}
          placeholder="City Engineering Crew A"
          className="h-12 w-full rounded-xl border border-line bg-subtle px-3 text-base text-ink placeholder:text-muted focus:border-crimson focus:outline-none"
        />
        <datalist id="crew-suggestions">
          <option value="City Engineering Crew A" />
          <option value="City Engineering Crew B" />
          <option value="Electrical Maintenance Crew" />
          <option value="Drainage Maintenance Crew" />
        </datalist>
      </label>

      {error && (
        <p role="alert" className="text-sm font-medium text-crimson">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={pending || crew.trim().length < 2}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-crimson text-base font-bold text-white transition hover:bg-crimson-dark disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Dispatch crew
      </button>
    </PanelShell>
  );
}
