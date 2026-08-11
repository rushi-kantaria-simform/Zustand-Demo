'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { meetsPasswordRequirements, PASSWORD_REQUIREMENTS } from '@/lib/passwordRequirements';

import { PasswordVisibilityToggle } from './PasswordVisibilityToggle';

interface ResetPasswordFormProps {
  token: string | undefined;
}

interface FormErrors {
  password?: string;
  confirmPassword?: string;
}

/**
 * Validates the new-password and confirm-password fields for the reset form.
 *
 * @param password - The new password entered by the user.
 * @param confirmPassword - The confirmation value entered by the user.
 * @returns A map of field names to error messages; a field is omitted when valid.
 *
 * @example
 * validateResetPasswordForm('Abcdefg1', 'Abcdefg1'); // => {}
 */
function validateResetPasswordForm(password: string, confirmPassword: string): FormErrors {
  const errors: FormErrors = {};

  if (!password) {
    errors.password = 'Password is required.';
  } else if (!meetsPasswordRequirements(password)) {
    errors.password = 'Password does not meet the required criteria.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (!errors.password && confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

/**
 * Placeholder for the future password-reset API call.
 *
 * Conceptually maps to `POST /api/auth/reset-password` with `{ token, password }`.
 * The token and password never leave this function — callers only receive
 * success/failure, so neither value can be logged or persisted upstream.
 *
 * @param token - The reset token from the URL.
 * @param password - The new password to apply.
 *
 * @example
 * await submitPasswordReset('abc123', 'NewPassword1');
 */
async function submitPasswordReset(token: string, password: string): Promise<void> {
  void token;
  void password;
  await new Promise((resolve) => setTimeout(resolve, 1200));
}

function InvalidResetLink() {
  return (
    <div className="text-center">
      <h1 className="text-xl font-semibold text-foreground">Invalid reset link</h1>
      <p className="mt-2 text-sm text-muted">
        This password reset link is invalid or has expired. Please request a new password reset
        link and try again.
      </p>

      <Link
        href="/forgot-password"
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        Forgot Password
      </Link>

      <Link
        href="/login"
        className="mt-3 block text-sm font-medium text-primary hover:text-primary-hover"
      >
        Back to Login
      </Link>
    </div>
  );
}

function ResetSuccess() {
  return (
    <div className="text-center">
      <h1 className="text-xl font-semibold text-foreground">Password reset successful</h1>
      <p className="mt-2 text-sm text-muted">
        Your password has been updated successfully. You can now sign in using your new password.
      </p>

      <Link
        href="/login"
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        Back to Login
      </Link>
    </div>
  );
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!token) {
    return <InvalidResetLink />;
  }

  if (isSubmitted) {
    return <ResetSuccess />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || !token) return;

    const validationErrors = validateResetPasswordForm(password, confirmPassword);
    setErrors(validationErrors);
    setFormError(null);

    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      await submitPasswordReset(token, password);
      setIsSubmitted(true);
    } catch {
      setFormError('Unable to reset your password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <div className="mb-1 text-center">
        <h1 className="text-xl font-semibold text-foreground">Reset your password</h1>
        <p className="mt-1.5 text-sm text-muted">
          Enter your new password below. Make sure it&apos;s strong and secure.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-error/30 bg-error/5 px-3.5 py-2.5 text-sm text-error"
        >
          {formError}
        </div>
      )}

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-foreground">
          New password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            placeholder="Enter your new password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={`password-requirements${errors.password ? ' password-error' : ''}`}
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 pr-11 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error/30"
          />
          <PasswordVisibilityToggle
            visible={showPassword}
            onToggle={() => setShowPassword((prev) => !prev)}
            targetLabel="password"
          />
        </div>
        {errors.password && (
          <p id="password-error" className="mt-1.5 text-sm text-error">
            {errors.password}
          </p>
        )}

        <ul id="password-requirements" className="mt-2.5 space-y-1">
          {PASSWORD_REQUIREMENTS.map((requirement) => {
            const satisfied = requirement.test(password);
            return (
              <li
                key={requirement.label}
                className={
                  satisfied
                    ? 'flex items-center gap-1.5 text-xs text-foreground'
                    : 'flex items-center gap-1.5 text-xs text-muted'
                }
              >
                <span aria-hidden className={satisfied ? 'text-primary' : 'text-muted'}>
                  {satisfied ? '✓' : '○'}
                </span>
                {requirement.label}
                <span className="sr-only">{satisfied ? ' — met' : ' — not met'}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Confirm password
        </label>
        <div className="relative">
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            placeholder="Re-enter your new password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 pr-11 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error/30"
          />
          <PasswordVisibilityToggle
            visible={showConfirmPassword}
            onToggle={() => setShowConfirmPassword((prev) => !prev)}
            targetLabel="confirm password"
          />
        </div>
        {errors.confirmPassword && (
          <p id="confirm-password-error" className="mt-1.5 text-sm text-error">
            {errors.confirmPassword}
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
        {isSubmitting ? 'Resetting…' : 'Reset Password'}
      </button>

      <p className="text-center text-sm">
        <Link href="/login" className="font-medium text-primary hover:text-primary-hover">
          Back to login
        </Link>
      </p>
    </form>
  );
}
