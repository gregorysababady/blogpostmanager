import { randomBytes, randomInt } from 'node:crypto';

/** Easy-to-type password: no look-alike characters (0/O, 1/l/I). */
export function generatePassword(length = 14): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(
    { length },
    () => alphabet[randomInt(alphabet.length)],
  ).join('');
}

/** Random hex string of `bytes` bytes (for secrets nobody types). */
export function randomHex(bytes: number): string {
  return randomBytes(bytes).toString('hex');
}
