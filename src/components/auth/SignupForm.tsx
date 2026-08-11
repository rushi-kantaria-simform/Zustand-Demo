'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { meetsPasswordRequirements, PASSWORD_REQUIREMENTS } from '@/lib/passwordRequirements';

import { PasswordVisibilityToggle } from './PasswordVisibilityToggle';

export interface SignupFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptedTerms?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates the sign-up form values.
 *
 * @param values - The current values of the sign-up form.
 * @returns A map of field names to error messages; a field is omitted when valid.
 *
 * @example
 * validateSignupForm({
 *   name: 'Ada Lovelace',
 *   email: 'ada@example.com',
 *   password: 'Abcdefg1',
 *   confirmPassword: 'Abcdefg1',
 *   acceptedTerms: true,
 * }); // => {}
 */
function validateSignupForm(values: SignupFormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Full name is required.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (!meetsPasswordRequirements(values.password)) {
    errors.password = 'Password does not meet the required criteria.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (!errors.password && values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'You must agree to the Terms of Service and Privacy Policy.';
  }

  return errors;
}

/**
 * Placeholder for the future registration API call.
 *
 * Conceptually maps to `POST /api/auth/signup` with `{ name, email, password }`.
 * The credentials never leave this function — a future implementation can
 * surface backend responses (e.g. a duplicate-email error) without changing
 * the caller's contract.
 *
 * @param values - The validated sign-up form values.
 *
 * @example
 * await submitSignup({ name: 'Ada Lovelace', email: 'ada@example.com', password: 'Abcdefg1', confirmPassword: 'Abcdefg1', acceptedTerms: true });
 */
async function submitSignup(values: SignupFormValues): Promise<void> {
  void values;
  await new Promise((resolve) => setTimeout(resolve, 1200));
}

function SignupSuccess() {
  return (
    <div className="text-center">
      <h1 className="text-xl font-semibold text-foreground">Account created!</h1>
      <p className="mt-2 text-sm text-muted">
        Your account has been created successfully. You can now sign in with your new account.
      </p>

      <Link
        href="/login"
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        Log in
      </Link>
    </div>
  );
}

export function SignupForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (isSubmitted) {
    return <SignupSuccess />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const values: SignupFormValues = { name, email, password, confirmPassword, acceptedTerms };
    const validationErrors = validateSignupForm(values);
    setErrors(validationErrors);
    setFormError(null);

    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      await submitSignup(values);
      setIsSubmitted(true);
    } catch {
      setFormError('Unable to create your account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <div className="mb-1 text-center">
        <h1 className="text-xl font-semibold text-foreground">Create your account</h1>
        <p className="mt-1.5 text-sm text-muted">Sign up to get started with your account.</p>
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
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground">
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="Enter your full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'name-error' : undefined}
          className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error/30"
        />
        {errors.name && (
          <p id="name-error" className="mt-1.5 text-sm text-error">
            {errors.name}
          </p>
        )}
      </div>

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
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error/30"
        />
        {errors.email && (
          <p id="email-error" className="mt-1.5 text-sm text-error">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-foreground">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            placeholder="Create a password"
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
            placeholder="Re-enter your password"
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

      <div>
        <div className="flex items-start gap-2.5">
          <input
            id="acceptedTerms"
            name="acceptedTerms"
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            aria-invalid={Boolean(errors.acceptedTerms)}
            aria-describedby={errors.acceptedTerms ? 'terms-error' : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          />
          <label htmlFor="acceptedTerms" className="text-sm text-foreground">
            I agree to the{' '}
            <Link href="/terms" className="font-medium text-primary hover:text-primary-hover">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="font-medium text-primary hover:text-primary-hover">
              Privacy Policy
            </Link>
            .
          </label>
        </div>
        {errors.acceptedTerms && (
          <p id="terms-error" className="mt-1.5 text-sm text-error">
            {errors.acceptedTerms}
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
        {isSubmitting ? 'Creating account…' : 'Create Account'}
      </button>

      <p className="text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-primary hover:text-primary-hover">
          Log in
        </Link>
      </p>
    </form>
  );
}
