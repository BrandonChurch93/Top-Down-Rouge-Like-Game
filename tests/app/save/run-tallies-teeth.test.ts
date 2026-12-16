// THE GUARD OF tests/app/save/run-tallies.test.ts (the lead's word of Dec 13, 2026: the sweep of the teeth of a seat's
// own tests, each sweep a head of tests alone). That file asks what the record's reader refuses: "a count of every
// kill that is no whole count of one or more is a record that does not read whole", and so a list with nothing in
// it. What no test of it asks of the record's WRITER by itself: that it writes neither. The page tells the save its
// count as it stands at every checkpoint, a count of nought and lists with nothing in them among them (src/app/
// core.ts, `slay`); a record written with either would be one the same build refuses to take up. game-plan/
// GAME-PLAN-exact-rules.md, H2: "An interrupted write keeps the last valid commit"; H4: "Resume restores the saved
// wave clock, health, build, position, facing, XP and gold". The door (`counted`) leaves both out before the writer
// is asked, and the standing file asks the lists through the door alone; these tests ask the writer, AND ASK IT
// THROUGH THE READER: what each expect holds is the record READ BACK, whole and without the key. That the written
// text itself bears no such key is asked in one place alone, where nothing at all is counted (`"tallies"`).
// NO LINE OF src AND NO CLAUSE OF A STANDING TEST IS TURNED BY THIS FILE. No id and no number of the game is typed
// here: the body and the weapon are the first the data names, the counts a test's own.
import '../../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { knownIds, readRun, runBody } from '../../../src/app/save/index';
import type { RideTallies, RunRead } from '../../../src/app/save/index';
import { newRide, planRules } from './kit';

const rules = planRules();
const [BODY] = [...knownIds().bestiary] as [string];
const [WEAPON] = [...knownIds().weapons] as [string];
/** Two counts of this file's own: some kills, and none. */
const SOME = 3;
const NOUGHT = 0;
const NONE: RideTallies = { slain: {} };
const READY: RunRead['kind'] = 'ready';

/** The record the writer makes of a ride with this count, as the standing file makes it. */
const written = (told: RideTallies): string => runBody('ride', 'pause', newRide().saved(), rules, told);
/** The count a record read whole holds; the test stops at a record that does not read whole. */
function countOf(body: string, said: string): RideTallies {
  const read = readRun(body, rules);
  expect(read.kind, said).toBe(READY);
  if (read.kind !== 'ready') throw new Error(`${said}: the record does not read whole.`);
  return read.tallies;
}

describe('the record\'s writer writes no count the record\'s reader refuses (exact-rules H4: "Resume restores the saved wave clock, health, build, position, facing, XP and gold")', () => {
  it('a count of every kill told as nought is not written: alone it leaves the record without the key of the count, beside a weapon evolved the record reads whole without it', () => {
    // THE MADE CASE: a count of one or more is written and read back.
    expect(countOf(written({ slain: {}, kills: SOME }), 'some kills')).toEqual({ slain: {}, kills: SOME });
    const alone = written({ slain: {}, kills: NOUGHT });
    expect(alone.includes('"tallies"'), 'nothing is counted: no key').toBe(false);
    expect(countOf(alone, 'no kill, nothing else')).toEqual(NONE);
    const beside = countOf(written({ slain: {}, kills: NOUGHT, evolved: [WEAPON] }), 'no kill, a weapon evolved');
    expect(beside).toEqual({ slain: {}, evolved: [WEAPON] });
    expect('kills' in beside, 'the record read back bears no count of nought').toBe(false);
  });

  it('lists told with nothing in them are not written: beside the kills the record reads whole with the kills and no list, and a list with a name in it rides beside one with none', () => {
    const kills: RideTallies = { slain: { [BODY]: SOME }, kills: SOME };
    // THE MADE CASE: a list with a name in it is written and read back.
    expect(countOf(written({ ...kills, evolved: [WEAPON] }), 'a weapon evolved')).toEqual({ ...kills, evolved: [WEAPON] });
    const none = countOf(written({ ...kills, evolved: [], fused: [] }), 'kills, and two lists with nothing in them');
    expect(none).toEqual(kills);
    expect('evolved' in none || 'fused' in none, 'the record read back bears no list with nothing in it').toBe(false);
    const one = countOf(written({ ...kills, evolved: [WEAPON], fused: [] }), 'kills, a weapon evolved, no fusion');
    expect(one).toEqual({ ...kills, evolved: [WEAPON] });
    expect('fused' in one, 'the record read back bears no list with nothing in it').toBe(false);
  });
});
