// A big body the game names has its frames in the pack on disk. The door (src/world/index.ts, `stand`)
// registers every line named for a pack that stands, and a painter whose frames no pack holds lays nothing
// (src/world/sheets/pack.ts, `lay`): such a body would not be seen at play. So a line whose pack is on the
// game's list while its frames are not in that pack waits (WAITING, src/world/bodies/big/index.ts) and this
// file fails where one does not.
import { describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BODIES, FURTHER, LINES, WAITING } from '../../../../src/world/bodies/big/index';
import { furtherOfPart, wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT:
 * at least 60,000 ms for a test that reads a pack). It is a limit of the machine's time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(__dirname, '../../../..');
const read = <T>(file: string): T => JSON.parse(readFileSync(join(ROOT, file), 'utf8')) as T;
const KEYS = read<{ parts: Record<string, { pack: string; look: string; form: string }> }>('src/world/bodies/big/keys.json').parts;
const ON_DISK = read<{ packs: string[] }>('src/world/sheets/packs.json').packs;
const partOf = (look: string, form: string): string | undefined => Object.keys(KEYS).find((p) => KEYS[p]!.look === look && KEYS[p]!.form === form);
const packFrames = new Map<string, Set<string>>();
function framesOf(pack: string): Set<string> | null {
  if (!ON_DISK.includes(pack)) return null;
  const file = `public/assets/${pack}/pack.json`;
  if (!existsSync(join(ROOT, file))) return null;
  let held = packFrames.get(pack);
  if (!held) { held = new Set(Object.keys(read<{ frames: Record<string, unknown> }>(file).frames)); packFrames.set(pack, held); }
  return held;
}
const partNames = (part: string): string[] => read<{ frames: { name: string }[] }>(`assets-src/${part}/part.json`).frames.map((f) => f.name);
const partFrames = (part: string): string[] => partNames(part).map((name) => `${part}/${name}`);
/**
 * The names of a part's frames WHOLE: part.json's, which the game's packer reads and the pack owes, and after
 * them further.json's, which the packer does not read (the lead's ruling of Dec 5, 2026, 8:48 PM MT: "NOTHING A
 * PLAYER CANNOT SEE IS PACKED"; src/world/bodies/big/whole-part.mjs).
 */
const wholeNames = (part: string): string[] => (wholePart(part, ROOT) as { frames: { name: string }[] }).frames.map((f) => f.name);
/** The frames of a line's further picture (FURTHER, src/world/bodies/big/index.ts): laid only where the book holds them. */
const furtherOf = (look: string, form: string): string[] => {
  const row = FURTHER.find((f) => f.look === look && f.form === form), part = partOf(look, form);
  return row && part ? wholeNames(part).filter((name) => row.is(name)).map((name) => `${part}/${name}`) : [];
};

describe('the big bodies the game names and the packs on disk', () => {
  it('knows the part of every line by its look and form', () => {
    for (const l of LINES) expect(partOf(l.look, l.form), l.look).toBeDefined();
  });

  it('names no line whose pack is on the game\'s list and does not hold every frame of its part', () => {
    const lacking: string[] = [];
    let read = 0;
    for (const l of BODIES) {
      const held = framesOf(l.pack);
      if (!held) continue; // the door never asks for a pack that is not on the list: the stand-in shows
      read += 1;
      // the frames of a further picture are laid only where the book holds them (FURTHER): the pack owes the others
      const later = new Set(furtherOf(l.look, l.form));
      const missing = partFrames(partOf(l.look, l.form)!).filter((f) => !held.has(f) && !later.has(f));
      if (missing.length) lacking.push(`${l.look} (${l.form}): ${missing.length} frames of its part are not in pack ${l.pack}, the first ${missing[0]}`);
    }
    expect(lacking).toEqual([]);
    expect(read).toBeGreaterThan(0);
  });

  // A line whose frames the pack holds is the game's: left in WAITING the scene would draw its stand-in beside a
  // pack that holds the painted body (MEASURED on main c2535c66, Dec 5, 2026: the Brigand Quarrelmaster, packed
  // in T48 and still waiting).
  it('holds in WAITING no line whose pack on disk holds every frame of its part', () => {
    const held: string[] = [];
    for (const w of WAITING) {
      const line = LINES.find((l) => l.look === w.look && l.form === w.form)!;
      const frames = framesOf(line.pack);
      if (frames && partFrames(partOf(w.look, w.form)!).every((f) => frames.has(f))) held.push(`${w.look} (${w.form}) waits, and pack ${line.pack} holds every frame of its part`);
    }
    expect(held).toEqual([]);
  });

  // A further picture the pack lacks is no reason to wait and no hole at play: the painter lays the first picture
  // in its place (stronger.test.ts holds that to a book without the further frames). The row names frames the
  // part holds. A PACK THAT HOLDS THEM IS NO FAULT HERE (Dec 5, 2026: a list that fails the moment the sheets'
  // builder packs the frames turns the round red on the pack, as WAITING did in T49): the row then says nothing
  // and leaves at leisure; with or without it the painter lays what the book holds.
  it('holds in FURTHER only lines whose part holds such frames and none that waits; a pack that holds them is no fault', () => {
    for (const f of FURTHER) {
      const line = LINES.find((l) => l.look === f.look && l.form === f.form);
      expect(line, f.look).toBeDefined();
      expect(WAITING.some((w) => w.look === f.look && w.form === f.form), `${f.look} waits whole: it needs no row of FURTHER`).toBe(false);
      const later = furtherOf(f.look, f.form);
      expect(later.length, `${f.look}: frames of a further picture in its part`).toBeGreaterThan(0);
      const part = partOf(f.look, f.form)!;
      expect(partFrames(part).length, `${f.look}: its first picture's frames`).toBeGreaterThan(0);
      // THE FURTHER FRAMES STAND IN THE FILE THE PACKER DOES NOT READ, all of them and no other, and part.json
      // names none: so the game's own check of the pack (tests/world/sheets/held.test.ts, passed.test.ts) holds
      // on the pack as it stands, and no byte a player cannot see is fetched.
      const aside = (furtherOfPart(part, ROOT) as { frames: { name: string }[] } | null)?.frames.map((x) => `${part}/${x.name}`) ?? [];
      expect([...later].sort(), `${f.look}: the row's frames are further.json's`).toEqual([...aside].sort());
      for (const name of partNames(part)) expect(f.is(name), `${part}/${name} stands in part.json`).toBe(false);
    }
  });

  it('reads a part whole as part.json with further.json after it, no name twice', () => {
    for (const part of Object.keys(KEYS)) {
      const names = wholeNames(part), aside = (furtherOfPart(part, ROOT) as { frames: { name: string }[] } | null)?.frames.map((x) => x.name) ?? [];
      expect(names).toEqual([...partNames(part), ...aside]);
      expect(new Set(names).size, part).toBe(names.length);
    }
  });

  it('holds in WAITING only lines of a pack on the game\'s list', () => {
    for (const w of WAITING) {
      const line = LINES.find((l) => l.look === w.look && l.form === w.form)!;
      expect(ON_DISK, `${w.look} waits for ${line.pack}`).toContain(line.pack);
    }
  });
});
