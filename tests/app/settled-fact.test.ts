// THE RIDE'S VIEW HOLDS WHAT ITS SETTLEMENT MOVED (the keeper's row O1789; the app builder's term (3) of Dec 11,
// 2026, 9:48 PM MT, on the lines lent in src/app/core.ts `settle`: "a failing test of the road first ... a first
// ride ended in Defeat through the core with a save, the fact holds the deed whose count rose; and a second ride
// begun reads none").
//
// THE PLAN: game-plan/GAME-PLAN-systems.md l.531: a deed's count shows "as a line on Results when it moves".
// The Results read what moved of the ride's view (src/ui/binders/g2/settled.ts `settledOf`), where the app lays
// it at the settlement: the account before the settlement's writes and after them, told apart. That the Defeat
// SAYS the lines is held by tests/app/defeat-deed-lines.test.ts (floor reader 3's); where they stand, by
// tests/ui/binders/results-deed-lines.test.ts.
//
// THE BED is the one of tests/app/defeat-deed-lines.test.ts: a first ride of the real field from the Title with
// the save's door of memory, stepped to its first true kill and lost. It is ridden twice: as a core with no
// option stands, and as the page makes its core, where the results rise (`resultsRise`) and the fact has to
// outlast the death moment that stands before the Defeat.
// No number and no name of the game is typed: the deeds and their counts are read from the account.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { killKind } from '../../src/sim/contract/state';
import { settledOf } from '../../src/ui/binders/g2/settled';
import type { Settled } from '../../src/ui/binders/g2/settled';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { handLimit, SEED, toDefeat, WINDOW_NAMES, windowOf } from './helpers';

const DEFEAT = 'defeat';
const RETRY = 'run.result.retry';
const [NONE, ONE] = [Number(false), Number(true)];

type Counts = Record<string, number>;
interface Ridden { core: Core; saves: Saves; screen: string; before: Counts; after: Counts; fact: Settled | null }

/** A first ride of the real field from the Title, lost after its first true kill; the Defeat stands, settled. */
async function lostRide(rises: boolean): Promise<Ridden> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW_NAMES[NONE]!), seed: SEED, saves, ...(rises ? { resultsRise: true } : {}) });
  const before = { ...saves.account().records.achievements };
  let kills = NONE;
  core.onStep = (_state, events) => { for (const event of events) if (event.type === 'enemyKilled' && killKind(event) === 'kill') kills += ONE; };
  expect(core.act(RIDE)).toBe('screen');
  for (let n = NONE; kills === NONE && core.state()!.run.end === null && n < handLimit(); n += ONE) core.step();
  expect(kills, 'the rules told a true kill').toBeGreaterThan(NONE);
  toDefeat(core);
  await saves.retry();
  for (let n = NONE; core.screen().id !== DEFEAT && n < handLimit(); n += ONE) core.step();
  // A step more on the Defeat: what a step of an ended ride does to the view has been done.
  core.step();
  return { core, saves, screen: core.screen().id, before, after: { ...saves.account().records.achievements }, fact: settledOf(core.ui()) };
}

describe.each([['a core with no option', false], ['the page\'s core, whose results rise', true]])('%s: the ride\'s view holds what its settlement moved (GAME-PLAN-systems.md l.531; OWED O1789)', (_name, rises) => {
  let ride: Ridden | undefined;

  beforeAll(async () => { ride = await lostRide(rises); }, RIDES_LOOP_MS);

  it('the bed (a guard): the ride ends in a Defeat and its settlement raised a deed\'s count', () => {
    expect(ride!.screen).toBe(DEFEAT);
    expect(Object.keys(ride!.after).filter((deed) => ride!.after[deed]! > (ride!.before[deed] ?? NONE))).not.toHaveLength(NONE);
  });

  it('on the Defeat the fact holds every deed whose count rose, with the count the account now holds, and no look where none was won', () => {
    const rose = Object.keys(ride!.after).filter((deed) => ride!.after[deed]! > (ride!.before[deed] ?? NONE));
    expect(ride!.fact, 'the fact of the settlement').not.toBeNull();
    expect([...ride!.fact!.deeds].sort((a, b) => (a.deed < b.deed ? -ONE : ONE))).toEqual(rose.sort().map((deed) => ({ deed, done: ride!.after[deed]! })));
    expect(ride!.fact!.looks).toEqual([]);
  });

  it('a second ride begun reads none', () => {
    const { core } = ride!;
    // "Defeat; Retry opens same level Loadout" (game-plan/GAME-PLAN-exact-rules.md l.110): the ride begins at its
    // Ride out, or at once where the window's family holds no Loadout.
    expect(core.act(RETRY)).not.toBe('none');
    if (core.state() === null) expect(core.act(RIDE_OUT)).not.toBe('none');
    core.step();
    expect(core.state(), 'a ride stands').not.toBeNull();
    expect(core.state()?.run.end ?? null, 'a ride under way').toBeNull();
    expect(settledOf(core.ui())).toBeNull();
  });
});
