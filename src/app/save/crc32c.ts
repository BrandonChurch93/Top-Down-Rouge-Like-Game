// CRC-32C (Castagnoli), the check of the export code and of every record the save writes
// (game-plan/GAME-PLAN-settings.md l.336; the same sum as game-plan/model/check_settings.py l.158).
// PICK (GAME-PLAN-settings.md l.336, "Castagnoli polynomial `0x1EDC6F41`"): the polynomial is no setting of
// src/data and no number of the game; it is the name of the sum itself, written here once as the plan's
// line writes it. Every other figure of this file follows from it and from the widths of a byte and of a
// hexadecimal digit.

/** The width of the sum, of a byte and of one hexadecimal digit, in bits. */
const SUM_BITS = 32;
const BYTE_BITS = 8;
const HEX_BITS = 4;
const HEX = 16;
/** The Castagnoli polynomial as the plan's line names it (the highest bit first). */
const CASTAGNOLI = 0x1edc6f41;

/** The same bits in the other order: the sum is taken lowest bit first. */
function turned(value: number, bits: number): number {
  let out = 0;
  for (let i = 0; i < bits; i++) if ((value >>> i) & 1) out |= 1 << (bits - 1 - i);
  return out >>> 0;
}

const POLY = turned(CASTAGNOLI, SUM_BITS);
const ALL_ONES = ~0 >>> 0;

const TABLE = /* @__PURE__ */ (() => {
  const table = new Uint32Array(1 << BYTE_BITS);
  for (let n = 0; n < table.length; n++) {
    let c = n;
    for (let k = 0; k < BYTE_BITS; k++) c = c & 1 ? (c >>> 1) ^ POLY : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

/** The sum of the bytes, as a whole number from 0. */
export function crc32c(bytes: Uint8Array): number {
  let crc = ALL_ONES;
  const mask = TABLE.length - 1;
  for (let i = 0; i < bytes.length; i++) crc = TABLE[(crc ^ bytes[i]!) & mask]! ^ (crc >>> BYTE_BITS);
  return (crc ^ ALL_ONES) >>> 0;
}

/** How many letters the check has: one for every four bits of the sum. */
export const CHECK_LENGTH = SUM_BITS / HEX_BITS;

/** The sum as the code writes it: lowercase hexadecimal, zeros in front to its full length. */
export function checkOf(bytes: Uint8Array): string {
  return crc32c(bytes).toString(HEX).padStart(CHECK_LENGTH, '0');
}

/** Whether a text is a check as the code writes it: its full length, lowercase hexadecimal only. */
export function isCheck(text: string): boolean {
  return text.length === CHECK_LENGTH && /^[0-9a-f]+$/.test(text);
}

const encoder = /* @__PURE__ */ new TextEncoder();

/** The UTF-8 bytes of a text. */
export function utf8(text: string): Uint8Array {
  return encoder.encode(text);
}

/** The text of UTF-8 bytes; null when the bytes are no UTF-8. */
export function fromUtf8(bytes: Uint8Array): string | null {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}
