'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { signIn, type AuthState } from '@/actions/auth';
import {
  authButtonClass,
  authErrorClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
} from './styles';

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signIn, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ''} />

      {notice && <p className={authErrorClass}>{notice}</p>}

      <div className="space-y-1.5">
        <label htmlFor="email" className={authLabelClass}>Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={authInputClass} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className={authLabelClass}>Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={authInputClass} />
        <Link href="/forgot-password" className={`inline-flex min-h-10 items-center text-sm ${authLinkClass}`}>
          Forgot your password?
        </Link>
      </div>

      {state?.error && (
        <p role="alert" className={authErrorClass}>{state.error}</p>
      )}

      <button type="submit" disabled={pending} className={authButtonClass}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {pending ? 'Signing in' : 'Sign in'}
      </button>

      <p className="text-center text-sm text-slate-500">
        No account yet?{' '}
        <Link href="/register" className={authLinkClass}>
          Register
        </Link>
      </p>
    </form>
  );
}
