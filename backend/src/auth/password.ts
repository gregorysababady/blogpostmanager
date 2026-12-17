/** bcrypt cost factor: 2^10 rounds, about 100 ms per hash. */
export const SALT_ROUNDS = 10;

export const PASSWORD_MIN_LENGTH = 8;

/** bcrypt ignores everything after 72 bytes. */
export const PASSWORD_MAX_LENGTH = 72;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
