// Strict base64url without padding (RFC 4648 section 5), as the export code asks
// (game-plan/GAME-PLAN-settings.md l.335; game-plan/GAME-PLAN-exact-rules.md l.133, H8). Written out here so
// that the same code runs in the page and under the tests, with nothing of the machine between.
// The figures of this file are the alphabet's own: six bits a letter, eight a byte, so three bytes are
// four letters.

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const LETTER_BITS = 6;
const BYTE_BITS = 8;
const BYTE_MASK = (1 << BYTE_BITS) - 1;
const LETTER_MASK = (1 << LETTER_BITS) - 1;
/** Letters of a full group. A lone letter over a full group carries no whole byte, so no code ends so. */
const GROUP = 4;

const VALUE = /* @__PURE__ */ (() => {
  const map = new Map<string, number>();
  for (let i = 0; i < ALPHABET.length; i++) map.set(ALPHABET[i]!, i);
  return map;
})();

/** The bytes as unpadded base64url. */
export function toBase64url(bytes: Uint8Array): string {
  let out = '';
  let hold = 0;
  let bits = 0;
  for (let i = 0; i < bytes.length; i++) {
    hold = (hold << BYTE_BITS) | bytes[i]!;
    bits += BYTE_BITS;
    while (bits >= LETTER_BITS) {
      bits -= LETTER_BITS;
      out += ALPHABET[(hold >>> bits) & LETTER_MASK];
    }
    hold &= (1 << bits) - 1;
  }
  if (bits > 0) out += ALPHABET[(hold << (LETTER_BITS - bits)) & LETTER_MASK];
  return out;
}

export type Base64urlFault = 'length' | 'alphabet' | 'notCanonical';

/**
 * The bytes of an unpadded base64url text. A fault where the text is empty or its length cannot be (one
 * letter over a full group), where a letter is not of the alphabet (padding is not), or where the bytes,
 * written again, do not give the text letter for letter (the unused last bits were edited).
 */
export function fromBase64url(text: string): { bytes: Uint8Array } | { fault: Base64urlFault } {
  if (text.length === 0 || text.length % GROUP === 1) return { fault: 'length' };
  const bytes = new Uint8Array(Math.floor((text.length * LETTER_BITS) / BYTE_BITS));
  let hold = 0;
  let bits = 0;
  let at = 0;
  for (let i = 0; i < text.length; i++) {
    const value = VALUE.get(text[i]!);
    if (value === undefined) return { fault: 'alphabet' };
    hold = (hold << LETTER_BITS) | value;
    bits += LETTER_BITS;
    if (bits >= BYTE_BITS) {
      bits -= BYTE_BITS;
      bytes[at++] = (hold >>> bits) & BYTE_MASK;
      hold &= (1 << bits) - 1;
    }
  }
  if (toBase64url(bytes) !== text) return { fault: 'notCanonical' };
  return { bytes };
}
