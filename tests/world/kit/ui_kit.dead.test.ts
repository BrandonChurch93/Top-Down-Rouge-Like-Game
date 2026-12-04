// KIT 9 (the lead's order of Dec 3, 2026, 1:31 PM MT): the standing check of the kit's dead plates. A plate
// painted in the off state already is drawn whole with the dead label's ink on it. The screens' test
// (tests/ui/compose-dead.test.ts) measures that ink on a PNG and leaves a WebP to the kit's own measure: this
// one, pipeline/art/ui_kit.contrast.mjs `--dead`, by the same rule (the plate's middle row between its caps,
// every whole pixel). The record assets-src/ui-kit/dead.json holds each plate's sha256, so a WebP is held on a
// machine with no Pillow too. No number of the game is typed here: the floor is rules.json's by name.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';
import { DEAD, coloursOf, deadFaults, deadPlates, deadRow, ratio } from '../../../pipeline/art/ui_kit.contrast.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every
 * suite of the kit's tests names it. */
const READS_MS = 60_000;

type Row = { file: string; sha256: string; size: [number, number]; caps: [number, number]; row?: number; pixels?: number; least: number | null; middle?: number; most?: number; why?: string };
type Dead = { state: string; treatment: string; ink: string | null; floor: number; rule: string; rows: Record<string, Row>; not_measured: { part: string; why: string }[] };

const made = build(ROOT);
const files = made.files as Map<string, Uint8Array>;
const parts = (made.register as { parts: Record<string, { file: string; caps?: [number, number]; painted_as?: string }> }).parts;
const live = deadPlates(ROOT, made) as Dead;
const record = JSON.parse(readFileSync(join(ROOT, SRC, DEAD), 'utf8')) as Dead;
const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, { painted_as?: string; kind?: string }>;
const rules = JSON.parse(readFileSync(join(ROOT, 'src/data/ui/rules.json'), 'utf8')) as { contrast: { disabled: number } };
const styles = JSON.parse(readFileSync(join(ROOT, 'src/data/ui/styles.json'), 'utf8')) as { states: Record<string, { label?: string }>; treatments: Record<string, { color?: string }> };
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

describe('the dead label\'s ink on the kit\'s dead plates', { timeout: READS_MS }, () => {
  it('measures every plate of the register the record calls painted as the off state, and no other', () => {
    const painted = Object.keys(parts).filter((name) => kit[name]?.painted_as === live.state).sort();
    expect(painted.length).toBeGreaterThan(1);
    expect(Object.keys(live.rows).sort()).toEqual(painted);
    expect(Object.keys(record.rows).sort()).toEqual(painted);
    // A WebP is among them: the plate the screens' test leaves to this one.
    expect(painted.some((name) => parts[name]!.file.endsWith('.webp'))).toBe(true);
    // A dead plate with no picture is named, not passed over.
    const byCode = Object.entries(kit).filter(([, row]) => row.painted_as === live.state && row.kind !== 'plate').map(([name]) => name).sort();
    expect(record.not_measured.map((n) => n.part).sort()).toEqual(byCode);
  });

  it('KIT 10: the register\'s row of a picture says `painted_as` where the record does, the same word, and nowhere else', () => {
    // The lead's yes of Dec 3, 2026, 2:01 PM MT; the screens' painter reads the word of the row (its agent, 2:03 PM MT).
    const said = Object.keys(parts).filter((name) => parts[name]!.painted_as !== undefined).sort();
    expect(said).toEqual(Object.keys(parts).filter((name) => kit[name]?.painted_as !== undefined).sort());
    expect(said).toEqual(Object.keys(live.rows).sort());
    for (const name of said) expect(parts[name]!.painted_as, name).toBe(kit[name]!.painted_as);
    // A state of the styles, by name: the one whose label's ink the plates are measured with.
    for (const name of said) expect(Object.keys(styles.states), name).toContain(parts[name]!.painted_as);
  });

  it('holds the record to the files, the ink and the floor as they stand, and every plate at the floor or more', () => {
    expect(deadFaults(live, record)).toEqual([]);
    expect(record.floor).toBe(rules.contrast.disabled);
    expect(record.ink).toBe(styles.treatments[styles.states[record.state]!.label!]!.color!.toLowerCase());
    for (const [name, row] of Object.entries(record.rows)) {
      expect(row.sha256, name).toBe(sha(files.get(row.file)!));
      expect(row.caps, name).toEqual(parts[name]!.caps);
      expect(row.pixels!, name).toBeGreaterThan(0);
      expect(row.least!, name).toBeGreaterThanOrEqual(record.floor);
      expect(row.least!, name).toBeLessThanOrEqual(row.middle!);
      expect(row.middle!, name).toBeLessThanOrEqual(row.most!);
    }
  });

  it('measures here what the record holds: a PNG always, a WebP where Pillow is on the machine', () => {
    const here = Object.entries(live.rows).filter(([, row]) => row.least !== null);
    expect(here.some(([, row]) => row.file.endsWith('.png'))).toBe(true);
    for (const [name, row] of here) {
      expect(row.pixels, name).toBe(record.rows[name]!.pixels);
      expect(row.least!, name).toBeCloseTo(record.rows[name]!.least!, 2);
      expect(row.most!, name).toBeCloseTo(record.rows[name]!.most!, 2);
    }
    for (const [name, row] of Object.entries(live.rows)) if (row.least === null) console.log(`ui kit dead plates: ${name} not measured here (${row.why}); held by the record's sha256`);
  });

  it('RED CONTROL: a plate the ink does not read on, other bytes, another ink, a plate with no row', () => {
    const ink = coloursOf(record.ink!)[0]!;
    // The measure itself: a made plate of the ink's own colour reads 1 to 1; its caps and its clear pixels are left out.
    const width = 6, height = 3;
    const data = new Uint8Array(width * height * 4);
    for (let x = 0; x < width; x++) data.set([...ink, x === 2 ? 0 : 255], (1 * width + x) * 4);
    const flat = deadRow({ width, height, data }, [1, 1], ink) as { row: number; pixels: number; least: number; most: number };
    expect(flat).toMatchObject({ row: 1, pixels: 3, least: 1, most: 1 });
    expect(ratio(ink, [0, 0, 0])).toBeGreaterThan(record.floor);
    const [name] = Object.keys(record.rows) as [string];
    // A record that says the ink does not read.
    const low = copy(record); low.rows[name]!.least = flat.least;
    expect(deadFaults({ ...live, rows: { ...live.rows, [name]: { ...live.rows[name]!, least: null } } }, low).some((f) => f.startsWith(`${name}: the dead ink reads`))).toBe(true);
    // A picture that is not the one measured.
    const other = copy(record); other.rows[name]!.sha256 = sha(new Uint8Array([1]));
    expect(deadFaults(live, other)).toEqual([`${name}: ${record.rows[name]!.file} is not the file the record measured (sha256)`]);
    // Another ink, another floor.
    expect(deadFaults({ ...live, ink: '#000000' }, record).some((f) => f.startsWith('the dead label\'s ink is #000000'))).toBe(true);
    expect(deadFaults({ ...live, floor: record.rows[name]!.most! + 1 }, record).some((f) => f.startsWith(`${name}: the dead ink reads`))).toBe(true);
    // A plate with no row, a row with no plate, no record, and a measure that is not the record's.
    const less = copy(record); delete less.rows[name];
    expect(deadFaults(live, less)).toEqual([`${name}: a plate painted as ${live.state} with no row of the record`]);
    expect(deadFaults({ ...live, rows: {} }, record).length).toBeGreaterThan(1);
    expect(deadFaults(live, null).length).toBe(1);
    const moved = copy(record); moved.rows[name]!.least = moved.rows[name]!.least! - 1;
    const png = Object.keys(live.rows).find((n) => live.rows[n]!.least !== null && n === name);
    if (png !== undefined) expect(deadFaults(live, moved).some((f) => f.startsWith(`${name}: measured here`))).toBe(true);
  });
});
