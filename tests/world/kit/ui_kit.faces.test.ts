// KIT 53: THE PAINTED FACE OF A LABEL PLATE, the words `face`, `face_air` and `band` of the register.
//
// The lead's rule of a word in its box (Dec 6, 2026, 1:50 AM MT): "a word alone on a label plate stands in the
// middle of the plate's PAINTED FACE ... across the ink ends equally far from the face's painted ends or the
// nearest painted thing". His word of 2:02 AM MT: a fault of lay is cured by a rule of the composer (the third
// screens helper's code), and the kit's for such a row are the red test that measures the painted still
// (ui_kit.lay.test.ts) and "the rows of the painted faces". The third screens helper asked the band's box of the
// head plate in the picture's own px (his mail of 12:27 AM MT).
//
// assets-src/ui-kit/faces/make.py measures each face on the picture the kit ships and writes faces/faces.json;
// pipeline/art/ui_kit.mjs lays it on the register's row. Held here: that every asked row is measured and is a row
// of the register; that each was measured on the very bytes the kit ships; that the register says what the table
// says, px IN from the picture's four sides, leaving a room inside the picture between the plate's caps' outer
// ends; that a tab and a button say their air and the head plate its band; that the taller name plate's face
// holds its name's room across; and that a build given other pictures than the kit ships lays no face.
// That the numbers are the picture's own is held by `python3 assets-src/ui-kit/faces/make.py --check`, which is
// in the kit's list of checks before every hand-in (it reads WebP and PNG; this file decodes none).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FACES, FACE_KEYS, ROOT, build, facesOf } from '../../../pipeline/art/ui_kit.mjs';
import { beforeFaces } from '../../../pipeline/art/ui_kit.faces.mjs';

/** Every test of this file reads the built kit or a carried file: a named limit of its own in ms (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes pictures;
 * none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Box = [number, number, number, number];
type Face = { file: string; sha256: string; size: [number, number]; face: Box; air?: number; band?: Box };
type Row = { file: string; size: [number, number]; kind: string; caps?: [number, number]; face?: Box; face_air?: number; band?: Box; name_words?: { name: Box }; trimmed?: { short?: number } };
type Built = { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };

const SRC = 'assets-src/ui-kit';
const SIDES = 4;
/** The rows whose word keeps an air from the face's ends (a tab, a button), and the row that says a band. */
const AIRED = /^(tab|button)\b/;
const BANDED = 'header.plate';
/** The taller name plate: its face and its name's room are two measures of one picture. */
const TALL = 'plate.boss_name.tall';

const table = JSON.parse(readFileSync(join(ROOT, SRC, FACES), 'utf8')) as { asked: Record<string, { air?: number; band?: boolean }>; rows: Record<string, Face> };
/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const made = build(ROOT, { lossless: false }) as Built;
const parts = made.register.parts;
/** The kit with no trim laid (KIT 167): the size a picture has WHOLE, where it ships with a short run (pipeline/art/ui_kit.trim.mjs, `SHORT`). */
const wholeParts = (build(ROOT, { lossless: false, trim: {} }) as Built).register.parts;

describe('the painted faces of the label plates (KIT 53)', { timeout: READS_MS }, () => {
  it('measures every asked row, and each is a row of the register built without a fault', () => {
    expect(made.faults).toEqual([]);
    expect(Object.keys(table.asked).length).toBeGreaterThan(0);
    expect(Object.keys(table.rows).sort()).toEqual(Object.keys(table.asked).sort());
    expect(Object.keys(facesOf(ROOT)).sort()).toEqual(Object.keys(table.rows).sort());
    for (const name of Object.keys(table.rows)) expect(parts[name], name).toBeDefined();
  });

  it('measured each face on the very bytes the kit ships', () => {
    for (const [name, row] of Object.entries(table.rows)) {
      expect(Object.keys(row).filter((k) => !FACE_KEYS.includes(k)), name).toEqual([]);
      expect(row.file, name).toBe(parts[name]!.file);
      expect(row.size, name).toEqual(parts[name]!.size);
      const bytes = made.files.get(row.file);
      expect(bytes, `${name}: ${row.file}`).toBeDefined();
      expect(createHash('sha256').update(bytes!).digest('hex'), `${name}: ${row.file} is not the picture its face was measured on (run python3 ${SRC}/faces/make.py)`).toBe(row.sha256);
    }
  });

  it('says on the register\'s row what the table says: px in from the four sides, a room inside the picture', () => {
    for (const [name, row] of Object.entries(table.rows)) {
      const part = parts[name]!;
      expect(part.face, name).toEqual(row.face);
      expect(part.face!.length, name).toBe(SIDES);
      const [left, top, right, bottom] = part.face!;
      const [w, h] = part.size;
      for (const n of part.face!) expect(Number.isInteger(n) && n > 0, `${name}: ${n}`).toBe(true);
      // A room is left, wider than it is high (a label plate), and it lies inside the picture. (KIT 167: a plate
      // shipped with a short run is a label plate by the picture it was WHOLE, its room there wider than high; as
      // it ships its room is its run's px and what of its caps the face reaches into, and the painter draws the
      // run out along every box it lays. The face's four are px IN from the sides, so they hold at any run.)
      const short = part.trimmed?.short !== undefined;
      expect((short ? wholeParts[name]!.size[0] : w) - left - right, name).toBeGreaterThan(h - top - bottom);
      expect(w - left - right, name).toBeGreaterThan(0);
      expect(h - top - bottom, name).toBeGreaterThan(0);
      // The two ends lie in the plate's caps or at their inner ends: the face of a plate drawn longer grows with its run.
      expect(part.kind, name).toBe('plate');
      expect(left, name).toBeLessThanOrEqual(part.caps![0] + part.size[1]);
      expect(right, name).toBeLessThanOrEqual(part.caps![1] + part.size[1]);
    }
    // No other row of the register says a face.
    expect(Object.keys(parts).filter((n) => parts[n]!.face !== undefined).sort()).toEqual(Object.keys(table.rows).sort());
  });

  it('gives a tab and a button their air, a share of the face\'s own height, and no other row one', () => {
    for (const [name, ask] of Object.entries(table.asked)) {
      expect(ask.air !== undefined, name).toBe(AIRED.test(name));
      expect(parts[name]!.face_air, name).toBe(ask.air);
      if (ask.air !== undefined) { expect(ask.air, name).toBeGreaterThan(0); expect(ask.air, name).toBeLessThan(1); }
    }
    // One plate, one air: a state's picture says what its plate says.
    for (const name of Object.keys(table.asked)) for (const other of Object.keys(table.asked)) if (other.startsWith(`${name}.`)) expect(parts[other]!.face_air, `${other} of ${name}`).toBe(parts[name]!.face_air);
  });

  it('gives the head plate its band, the face as a box of the picture, and no other row one', () => {
    expect(Object.keys(parts).filter((n) => parts[n]!.band !== undefined)).toEqual([BANDED]);
    const part = parts[BANDED]!;
    const [left, top, right, bottom] = part.face!;
    expect(part.band).toEqual([left, top, part.size[0] - left - right, part.size[1] - top - bottom]);
  });

  it('holds the taller name plate\'s room of the name inside its face across', () => {
    const part = parts[TALL]!;
    expect(part.name_words?.name, TALL).toBeDefined();
    // The name's room stands no nearer the picture's sides than the face's ends do (the studs' inner ends).
    expect(part.name_words!.name[0], TALL).toBeGreaterThanOrEqual(part.face![0]);
    expect(part.name_words!.name[2], TALL).toBeGreaterThanOrEqual(part.face![2]);
    // Up and down the room may reach the face's ends (two lines at the name's full size), never past them.
    expect(part.name_words!.name[1], TALL).toBeGreaterThanOrEqual(part.face![1]);
    expect(part.name_words!.name[3], TALL).toBeGreaterThanOrEqual(part.face![3]);
  });

  // T52, THE LOCK OF A FACED PICTURE CUT AGAIN (found Dec 6, 2026, at the scratch join of the chest's lays: the
  // iron strip was asked 1.2453 times its cut). The kit refuses to ship while faces.json names another size than
  // the picture's (rightly: a face of the old cut on the new one is a wrong face), and faces/make.py measured on
  // the SHIPPED folder, which the kit had refused to write: neither could go first. The cure: the faces are
  // measured on the pictures of the build GIVEN NO FACES (pipeline/art/ui_kit.faces.mjs), which are the very
  // bytes the kit ships and are made whether or not faces.json holds.
  it('refuses to ship a picture whose face was measured at another size, and still gives the measure its pictures (T52)', () => {
    const name = Object.keys(table.rows)[0]!;
    const stale = structuredClone(table.rows);
    stale[name]!.size = [stale[name]!.size[0] + 1, stale[name]!.size[1]];
    // The refusal stands.
    const locked = build(ROOT, { faces: stale }) as Built;
    expect(locked.faults.filter((f) => f.startsWith(`${name}: `) && f.includes(FACES)).length, locked.faults.join('; ')).toBe(1);
    // The measure's pictures do not wait on the table: with the same stale table on the disk's place, no fault, and the bytes the kit ships.
    const before = beforeFaces(ROOT) as { faults: string[]; parts: Record<string, { file: string; size: [number, number]; caps: [number, number] }>; files: Map<string, Uint8Array> };
    expect(before.faults).toEqual([]);
    expect(Object.keys(before.parts).sort()).toEqual(Object.keys(table.asked).sort());
    for (const [asked, part] of Object.entries(before.parts)) {
      expect(part.file, asked).toBe(parts[asked]!.file);
      expect(part.size, asked).toEqual(parts[asked]!.size);
      expect(part.caps, asked).toEqual(parts[asked]!.caps);
      expect(Buffer.from(before.files.get(part.file)!).equals(Buffer.from(made.files.get(part.file)!)), `${asked}: ${part.file}`).toBe(true);
    }
    expect([...before.files.keys()].sort()).toEqual([...new Set(Object.values(before.parts).map((p) => p.file))].sort());
    // And the measuring script reads them there: it names the helper, and no folder of the shipped pack.
    const script = readFileSync(join(ROOT, SRC, 'faces/make.py'), 'utf8');
    expect(script).toContain('pipeline/art/ui_kit.faces.mjs');
    expect(script).not.toMatch(/['"]public['"]/);
  });

  it('lays no face in a build given other pictures than the kit ships', () => {
    const other = build(ROOT, { trim: {} }) as Built;
    expect(Object.keys(other.register.parts).filter((n) => other.register.parts[n]!.face !== undefined || other.register.parts[n]!.band !== undefined || other.register.parts[n]!.face_air !== undefined)).toEqual([]);
  });
});
