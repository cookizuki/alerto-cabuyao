import type { Metadata } from 'next';
import { AuthCard } from '@/components/auth/AuthCard';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata: Metadata = { title: 'Create an account' };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create an account"
      subtitle="Residents and commuters of Cabuyao can file reports and track repairs."
    >
      <RegisterForm />
    </AuthCard>
  );
}
