// THE HEIGHT OF A PLATE THAT HOLDS A WORD, IN ITS WORD'S SIZE: THE FIGURE THE KIT NAMES (KIT 64).
//
// The lead's row of Dec 6, 2026, 6:41 AM MT ("ESCAPING" on the computer: "the capitals stand on the lit face's first
// row and the ink fills the face, 0 clear rows: no line of words cures it, the plate is too low for its words.
// Yours: a plate one step taller or the words one step smaller, your pick") and his rulings of 7:21 AM MT: "YES,
// the strip at 2 times its word's size, its top edge kept" and "YES, way (i). One named figure, words_tall, on the
// row bar.escape.track; the third helper's composer reads it. You write the figure, its row's test and the pick
// line; the reading in the composer is the third helper's file and his commit ... No bare number in either file."
//
// The kit paints nothing new for it: the strip's picture is a plate with a run, laid at any height. The kit NAMES
// the figure, once (pipeline/art/ui_kit.mjs, WORDS_TALL), and carries it to the two places a reader finds it:
// assets-src/ui-kit/kit.json (`rules.words_tall`, written by --take) and the row of the register the game reads
// (`words_tall` on the part's row). This file holds that the three are one. THE RED ROW of what the eye sees is row
// (r) of tests/world/kit/ui_kit.lay.test.ts, measured on the painted still, an expected failure until the
// composer's rule stands. No figure is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit or a carried file: a named limit of its own in ms, not the runner's
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
const { ROOT, SRC, build } = kitScript;
type Tall = { rows: Record<string, number>; says: string };
type Parts = Record<string, { words_tall?: number; kind?: string }>;
const named = (kitScript as { WORDS_TALL?: Tall }).WORDS_TALL;
const fault = (kitScript as { wordsTallFault?: (rules: unknown, rows: unknown) => string | null }).wordsTallFault;
const made = build(ROOT) as { register: { parts: Parts }; files: Map<string, Uint8Array>; faults: string[] };
const json = <T>(path: string): T => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as T;
/** The rows of a register that say the word, each with its figure. */
const said = (parts: Parts): Record<string, number> => Object.fromEntries(Object.entries(parts).filter(([, row]) => row.words_tall !== undefined).map(([name, row]) => [name, row.words_tall!]));

describe('the height of a plate that holds a word, in its word\'s size', { timeout: READS_MS }, () => {
  it('the kit names it once, a row a figure: more than one size of the word, and says whose rule it is', () => {
    expect(named, 'pipeline/art/ui_kit.mjs exports WORDS_TALL').toBeDefined();
    expect(Object.keys(named!.rows).length).toBeGreaterThan(0);
    for (const [row, times] of Object.entries(named!.rows)) expect(Number.isFinite(times) && times > 1, `${row}: ${times} times its word's size`).toBe(true);
    expect(named!.says).toContain('the composer');
    expect(named!.says).toContain('top edge');
  });

  it('kit.json holds it by name (`rules.words_tall`), as the take writes it', () => {
    expect(named, 'pipeline/art/ui_kit.mjs exports WORDS_TALL').toBeDefined();
    expect(json<{ rules?: { words_tall?: Tall } }>(`${SRC}/kit.json`).rules?.words_tall, `${SRC}/kit.json (run pipeline/art/ui_kit.mjs --take)`).toEqual(named);
  });

  it('the register carries the figure on the row of each named plate and on no other: built, and as it ships under public/', () => {
    expect(named, 'pipeline/art/ui_kit.mjs exports WORDS_TALL').toBeDefined();
    expect(made.faults).toEqual([]);
    expect(said(made.register.parts)).toEqual(named!.rows);
    expect(said(json<{ parts: Parts }>('public/assets/ui/kit/register.json').parts), 'public/assets/ui/kit/register.json (run pipeline/art/ui_kit.mjs)').toEqual(named!.rows);
    expect(said((JSON.parse(Buffer.from(made.files.get('kit/register.json')!).toString('utf8')) as { parts: Parts }).parts)).toEqual(named!.rows);
    for (const row of Object.keys(named!.rows)) expect(made.register.parts[row]?.kind, `${row} is a plate`).toBe('plate');
  });

  it('a build whose kit.json holds another figure, or none, or that names a row the kit does not hold, is a fault by name', () => {
    expect(fault, 'pipeline/art/ui_kit.mjs exports wordsTallFault').toBeDefined();
    const rows = Object.fromEntries(Object.keys(named!.rows).map((row) => [row, {}]));
    const [first, times] = Object.entries(named!.rows)[0]!;
    expect(fault!({}, rows)).toMatch(/words_tall/);
    expect(fault!({ words_tall: { ...named!, rows: { ...named!.rows, [first]: times + 1 } } }, rows)).toMatch(/--take/);
    expect(fault!({ words_tall: named }, {})).toContain(first);
    expect(fault!({ words_tall: named }, rows)).toBeNull();
  });
});
