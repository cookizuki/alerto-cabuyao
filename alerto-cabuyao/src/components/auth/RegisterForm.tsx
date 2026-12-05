'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { signUp, type AuthState } from '@/actions/auth';
import {
  authButtonClass,
  authErrorClass,
  authInfoClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
} from './styles';

export function RegisterForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signUp, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="fullName" className={authLabelClass}>Full name</label>
        <input id="fullName" name="fullName" type="text" autoComplete="name" required className={authInputClass} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className={authLabelClass}>Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={authInputClass} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="phone" className={authLabelClass}>Mobile number (optional)</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="09171234567" className={authInputClass} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className={authLabelClass}>Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className={authInputClass} />
        <p className="text-xs text-slate-500">At least 8 characters.</p>
      </div>

      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-slate-700">
        <input type="checkbox" name="privacy" required className="mt-0.5 size-5 accent-[#D31135]" />
        <span>
          I have read the{' '}
          <Link href="/privacy" target="_blank" className={authLinkClass}>
            Privacy Notice
          </Link>{' '}
          and agree to how my data is used.
        </span>
      </label>

      {state?.error && (
        <p role="alert" className={authErrorClass}>{state.error}</p>
      )}
      {state?.message && <p className={authInfoClass}>{state.message}</p>}

      <button type="submit" disabled={pending} className={authButtonClass}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {pending ? 'Creating account' : 'Create account'}
      </button>

      <p className="text-center text-sm text-slate-500">
        Already registered?{' '}
        <Link href="/login" className={authLinkClass}>
          Sign in
        </Link>
      </p>
    </form>
  );
}
