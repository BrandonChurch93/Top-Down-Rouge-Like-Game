// THE SHAPE OF A BIRD THAT WAITS, AS A TEST NAMES IT (the keeper's row O2951, its first thing; the PICK of
// src/sim/weapons/storm_falcons.ts at the line that lays it; held in falcons_perch_shape.test.ts).
//
// WHY THIS FILE: five tests of this folder hold a CLOSED list of what a flock says (dive_tell.test.ts,
// contract3.test.ts, launch_values_landed.test.ts, shape_what.test.ts, the_wild_hunt_mark.test.ts). The
// waiting shape is one thing more that a flock says. Each of the five names it here, by ONE rule, so that
// nothing but a waiting bird's shape is let by: a shape that says the word in another phase, of another
// kind, or of another weapon is no waiting shape and falls under the test's old expects.
// No number of the game is typed: the counts are read from the data.
import { settingNumber } from '../../../src/data/index';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { checkRows, rowSetting } from './helper';

/** The weapons that hold a flock (storm_falcons.ts, `flock`; the_wild_hunt.ts calls it). Names. */
export const FLOCK_IDS: readonly string[] = ['storm_falcons', 'the_wild_hunt'];
/** The word of a waiting shape: the bird's number among the flock, from nought, and the flock's count. */
export const WAIT_WORD = /^perch (\d+) of (\d+)$/;
/** The places of the two numbers in a match of WAIT_WORD. No number of the game. */
const BIRD_AT = 1;
const COUNT_AT = 2;

export interface Wait { shape: WeaponShape; bird: number; of: number }

/** The waiting bird a shape is, or nothing: a circle of a flock, in the phase `armed`, that says the word. */
export function waitOf(shape: WeaponShape): Wait | undefined {
  if (!FLOCK_IDS.includes(shape.weapon) || shape.phase !== 'armed' || shape.shape.kind !== 'circle') return undefined;
  const m = WAIT_WORD.exec(shape.what ?? '');
  return m ? { shape, bird: Number(m[BIRD_AT]), of: Number(m[COUNT_AT]) } : undefined;
}
export const isWait = (shape: WeaponShape): boolean => waitOf(shape) !== undefined;

/** Every word a waiting bird can say by the data, as `<weapon> <word>`: each row of the Falcons' check and The Wild Hunt. */
export function waitWords(): string[] {
  const out = new Set<string>();
  const add = (weapon: string, count: number): void => {
    for (let bird = 0; bird < count; bird++) out.add(`${weapon} perch ${bird} of ${count}`);
  };
  for (const r of checkRows('storm_falcons')) add('storm_falcons', rowSetting('w_falcons_count', r));
  add('the_wild_hunt', settingNumber('f_wildhunt_falcons'));
  return [...out];
}
