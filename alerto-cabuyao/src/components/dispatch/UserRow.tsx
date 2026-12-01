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
  'h-12 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none disabled:opacity-50';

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
    <li className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-950 p-4">
      <div>
        <p className="text-base text-zinc-100">
          {props.fullName}
          {props.isSelf && <span className="ml-2 font-mono text-xs text-zinc-500">YOU</span>}
        </p>
        {props.email && <p className="text-sm text-zinc-500">{props.email}</p>}
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <label className="space-y-1">
          <span className="text-xs text-zinc-500">Role</span>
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
          <span className="text-xs text-zinc-500">Responder barangay</span>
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

        <label className="flex min-h-12 items-end gap-3 pb-3 text-sm text-zinc-200">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-5 w-5 accent-zinc-100"
          />
          Account active
        </label>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="flex h-12 items-center justify-center gap-2 rounded-lg bg-zinc-100 px-6 text-sm font-medium text-zinc-950 transition hover:bg-white disabled:opacity-60"
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Save
        </button>
        {message && <span className="text-sm text-zinc-400">{message}</span>}
        {error && (
          <span role="alert" className="text-sm text-zinc-100">
            {error}
          </span>
        )}
      </div>
    </li>
  );
}
