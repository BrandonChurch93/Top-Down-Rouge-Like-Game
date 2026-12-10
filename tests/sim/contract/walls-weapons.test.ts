// THE WALLS' SEAM, the column of the player's weapons (T53; the lead's ruling of Dec 6, 2026, 9:58 AM MT on
// the weapons' helper's list, the plan silent: "a snare's jaw is laid at a map wall's face, arrows and
// hatchets end at it, the glaive turns back (beams, swings, falcons stay; the scene cuts their picture). So
// solids.ts l.69 (a weapon of the player is stopped by none) and the SOLID_STOPS table turn"). The table
// says WHAT stops a thing of a weapon: a map's wall, and a gate as the wall; a prop and a pillar never (the
// plan's own words); a barrier by its own word alone. Which thing ends, turns back or is laid at the face
// is the weapons' own, by the helper's list.
// No number of the game is typed: every length is a setting, the plan's line is found by its words.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { PROP_CLASSES, SOLID_STOPS, solidCircle, stopsShot } from '../../../src/sim/contract/index';
import type { Barrier, Solid, SolidClass } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** Every class of the contract, by the table's own keys: tsc holds the table to SolidClass, row for row. */
const CLASSES = Object.keys(SOLID_STOPS) as SolidClass[];
const SMALL = settingNumber('prop_small_radius_L');
/** The column's name and the word that reads it, as the ruling's cut names them. */
const COLUMN = 'weapons';
const WORD = 'stopsWeapon';

const solid = (cls: SolidClass, id: number): Solid => ({ id, class: cls, shape: solidCircle(0, 0, SMALL) });
const barrier = (stopsShots: boolean): Barrier => ({
  id: CLASSES.length, class: 'barrier', shape: solidCircle(0, 0, SMALL), until: 0, owner: 'enemies', ...(stopsShots ? { stopsShots: true as const } : {}),
});
/** The table's rows read by a column's name, so that a table without the column is read as it is and not as tsc would have it. */
const column = (cls: SolidClass): unknown => (SOLID_STOPS[cls] as Readonly<Record<string, unknown>>)[COLUMN];
/** The word that reads the column, when the contract holds it. */
const stopsWeapon = (s: Solid): unknown => {
  const word = (contract as Readonly<Record<string, unknown>>)[WORD];
  return typeof word === 'function' ? (word as (solid: Solid) => boolean)(s) : undefined;
};

/** The comment that stands over a line of a file, as one run of words. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line \`${line}\` in ${file}`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The numbers of the plan's lines of a file that hold every one of these words. */
function planLines(file: string, ...words: string[]): number[] {
  return fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n')
    .map((text, i) => ({ text, line: i + 1 })).filter((row) => words.every((word) => row.text.includes(word))).map((row) => row.line);
}

describe("the walls' seam: what stops a thing of the player's weapon", () => {
  it('the table holds the column for every class, a yes or a no', () => {
    expect(CLASSES.map((cls) => [cls, typeof column(cls)])).toEqual(CLASSES.map((cls) => [cls, 'boolean']));
  });

  it("a map's wall stops it, and a gate reads as the wall", () => {
    expect(column('wall')).toBe(true);
    expect(column('gate')).toBe(column('wall'));
    expect(SOLID_STOPS.gate).toEqual(SOLID_STOPS.wall);
  });

  it("a prop and a pillar never stop it: the plan's own words, and the contract names their line", () => {
    for (const cls of [...PROP_CLASSES, 'pillar'] as const) expect([cls, column(cls)]).toEqual([cls, false]);
    const line = planLines('game-plan/BALANCE-feel.md', 'never block shots, danger marks, player weapons, or flyers');
    expect(line.length, "the plan's line of what a prop never blocks").toBe(1);
    expect(sentenceOver('src/sim/contract/solids.ts', 'export const SOLID_STOPS = ')).toContain(`BALANCE-feel.md l.${line[0]}, "never block shots, danger marks, player weapons, or flyers"`);
  });

  it('a barrier stops it by its own word alone, the word that stops a shot: the table says no', () => {
    expect(column('barrier')).toBe(false);
    expect(stopsWeapon(barrier(true))).toBe(true);
    expect(stopsWeapon(barrier(false))).toBe(false);
    expect(stopsWeapon(barrier(true))).toBe(stopsShot(barrier(true)));
  });

  it('stopsWeapon reads the table for every class but a barrier', () => {
    for (const [id, cls] of CLASSES.entries()) {
      if (cls !== 'barrier') expect([cls, stopsWeapon(solid(cls, id))]).toEqual([cls, column(cls)]);
    }
    expect(CLASSES.some((cls) => column(cls) === true)).toBe(true);
    expect(CLASSES.some((cls) => column(cls) === false)).toBe(true);
  });

  it("the contract's sentence says the ruling with its date and no longer that a weapon is stopped by none", () => {
    const said = sentenceOver('src/sim/contract/solids.ts', 'export const SOLID_STOPS = ');
    for (const bound of [
      'the lead\'s ruling of Dec 6, 2026, 9:58 AM MT',
      'the plan is silent',
      'a map\'s wall, and a gate as the wall',
      'a barrier by its own word alone (Barrier.stopsShots)',
      'stopsWeapon',
      // The weapons' helper's list, as he sent it (Dec 6, 2026, 10:30 AM MT), word for word.
      'by the weapons\' helper\'s list as he sent it (Dec 6, 2026, 10:30 AM MT)',
      '(1) a Rune Stone turns at the wall\'s inner face, its rim on it',
      '(2) an arrow of the Longbow or of The Wild Hunt and a Cinder Hatchet end where the shot\'s MIDDLE meets the face',
      '(3) a Rime Glaive on its way out turns back there',
      '(4) a snare of the Iron Snares or the Stormward Snares that would lie past the face is laid at it, its trigger circle\'s rim inside',
      'A gate is the wall to each. No place is excepted.',
      'Every other weapon (a beam, a swing, what the knight carries, what falls from above, a falcon) reads no wall',
      'A prop and a boss\'s ring stop none of them',
    ]) expect(said, bound).toContain(bound);
    expect(said).not.toContain('A weapon of the player is stopped by none');
  });
});
