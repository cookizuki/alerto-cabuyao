'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { signUp, type AuthState } from '@/actions/auth';

const inputClass =
  'h-12 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-base text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none';

export function RegisterForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signUp, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="fullName" className="text-sm text-zinc-400">Full name</label>
        <input id="fullName" name="fullName" type="text" autoComplete="name" required className={inputClass} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm text-zinc-400">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="phone" className="text-sm text-zinc-400">Mobile number (optional)</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="09171234567" className={inputClass} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm text-zinc-400">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />
        <p className="text-xs text-zinc-600">At least 8 characters.</p>
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-zinc-100">{state.error}</p>
      )}
      {state?.message && (
        <p className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 text-base font-medium text-zinc-950 transition hover:bg-white disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {pending ? 'Creating account' : 'Create account'}
      </button>

      <p className="text-center text-sm text-zinc-500">
        Already registered?{' '}
        <Link href="/login" className="text-zinc-200 underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  );
}
