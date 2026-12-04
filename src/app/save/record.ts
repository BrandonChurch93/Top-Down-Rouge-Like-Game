// One kept thing in two places, so that a write cut short keeps the last whole one
// (game-plan/GAME-PLAN-exact-rules.md l.121, H2: "Write each as a whole consistent update. If interrupted,
// the game keeps the last valid commit"). A record is its count, its check and its body; the newer of the
// two places that reads whole is the thing; a write goes to the other place, is read back and compared
// before it counts (H9: "Read back and validate ... before committing any replacement").
// PICK (H2 names the outcome and no way): two places a thing, the check the export code's own sum.
import { checkOf, isCheck, utf8 } from './crc32c';
import type { SaveDoor } from './doorway';

const PLACES = ['a', 'b'] as const;
const MARK = '.';

export interface Kept {
  /** The count of writes this record is: each write is one more than the newest read. */
  count: number;
  body: string;
  place: (typeof PLACES)[number];
}

function pack(count: number, body: string): string {
  const rest = String(count) + MARK + body;
  return checkOf(utf8(rest)) + MARK + rest;
}

function unpack(text: string | null): { count: number; body: string } | null {
  if (text === null) return null;
  const first = text.indexOf(MARK);
  const second = text.indexOf(MARK, first + 1);
  if (first < 0 || second < 0) return null;
  const check = text.slice(0, first);
  const rest = text.slice(first + 1);
  if (!isCheck(check) || checkOf(utf8(rest)) !== check) return null;
  const count = Number(text.slice(first + 1, second));
  if (!Number.isInteger(count) || count < 0) return null;
  return { count, body: text.slice(second + 1) };
}

const keyOf = (name: string, place: string): string => name + MARK + place;

/** What one place of a thing holds: its key, and the record where the text reads whole (null: it does not). */
export interface Placed {
  key: string;
  text: string;
  kept: Kept | null;
}

/** Every place of a thing that holds a text, in the places' order: the whole records and the texts that do not read whole. */
export async function placesOf(door: SaveDoor, name: string): Promise<Placed[]> {
  const found: Placed[] = [];
  for (const place of PLACES) {
    const key = keyOf(name, place);
    const text = await door.read(key);
    if (text === null) continue;
    const got = unpack(text);
    found.push({ key, text, kept: got === null ? null : { ...got, place } });
  }
  return found;
}

/** The keys a thing is kept under. */
export const keysOf = (name: string): string[] => PLACES.map((place) => keyOf(name, place));

/** The name of the thing a key is a place of; null when the key is no place of a thing. */
export function nameOfKey(key: string): string | null {
  for (const place of PLACES) {
    const end = MARK + place;
    if (key.length > end.length && key.endsWith(end)) return key.slice(0, key.length - end.length);
  }
  return null;
}

export interface Slot {
  /** The newest whole record; null when neither place holds one. `torn` says a place held text that did not read whole. */
  read(): Promise<{ kept: Kept | null; torn: boolean }>;
  /** Write the body as the record after `last` (null: the first). Rejects when the store did not keep it whole. */
  write(body: string, last: Kept | null): Promise<Kept>;
  /** Forget both places. */
  clear(): Promise<void>;
}

export function slot(door: SaveDoor, name: string): Slot {
  return {
    async read() {
      let kept: Kept | null = null;
      let torn = false;
      for (const place of PLACES) {
        const text = await door.read(keyOf(name, place));
        const got = unpack(text);
        if (got === null) {
          if (text !== null) torn = true;
          continue;
        }
        if (kept === null || got.count > kept.count) kept = { ...got, place };
      }
      return { kept, torn };
    },
    async write(body, last) {
      const place = last === null ? PLACES[0] : PLACES.find((p) => p !== last.place)!;
      const count = last === null ? 0 : last.count + 1;
      const text = pack(count, body);
      await door.write(keyOf(name, place), text);
      if ((await door.read(keyOf(name, place))) !== text) throw new Error(`The store did not keep ${name} whole.`);
      return { count, body, place };
    },
    async clear() {
      for (const place of PLACES) await door.remove(keyOf(name, place));
    },
  };
}
