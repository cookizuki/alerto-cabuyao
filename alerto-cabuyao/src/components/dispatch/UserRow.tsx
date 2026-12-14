'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { updateUser } from '@/actions/users';

type Role = 'citizen' | 'responder' | 'admin';

type Props = {
  userId: string;
  fullName: string;
  email: string | null;
  initialRole: Role;
  initialBarangayId: number | null;
  initialActive: boolean;
  isSelf: boolean;
  barangays: { id: number; name: string }[];
};

const selectClass =
  'h-12 w-full rounded-xl border border-line bg-subtle px-3 text-sm text-ink focus:border-crimson focus:outline-none disabled:opacity-50';

export function UserRow(props: Props) {
  const [role, setRole] = useState<Role>(props.initialRole);
  const [barangayId, setBarangayId] = useState<number | null>(props.initialBarangayId);
  const [active, setActive] = useState(props.initialActive);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setPending(true);
    setMessage(null);
    setError(null);
    const result = await updateUser(props.userId, { role, barangayId, isActive: active });
    setPending(false);
    if (!result.ok) setError(result.error);
    else setMessage('Saved.');
  }

  return (
    <li className="space-y-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
      <div>
        <p className="text-base font-semibold text-ink">
          {props.fullName}
          {props.isSelf && <span className="ml-2 font-mono text-xs text-muted">YOU</span>}
        </p>
        {props.email && <p className="text-sm text-muted">{props.email}</p>}
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <label className="space-y-1">
          <span className="text-xs text-muted">Role</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className={selectClass}
          >
            <option value="citizen">Citizen</option>
            <option value="responder">Responder</option>
            <option value="admin">Admin</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-xs text-muted">Responder barangay</span>
          <select
            value={barangayId ?? ''}
            onChange={(e) => setBarangayId(e.target.value ? Number(e.target.value) : null)}
            disabled={role !== 'responder'}
            className={selectClass}
          >
            <option value="">All barangays</option>
            {props.barangays.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-h-12 items-end gap-3 pb-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-5 w-5 accent-crimson"
          />
          Account active
        </label>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-crimson px-6 text-sm font-bold text-white transition hover:bg-crimson-dark disabled:opacity-60"
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Save
        </button>
        {message && <span className="text-sm text-muted">{message}</span>}
        {error && (
          <span role="alert" className="text-sm font-medium text-crimson">
            {error}
          </span>
        )}
      </div>
    </li>
  );
}
