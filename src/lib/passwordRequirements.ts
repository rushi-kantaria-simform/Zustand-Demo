export interface PasswordRequirement {
  label: string;
  test: (password: string) => boolean;
}

export const PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  { label: 'At least 8 characters', test: (password) => password.length >= 8 },
  { label: 'One uppercase letter', test: (password) => /[A-Z]/.test(password) },
  { label: 'One lowercase letter', test: (password) => /[a-z]/.test(password) },
  { label: 'One number', test: (password) => /[0-9]/.test(password) },
];

/**
 * Checks whether a password satisfies every entry in `PASSWORD_REQUIREMENTS`.
 *
 * @param password - The candidate password.
 * @returns `true` if all requirements pass.
 *
 * @example
 * meetsPasswordRequirements('Abcdefg1'); // => true
 */
export function meetsPasswordRequirements(password: string): boolean {
  return PASSWORD_REQUIREMENTS.every((requirement) => requirement.test(password));
}
