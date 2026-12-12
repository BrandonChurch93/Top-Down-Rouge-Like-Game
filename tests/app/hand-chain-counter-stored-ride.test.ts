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
// NOT HELD HERE: a chain of three or more (no stored ride shows one); a chain that grows while it is shown;
// where the counter stands; the other three rides and the other windows.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ticksOf } from '../../src/sim/contract/ticks';
import { words } from '../../src/ui/words';
import { ridePatience } from '../ui/fit/patience';
import { composed, windowOf } from './helpers';

const RIDE = 'judged/la1-1-none-seed-20261202-wide.json';
const WINDOW = 'wide';
const KEY = 'run.card.queue';
/** The first ten minutes of a ride, in ticks of the wave clock. */
const TEN_MINUTES = ticksOf(60 * 10);
type Stored = NonNullable<ReturnType<Core['replay']>>;
const stored = JSON.parse(readFileSync(resolve(process.cwd(), RIDE), 'utf8')) as Stored;

/** What a hand of the chain showed at the end of the first step it stood on. */
interface Seen { handNo: number; owedAfter: number; wave: number; counters: string[] }
/** Every counter the screen draws: each text that is the key's own words with two figures up to the chain's length. */
function counters(core: Core, length: number): string[] {
  const forms = new Set<string>();
  for (let from = 0; from <= length + 1; from += 1) for (let to = 0; to <= length + 1; to += 1) forms.add(words(KEY, { from, to }));
  return composed(core).items.flatMap((item) => (item.kind === 'text' && forms.has(item.text) ? [item.text] : []));
}
const says = (from: number, to: number): string => words(KEY, { from, to });

describe(`a stored ride of Level 1 (${RIDE}): the hands of a chain say "Hand number in a chain and chain length" (GAME-PLAN-text.md l.138)`, () => {
  let first: Seen | null = null;
  let second: Seen | null = null;
  let length = 0;

  beforeAll(() => {
    const core = createCore({ window: windowOf(WINDOW), seed: stored.seed });
    core.setPlayback(true);
    core.startRun(stored.start, stored.seed, stored.capRow, stored.buildCommit);
    core.queueInputs(stored.inputs);
    for (let played = 0; played < stored.steps && second === null; played += 1) {
      if (!core.step()) break;
      const state = core.state();
      if (state === null || state.run.end !== null) break;
      const hand = state.run.overlay !== null && state.run.overlay.kind === 'hand' ? state.run.overlay : null;
      if (hand === null) continue;
      const owedAfter = state.xp.handQueue.length;
      if (first === null && owedAfter > 0) {
        length = 1 + owedAfter;
        first = { handNo: hand.handNo, owedAfter, wave: state.clock.wave, counters: counters(core, length) };
      } else if (first !== null && hand.handNo !== first.handNo) {
        second = { handNo: hand.handNo, owedAfter, wave: state.clock.wave, counters: counters(core, length) };
      }
    }
  }, ridePatience(stored.steps));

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
