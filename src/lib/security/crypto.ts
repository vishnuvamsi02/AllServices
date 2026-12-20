import crypto from 'crypto';

const SCRYPT_KEY_LEN = 64;

/**
 * Hash a plaintext password using Node's memory-hard scrypt KDF with a unique 16-byte salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LEN).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

/**
 * Verify a plaintext password against a stored `scrypt$salt$hash` value in constant time.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LEN);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

/**
 * Constant-time string comparison via SHA-256 digest normalization so length differences do not leak.
 */
export function timingSafeEqualStr(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}
