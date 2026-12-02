import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-sm space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">Reset your password</h1>
        <p className="text-sm text-zinc-500">
          Enter the email you registered with and we will send you a link.
        </p>
      </div>
      <ForgotPasswordForm />
    </div>
  );
}
