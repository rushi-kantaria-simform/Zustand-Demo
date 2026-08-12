'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates an email address for the password-reset request form.
 *
 * @param email - The raw email value entered by the user.
 * @returns An error message if the email is invalid, or `undefined` if valid.
 *
 * @example
 * const error = validateEmail('not-an-email');
 * // => 'Please enter a valid email address.'
 */
function validateEmail(email: string): string | undefined {
  if (!email.trim()) {
    return 'Email is required.';
  }

  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'Please enter a valid email address.';
  }

  return undefined;
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const validationError = validateEmail(email);
    setEmailError(validationError);
    setFormError(null);

    if (validationError) return;

    setIsSubmitting(true);

    try {
      // TODO: replace with a real password-reset API call, e.g.:
      // await authApi.requestPasswordReset({ email });
      await new Promise((resolve) => setTimeout(resolve, 1200));

      // Always show the generic success state — never reveal whether the
      // email address is registered.
      setIsSubmitted(true);
    } catch {
      setFormError('Something went wrong while sending the reset link. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <div className="text-center">
        <h2 className="text-lg font-semibold text-foreground">Check your email</h2>
        <p className="mt-2 text-sm text-muted">
          We&apos;ve sent a password reset link to your email address. Please check your inbox
          and follow the instructions to reset your password.
        </p>

        <Link
          href="/login"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          Back to Login
        </Link>

        <button
          type="button"
          onClick={() => setIsSubmitted(false)}
          className="mt-3 text-sm font-medium text-primary hover:text-primary-hover"
        >
          Try another email
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-error/30 bg-error/5 px-3.5 py-2.5 text-sm text-error"
        >
          {formError}
        </div>
      )}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Enter your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? 'email-error' : undefined}
          className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error/30"
        />
        {emailError && (
          <p id="email-error" className="mt-1.5 text-sm text-error">
            {emailError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting && (
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 animate-spin" aria-hidden>
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.3" />
            <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        )}
        {isSubmitting ? 'Sending…' : 'Send Reset Link'}
      </button>

      <p className="text-center text-sm">
        <Link href="/login" className="font-medium text-primary hover:text-primary-hover">
          Back to login
        </Link>
      </p>
    </form>
  );
}
