import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Sign In — Team Task Board',
  description: 'Sign in to your Team Task Board account.',
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm rounded-xl border border-border bg-surface p-8 shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-surface">
            TB
          </span>
          <h1 className="mt-3 text-xl font-semibold text-foreground">Welcome back</h1>
          <p className="text-sm text-muted">Sign in to your account to continue.</p>
        </div>

        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
