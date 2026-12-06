// The poses a second of a regular's walk, by its gait: the plan's `regular_move_pose_rate_per_s`
// (views.regularMovePoseRate, reader regularMovePoseRatePerS(gait)). The plan gives the name in code marks in a
// cell of the table of clips (game-plan/ENEMIES-behaviours.md, the row Move) with one rate a gait; the bodies
// read it out of the cell's words by a pattern of their own (row O1448 of the map: "no view of the data is
// asked for it"). Here it has a name of the data. Every expected value is read from the made data, its record
// and the plan's own line; none is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { regularMovePoseRatePerS, views } from '../../src/data/index';
import type { MoveGait } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and a
// file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface Record_ { file: string; line: number; how: string; where: string; row: string; column: string; words: string }
const prov = (viewsProvenance as unknown as { regularMovePoseRate: Record_ }).regularMovePoseRate;
const view = views.regularMovePoseRate;
const lineOf = (file: string, line: number): string => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n')[line - 1]!;

describe('the poses a second of a regular\'s walk, by its gait', () => {
  it('stands on the plan\'s own line under the plan\'s own name, a rate a gait, in the words the record keeps', () => {
    const line = lineOf(prov.file, prov.line);
    expect(line.includes('`' + view.name + '`'), 'the name in code marks').toBe(true);
    expect(line.includes(prov.words), 'the words of the record').toBe(true);
    expect(prov.words.startsWith('`' + view.name + '`')).toBe(true);
    expect(line.startsWith(`| ${view.row} |`), 'the row of the table').toBe(true);
    expect(view.order.length).toBeGreaterThan(1);
    expect(Object.keys(view.perS).sort()).toEqual([...view.order].sort());
    // each rate stands before its gait in the words, in the order of the view, and the unit after the first
    let at = 0;
    for (const [i, gait] of view.order.entries()) {
      const said = i === 0 ? `${view.perS[gait]} ${view.unit} ${gait}` : `${view.perS[gait]} ${gait}`;
      const found = prov.words.indexOf(said, at);
      expect(found, `"${said}" after place ${at} of "${prov.words}"`).toBeGreaterThanOrEqual(at);
      at = found + said.length;
      expect(regularMovePoseRatePerS(gait), gait).toBe(view.perS[gait]);
      expect(view.perS[gait], gait).toBeGreaterThan(0);
    }
    expect(prov.how).toBeTruthy();
    console.log(`regular move pose rate: ${view.order.map((g) => `${g} ${view.perS[g]}`).join(', ')} ${view.unit} (${prov.file} line ${prov.line}, row ${view.row}, column ${view.column})`);
  }, READS_MADE_DATA_MS);

  it('is a gait of the Bestiary\'s speed words each, and a faster gait steps its poses no slower', () => {
    // the speed words of the Bestiary's entries (views.bestiaryClasses) are the gaits in capitals
    const speeds = new Set(Object.values(views.bestiaryClasses.entries).map((e) => e.speed));
    for (const gait of view.order) expect(speeds.has(gait.toUpperCase()), gait).toBe(true);
    for (const speed of speeds) expect(view.order.map((g) => g.toUpperCase()), speed).toContain(speed);
    const rates = view.order.map((g) => view.perS[g]);
    expect([...rates].sort((a, b) => a - b), 'the row writes the gaits from the slowest').toEqual(rates);
  }, READS_MADE_DATA_MS);

  it('throws for a gait the row does not name', () => {
    expect(() => regularMovePoseRatePerS(view.order.join('+') as MoveGait)).toThrow();
  }, READS_MADE_DATA_MS);
});
