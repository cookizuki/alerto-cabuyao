import { RegisterForm } from '@/components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-sm space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">Create an account</h1>
        <p className="text-sm text-zinc-500">
          Residents and commuters of Cabuyao can file reports and track repairs.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
