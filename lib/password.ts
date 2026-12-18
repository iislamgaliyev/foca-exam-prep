/**
 * Password hashing (bcrypt via `bcryptjs`, a pure-JS implementation with no
 * native build step, so it installs cleanly on Railway).
 *
 * Imported by `scripts/create-user.ts` too, so keep imports relative.
 */
import bcrypt from "bcryptjs";

/** bcrypt work factor. 12 rounds ≈ 200–300 ms per hash on a typical server. */
export const BCRYPT_ROUNDS = 12;

/** bcrypt only looks at the first 72 bytes of a password. */
export const PASSWORD_MAX_BYTES = 72;
export const PASSWORD_MIN_LENGTH = 8;

export async function hashPassword(password: string, rounds: number = BCRYPT_ROUNDS): Promise<string> {
  return bcrypt.hash(password, rounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    // A malformed hash is treated as a mismatch rather than a server error.
    return false;
  }
}

// A valid hash of a random string, used when the email is unknown so that a
// login attempt takes about as long whether or not the account exists.
const DUMMY_HASH = "$2b$12$tQbsnUQ8Tw67tnrowKfA6eGQr.U5oMCz777PvcatkrhdggmOIoucq";

/** Spend the same time as a real check, then fail. */
export async function verifyAgainstDummy(password: string): Promise<false> {
  await verifyPassword(password, DUMMY_HASH);
  return false;
}
