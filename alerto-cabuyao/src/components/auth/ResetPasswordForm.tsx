'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { updatePassword, type AuthState } from '@/actions/auth';
import { authButtonClass, authErrorClass, authInputClass, authLabelClass } from './styles';

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(updatePassword, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="password" className={authLabelClass}>New password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className={authInputClass} />
        <p className="text-xs text-slate-500">At least 8 characters.</p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="confirm" className={authLabelClass}>Repeat the new password</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className={authInputClass} />
      </div>

      {state?.error && <p role="alert" className={authErrorClass}>{state.error}</p>}

      <button type="submit" disabled={pending} className={authButtonClass}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        Save new password
      </button>
    </form>
  );
}
