/**
 * Random temporary passwords for new users and password resets. No
 * dependencies, so it can run in the browser (admin forms) and in scripts.
 */
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alikes (0/O, 1/l/I)

export function generateTemporaryPassword(length = 14): string {
  // Rejection sampling keeps every character equally likely.
  const limit = Math.floor(256 / ALPHABET.length) * ALPHABET.length;
  let result = "";
  while (result.length < length) {
    const bytes = new Uint8Array(length * 2);
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < limit && result.length < length) result += ALPHABET[byte % ALPHABET.length];
    }
  }
  return result;
}
