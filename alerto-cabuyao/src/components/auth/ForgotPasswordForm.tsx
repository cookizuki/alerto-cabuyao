'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { requestPasswordReset, type AuthState } from '@/actions/auth';
import {
  authButtonClass,
  authErrorClass,
  authInfoClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
} from './styles';

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(requestPasswordReset, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="email" className={authLabelClass}>Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={authInputClass} />
      </div>

      {state?.error && <p role="alert" className={authErrorClass}>{state.error}</p>}
      {state?.message && <p className={authInfoClass}>{state.message}</p>}

      <button type="submit" disabled={pending} className={authButtonClass}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        Send reset link
      </button>

      <p className="text-center text-sm">
        <Link href="/login" className={authLinkClass}>
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
