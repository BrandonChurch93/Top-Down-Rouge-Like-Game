// The export code of the account, out and back (game-plan/GAME-PLAN-exact-rules.md l.133, H8;
// game-plan/GAME-PLAN-settings.md l.332 to l.341; ruling LR85). The order of the checks is the plan's:
// the wrapper, the strict payload and its second writing, the check, the JSON, the version, then every
// key, value and id. A code that fails any of them changes nothing: this file only reads.
import { accountFault, readAccount } from './account';
import type { Account } from './account';
import { fromBase64url, toBase64url } from './base64url';
import { checkOf, fromUtf8, isCheck, utf8 } from './crc32c';
import { canonical, isObject, parseJson } from './json';
import type { Json } from './json';
import type { SaveRules } from './numbers';

/**
 * Why a code is refused, in the order the checks run:
 * `format` the wrapper, the payload's letters or length, or the check's form; `notCanonical` the payload
 * written again differs; `check` the sum differs; `json` the bytes are no UTF-8 JSON object; `newer` a
 * version above this build's (the player is asked to update); `invalid` a version that cannot be, or a
 * key, value or id that is not known.
 */
export type CodeFault = 'format' | 'notCanonical' | 'check' | 'json' | 'newer' | 'invalid';

export type CodeRead = { ok: true; account: Account; migratedFrom: number | null } | { ok: false; reason: CodeFault; why: string };

/** Any object as a code: the wrapper, the payload, the check. The account's own writing goes through exportCode. */
export function encodeCode(object: Json, rules: SaveRules): string {
  const bytes = utf8(canonical(object));
  return [rules.codePrefix, toBase64url(bytes), checkOf(bytes)].join(rules.codeMark);
}

/** The account as its code. It throws when the account is not one this build may write (a fault of the game, not of the player). */
export function exportCode(account: Account, rules: SaveRules): string {
  const fault = accountFault(account, rules);
  if (fault !== null) throw new Error(`This account is not written as a code: ${fault}.`);
  return encodeCode(account as unknown as Json, rules);
}

/** The wrapper's checks alone: the object a well-formed code carries, whatever it is. */
export function decodeCode(code: string, rules: SaveRules): { ok: true; object: { [key: string]: Json } } | { ok: false; reason: CodeFault; why: string } {
  const parts = code.trim().split(rules.codeMark);
  const [prefix, payload, check] = parts;
  if (parts.length !== [rules.codePrefix, 'payload', 'check'].length || prefix !== rules.codePrefix || payload === undefined || check === undefined) {
    return { ok: false, reason: 'format', why: 'the code is not a prefix, a payload and a check' };
  }
  const decoded = fromBase64url(payload);
  if ('fault' in decoded && decoded.fault !== 'notCanonical') return { ok: false, reason: 'format', why: `the payload is not strict base64url without padding (${decoded.fault})` };
  if (!isCheck(check)) return { ok: false, reason: 'format', why: 'the check is not lowercase hexadecimal of its full length' };
  if ('fault' in decoded) return { ok: false, reason: 'notCanonical', why: 'the payload, written again, is not the same letter for letter' };
  if (checkOf(decoded.bytes) !== check) return { ok: false, reason: 'check', why: 'the check is not the sum of the payload' };
  const text = fromUtf8(decoded.bytes);
  const object = text === null ? undefined : parseJson(text);
  if (!isObject(object)) return { ok: false, reason: 'json', why: 'the payload is no UTF-8 JSON object' };
  return { ok: true, object };
}

/** A code read as an account of this build; nothing is changed by reading it. */
export function readCode(code: string, rules: SaveRules): CodeRead {
  const decoded = decodeCode(code, rules);
  if (!decoded.ok) return decoded;
  return readAccount(decoded.object, rules);
}
