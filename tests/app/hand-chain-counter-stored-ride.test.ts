// IN A STORED RIDE OF LEVEL 1, PLAYED BY THE APP AS IT WAS RIDDEN, THE SECOND HAND OF A CHAIN OF TWO LEVEL-UPS
// SAYS ITS NUMBER IN THE CHAIN AND THE CHAIN'S LENGTH: "2 of 2". Row O3228; the sister of
// tests/app/hand-chain-counter.test.ts (6add11fd), whose hands are laid in the queue by hand: here nothing is
// laid, the rules owe the two hands themselves.
//
// THE PLAN: game-plan/GAME-PLAN-text.md l.138, `run.card.queue`, `{from} of {to}`, "PROPOSAL (Systems D17,
// `1 of 3`)", "Hand number in a chain and chain length."; game-plan/GAME-PLAN-systems.md l.248, "Several
// level-ups in a row chain as `1 of 3` (D17)."; game-plan/SCREENS-run.md l.422, "Optional chained level-up
// counter (`1 of 3`) when multiple level-ups queue".
//
// WHY THIS RIDE: of the ten stored rides of Level 1 (the folders `replays` and `judged`), played on the rules'
// loop on main c8fa7029, four show two hands owed at once inside the first ten minutes, each once (MEASURED by
// floor reader 3, Dec 11, 2026: a hand on show and one entry in `state.xp.handQueue` at a step's end); this is
// one of the four, the chain at the wave clock's fifth minute. The app's builder's yes to the file: his mail of
// 5:45 PM MT, Dec 11, 2026.
//
// HOW IT IS PLAYED: as tests/ui/ride-list.test.ts and tests/ui/words-made.test.ts of main play a stored ride
// through the core (`startRun` of the file's own start, `setPlayback`, `queueInputs` of the file's inputs); no
// press is made here, the first hand is taken by the ride's own stored input. The chain is FOUND, not typed:
// the first step at whose end a hand is on show and the queue holds more. Its length is the hand on show and
// the hands the queue holds at that step. No step, level or number of the game is typed; the ten minutes are
// the keeper's measure of a first ride (60 seconds, ten times), no number of the game.
// THE RIDE IS TAKEN BY RULE, NOT BY NAME (Dec 12, 2026; the lead's cap79, the app's builder's terms of 12:52 AM
// MT): the stored rides are made anew on every round's joined head, and the eighth round's record took the ride
// this file named (judged/la1-1-none-seed-20261202-wide.json) out of the set. So: of the stored rides that the
// showcase's views of the window and of the data's first level name (config/showcase.json, each file once, in
// the config's order), THE FIRST THAT OWES TWO HANDS AT ONCE inside its first ten minutes: its first hand on
// show with the queue holding more holds one more, by the ten minutes' end. A ride that does not is said and
// passed. If none does, a NOT HELD line is printed and the first case fails: never a silent pass.
// NOT HELD HERE: a chain of three or more (no stored ride shows one); a chain that grows while it is shown;
// where the counter stands; the other three rides and the other windows.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { firstRideStart } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { words } from '../../src/ui/words';
import { ridePatience } from '../ui/fit/patience';
import { composed, windowOf } from './helpers';

const WINDOW = 'wide';
const KEY = 'run.card.queue';
/** The first ten minutes of a ride, in ticks of the wave clock. */
const TEN_MINUTES = ticksOf(60 * 10);
type Stored = NonNullable<ReturnType<Core['replay']>>;
/** The stored rides the showcase's views of the window and of the data's first level name: each file once, in the config's order (a unit's view the config holds as null names none). */
const FIRST_LEVEL = firstRideStart().level;
const RIDES: string[] = [...new Set(Object.values(showcase.units as unknown as Record<string, { views?: Record<string, { window?: string | null; level?: string | null; replay?: string | null } | null> }>)
  .flatMap((unit) => Object.values(unit.views ?? {}))
  .flatMap((view) => (view !== null && view.window === WINDOW && view.level === FIRST_LEVEL && typeof view.replay === 'string' ? [view.replay] : [])))];
const STORED: { file: string; stored: Stored }[] = RIDES.map((file) => ({ file, stored: JSON.parse(readFileSync(resolve(process.cwd(), file), 'utf8')) as Stored }));

/** Two hands at once: the hand on show and one more owed behind it (the chain this file holds; a count of hands, no number of the game). */
const TWO_HANDS = 1 + 1;
/** What a hand of the chain showed at the end of the first step it stood on. */
interface Seen { handNo: number; owedAfter: number; wave: number; counters: string[] }
/** Every counter the screen draws: each text that is the key's own words with two figures up to the chain's length. */
function counters(core: Core, length: number): string[] {
  const forms = new Set<string>();
  for (let from = 0; from <= length + 1; from += 1) for (let to = 0; to <= length + 1; to += 1) forms.add(words(KEY, { from, to }));
  return composed(core).items.flatMap((item) => (item.kind === 'text' && forms.has(item.text) ? [item.text] : []));
}
const says = (from: number, to: number): string => words(KEY, { from, to });

describe(`a stored ride of Level 1 in the window ${WINDOW} (of ${RIDES.join(', ')}, the first that owes two hands at once inside its first ten minutes): the hands of a chain say "Hand number in a chain and chain length" (GAME-PLAN-text.md l.138)`, () => {
  let taken: string | null = null;
  let first: Seen | null = null;
  let second: Seen | null = null;
  let length = 0;

  beforeAll(() => {
    for (const { file, stored } of STORED) {
      let found: Seen | null = null;
      let next: Seen | null = null;
      let chain = 0;
      const core = createCore({ window: windowOf(WINDOW), seed: stored.seed });
      core.setPlayback(true);
      core.startRun(stored.start, stored.seed, stored.capRow, stored.buildCommit);
      core.queueInputs(stored.inputs);
      for (let played = 0; played < stored.steps && next === null; played += 1) {
        if (!core.step()) break;
        const state = core.state();
        if (state === null || state.run.end !== null) break;
        // Past the ten minutes with no chain found: this ride owes none inside them.
        if (found === null && state.clock.wave > TEN_MINUTES) break;
        const hand = state.run.overlay !== null && state.run.overlay.kind === 'hand' ? state.run.overlay : null;
        if (hand === null) continue;
        const owedAfter = state.xp.handQueue.length;
        if (found === null && owedAfter > 0) {
          chain = 1 + owedAfter;
          found = { handNo: hand.handNo, owedAfter, wave: state.clock.wave, counters: counters(core, chain) };
          // The ride's first chain is of another length than two: it is not the ride of this file.
          if (chain !== TWO_HANDS) break;
        } else if (found !== null && hand.handNo !== found.handNo) {
          next = { handNo: hand.handNo, owedAfter, wave: state.clock.wave, counters: counters(core, chain) };
        }
      }
      if (found === null || chain !== TWO_HANDS) {
        console.info(`[hand chain] ${file}: ${found === null ? 'no hand with one more owed behind it inside its first ten minutes' : `its first chain is of ${chain} hands`}; the ride is passed`);
        continue;
      }
      console.info(`[hand chain] ${file}: the ride taken; a hand with one more owed behind it at the wave clock's tick ${found.wave}`);
      taken = file;
      first = found;
      second = next;
      length = chain;
      return;
    }
    console.warn(`NOT HELD: no stored ride of the first level in the window ${WINDOW} owes two hands at once inside its first ten minutes (${RIDES.join(', ')}): the chain's counter is asked of no ride`);
  }, STORED.reduce((ms, one) => ms + ridePatience(one.stored.steps), 0));

  it('the bed: a stored ride of the window owes two hands at once inside its first ten minutes', () => {
    expect(RIDES.length, `stored rides of ${FIRST_LEVEL} that the views of ${WINDOW} name`).toBeGreaterThan(0);
    expect(taken, `NOT HELD: none of ${RIDES.join(', ')} owes two hands at once inside its first ten minutes`).not.toBeNull();
  });

  it('the bed: the ride shows a hand with one more owed behind it, inside its first ten minutes', () => {
    expect(first, 'a chain is found').not.toBeNull();
    expect(first!.owedAfter).toBe(1);
    expect(first!.wave).toBeLessThanOrEqual(TEN_MINUTES);
  });

  it('the bed: the first hand of the chain reads the first of its length', () => {
    expect(first!.counters).toEqual([says(1, length)]);
  });

  it('the bed: the ride\'s own stored pick takes it and the next hand opens, the last of the chain', () => {
    expect(second, 'the next hand opens').not.toBeNull();
    expect(second!.handNo).toBe(first!.handNo + 1);
    expect(second!.owedAfter).toBe(0);
    expect(second!.wave).toBe(first!.wave);
  });

  it('the second hand of the chain reads the second of its length', () => {
    expect(second!.counters).toEqual([says(length, length)]);
  });
});
