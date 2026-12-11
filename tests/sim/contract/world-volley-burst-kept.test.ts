// THE CIRCLE OF THE WILDFIRE VOLLEY'S BURST, KEPT A BURST'S OWN TIME: one sentence of the seam at `shape`
// (kit/REQUESTS.md R233, written by the lead Dec 11, 2026, 12:06 AM MT, his ct93: "The Wildfire sentence of
// your contract is free to write under R233, additive"; his ruling of Dec 10, 2026, 11:11 PM MT, mail sc203,
// on the effects' painter's ask of 10:36 PM MT). The seam said of one sort alone, R91's, that it is listed
// longer than the scene's short time; the burst's circle is a second.
// Held here: the new sentence, and that R91's own words stand as they stood. What the scene keeps is held
// by its own test (tests/scenes/level/volley-burst-kept.test.ts, the scene builder's).
// No number of the game is typed: the weapon's id is read from the catalogue.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { catalogue } from '../../../src/data/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The line the sentence stands over. */
const LINE = '  readonly shape?: string | undefined;';
/** The weapon whose evolved form bursts: the one id of the catalogue the sentence names. */
const WEAPONS = [...new Set(Object.values(catalogue).flatMap((group) => group.order).filter((id) => id.endsWith('_hatchets')))];

function sentenceOver(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf(line);
  expect(at, `${line} in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.shape: the kept circle of the Wildfire Volley\'s burst', () => {
  it('the catalogue names the weapon (the stage of this file)', () => {
    expect(WEAPONS.length).toBe(1);
  });

  it('R91\'s sort stands in its own words', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'for a short time of the scene\'s (kinds.ts, SHAPE_KEPT_S; but one sort (kit/REQUESTS.md R91): a mutation line\'s circle whose first tick is its last is listed on the very ticks a burst born on its tick is, ticksOf(LIFE_S.burst))',
      'with endAt the last tick it was in the list, keptUntil (below) the last tick the scene lists it and t 1',
    ]) expect(said, bound).toContain(bound);
  });

  it('the sentence: which circle, how long, by whose ruling, what its item says, and who tells the circle', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'A SECOND SORT is listed on those same ticks of a burst (kit/REQUESTS.md R233',
      'the lead\'s ruling of Dec 10, 2026, 11:11 PM MT',
      'the effects\' painter\'s ask of 10:36 PM MT',
      'the circle of the Wildfire Volley\'s burst',
      `a circle of ${WEAPONS[0]} in its evolved form`,
      'which the rules lay for one tick',
      'with endAt, keptUntil and t as the first sort says them',
      'Which circle of the weapon\'s that is, is the scene\'s to tell (model.ts, keptAfter)',
      'a painter reads its kept life from endAt and keptUntil and knows neither sort',
      'From the rev of the scene that keeps it; before it the circle is listed on for the short time, as any shape',
      'To undo: this sentence',
    ]) expect(said, bound).toContain(bound);
  });
});
