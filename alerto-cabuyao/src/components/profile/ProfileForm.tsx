'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { updateProfile, type ProfileState } from '@/actions/profile';
import {
  authButtonClass,
  authErrorClass,
  authInfoClass,
  authInputClass,
  authLabelClass,
} from '@/components/auth/styles';

type Props = { fullName: string; phone: string | null };

export function ProfileForm({ fullName, phone }: Props) {
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(updateProfile, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="fullName" className={authLabelClass}>Full name</label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          defaultValue={fullName}
          className={authInputClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="phone" className={authLabelClass}>Mobile number (optional)</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="09171234567"
          defaultValue={phone ?? ''}
          className={authInputClass}
        />
      </div>

      {state?.error && <p role="alert" className={authErrorClass}>{state.error}</p>}
      {state?.message && <p className={authInfoClass}>{state.message}</p>}

      <button type="submit" disabled={pending} className={authButtonClass}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {pending ? 'Saving' : 'Save changes'}
      </button>
    </form>
  );
}
