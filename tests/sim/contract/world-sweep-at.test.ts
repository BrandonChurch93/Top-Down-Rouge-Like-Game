// THE WING SWEEP IN THE CONTRACT: `sweepAt` ON THE RIDER'S ITEM AND THE LIGHT OF THE SWEEP AT `shape` (the
// scene's builder's words of Dec 7, 2026, 6:27 AM MT, whole in his own words; the lead's two rows of Dec 7,
// 5:29 AM MT as the scene's builder hands them on: "contracts/world.ts is the contract builder's pen: mail
// him the words you need". src/contracts/world.ts is the lead's, lent by name). One field more on WorldItem
// beside `hitAt`, its sentence among the rider's moments, and the sentence of the sweep's light at `shape`,
// before WHILE THE WORLD STANDS. Held here are the contract's words and the field; that the scene tells the
// tick and lists the light so is the scene's builder's to hold (tests/scenes/level/wing-sweep.test.ts), and
// what the knight's wing does with it is its painter's (tests/world/rider/wing.test.ts).
// No number is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The field, as a key of the contract's item: tsc holds that it is one. */
const SWEEP_AT: keyof WorldItem = 'sweepAt';
/** The field as it is written, and the field it stands beside. */
const FIELD = `readonly ${SWEEP_AT}?: number | undefined;`;
const BESIDE = 'readonly hitAt?: number | undefined;';
/** Where the sentence of the standing world opens at `shape`. */
const STANDS = 'WHILE THE WORLD STANDS';
/** One line on: a count of the test, no number of the game. */
const ONE_ON = [BESIDE].length;

const seam = (): string => fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');

/** A comment as one run of words: its stars, its code marks and its line ends taken out. */
function words(comment: string): string {
  return comment.replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The comment over the rider's moments: from its opening to the field `hitAt`. */
function ridersSentence(): string {
  const text = seam();
  const at = text.indexOf(BESIDE);
  expect(at, 'the field hitAt of WorldItem').toBeGreaterThan(-1);
  return words(text.slice(text.lastIndexOf('/**', at), at));
}

/** The comment at `shape`, from its opening to the sentence of the standing world. */
function shapesSentence(): string {
  const text = seam();
  const at = text.indexOf(STANDS);
  expect(at, 'the sentence of the standing world at shape').toBeGreaterThan(-1);
  return words(text.slice(text.lastIndexOf('/**', at), at));
}

describe('WorldItem.sweepAt: the tick of the knight\'s last wing sweep, and the light of the sweep at shape', () => {
  it('the field stands once, the line after hitAt', () => {
    const lines = seam().split('\n').map((l) => l.trim());
    expect(lines.filter((l) => l === FIELD)).toEqual([FIELD]);
    expect(lines[lines.indexOf(BESIDE) + ONE_ON]).toBe(FIELD);
  });

  it('the rider\'s sentence says what tick it is, what a sweep is, when it is absent, that it runs out with the gate, and that it is told under every word of Flashing', () => {
    const said = ridersSentence();
    for (const bound of [
      'sweepAt (the lead\'s row of Dec 7, 2026, 5:29 AM MT; the knight\'s painter\'s name): the tick of his last sweep of the Wings of Light, a tick as hitAt is',
      'the tick of the last rules\' event weaponFired whose weapon is mutation_holy on a tick on which the rules list a box of that look begun on that tick',
      '(the line fires at the Radiant Glory\'s flash too, which lays circles and is no sweep)',
      'absent before the first',
      'earlier by the gate\'s ticks the world has stood since it, as its light\'s ticks are (see shape), so that sink.now less it is the sweep\'s age on the scene\'s clock',
      'Told under every word of Flashing.',
    ]) expect(said, bound).toContain(bound);
  });

  it('the sentence at shape says when the two boxes are listed, how each is laid, its words, its layer, how it runs out, and that under reduced and off nothing of it is listed', () => {
    const said = shapesSentence();
    for (const bound of [
      'THE LIGHT OF THE WING SWEEP (the lead\'s row of Dec 7, 2026, 5:29 AM MT): with Flashing on, the two boxes of the look mutation_holy are not kept as every shape of one tick is',
      'from the sweep\'s tick (the rider\'s sweepAt) they are listed on every step before the knight\'s wing begins to close',
      '(the steps of the rider\'s cue of the wing less its closing share, read from the rider\'s rig: kinds.ts, wingOpenSteps)',
      'each listed where the rules laid it on the sweep\'s tick, from the knight\'s place and way of that tick, the same on every picture of that life, as long and as wide as the rules laid it',
      'the rules\' id, form and value; state live; stateSince the sweep\'s tick, until the step the wing begins to close, on which it is listed no more, t the share of that life gone (0 on the sweep\'s tick, under 1 on its last picture); endAt and keptUntil absent',
      'It lies on the ground under the danger marks and is not of the ground looks\' capped layer',
      'It runs out on the gate\'s ticks where the world stands: stateSince and until are then earlier by the gate\'s ticks the world has stood since the sweep, as sweepAt is',
      'Under Flashing reduced and off nothing of this is listed: the boxes are given as every shape of one tick',
    ]) expect(said, bound).toContain(bound);
  });

  it('the words that stood before stand on: a kept shape\'s sentence, and the rider\'s hitAt and since', () => {
    expect(shapesSentence()).toContain('endAt is absent while it is in the list. liveAt is absent.');
    const said = ridersSentence();
    expect(said).toContain('hitAt, the tick of his last hit, absent where he was never hit');
    expect(said).toContain('since, the tick his facing last changed, absent while it has not');
  });
});
