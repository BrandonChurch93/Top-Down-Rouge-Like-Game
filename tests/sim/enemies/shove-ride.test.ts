// THE SHIELD SHOVE'S CAP ON THE LEVEL AS IT IS PLAYED (row O2718 of work/OWED.md; the keeper's order of
// Dec 10, 2026, 1:33 PM MT: "your scratch ride made into a failing test"). game-plan/ENEMIES-behaviours.md
// l.167, the card's When: "`cooldown_s` 3.10 s; one active, with a second allowed from LA6 onward only on a
// different rider approach angle."
//
// What is held: on the real loop (every module the game's own, src/sim/index buildModules), on the first
// level of the first land that teaches a Heavy Shieldbearer, round a knight who stands and is kept whole,
// never more regular Shieldbearers at once in a Shield Shove than the card's count for that land.
//
// How it differs from shove-cap.test.ts of the enemies' builder (his head 1b7666af): that file roots two or
// three bodies by hand in the enemies' bed; this one sets no body down, the level's own waves bring them.
// "In a Shove" is the module's own word of a body that attacks (`attacking`: its tell, its strike or its
// recovery), as his file counts it.
//
// MEASURED Dec 10, 2026 on main 57b00891, a scratch ride of each level of land 1 to its end, two seeds, a
// knight who stands and one who steers: two at once on every level from the second to the tenth, never
// three; over 1b7666af never two.
//
// No number of the game is typed: the counts and the land are the card's own sentence, the level the first
// whose taught bodies hold the behaviour, the seeds the integration bed's. The watch is a limit of the test's
// own (WATCH_PARTS).
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { attacking } from '../../../src/sim/enemies/index';
import { buildModules, createSim, levelId, ticksOf } from '../../../src/sim/index';
import type { RunStart } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, data, start } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, cardOf } from './driver';

const ROLE = 'Heavy Shieldbearer';
const SHOVE = 'Shield Shove';
/** The count words and the order words of the plan's sentences, each at the place of its count: a reading aid, no number of the game. */
const COUNTS = ['zero', 'one', 'two', 'three'];
const ORDERS = ['zeroth', 'first', 'second', 'third'];
const CARD = cardOf(SHOVE);
const SENTENCE = /(\w+) active, with a (\w+) allowed from LA(\d+) onward only on a different rider approach angle/.exec(CARD.fields['When']!.raw);
/** The card's own words: the count through the early lands, the count from the later land on, and that land. */
const CAP = COUNTS.indexOf(SENTENCE?.[1] ?? '');
const CAP_LATER = ORDERS.indexOf(SENTENCE?.[2] ?? '');
const FROM_LAND = Number(SENTENCE?.[3]);

/**
 * The part of the level the test rides, from its first tick: a limit of the test's own and no number of the
 * game. On main the first pair stood inside it on both seeds (MEASURED, the scratch ride above).
 */
const WATCH_PARTS = 6;
/** The loop's bound in steps for every tick of the watch: a tick may take a step in which the world stands (a hand, a chest). */
const STEPS_A_TICK = 2;

/** The first level, of the first land, whose taught bodies hold the behaviour. */
const AT = levels.flatMap((land) => land.levels.map((row) => ({ land: land.number, level: row.level }))).find((at) => taughtBodies(data, data.level(levelId(at))).some((b) => b.role === ROLE));

interface Seen {
  /** The most regular Shieldbearers on the field on one tick. */
  bearers: number;
  /** The Shield Shoves regular Shieldbearers began. */
  begun: number;
  /** The most of them in a Shove on one tick. */
  most: number;
  /** The first tick on which more than the card's count were in one, -1 when none. */
  first: number;
  ticks: number;
}

/** The level ridden from its first tick for the watch by a knight who stands, answers what is asked of him and is kept whole. */
function ride(seed: number): Seen {
  const at = levelId(AT!);
  const body = taughtBodies(data, data.level(at)).find((b) => b.role === ROLE)!.id;
  const watch = ticksOf(data.level(at).lengthS) / WATCH_PARTS;
  const from: RunStart = { ...start, level: at, firstRun: false, keptAlive: true, fieldZoomStart: VIEW_OF_ONE };
  const sim = createSim(from, seed, 'computer', buildModules());
  const state = sim.state;
  const rider = new StandRider();
  const seen: Seen = { bearers: 0, begun: 0, most: 0, first: -1, ticks: 0 };
  const telling = new Set<number>();
  let last = -1;
  for (let steps = 0; steps < STEPS_A_TICK * watch && state.clock.tick < watch && state.run.phase === 'live'; steps++) {
    sim.step(rider.inputs(state));
    if (state.clock.tick === last) continue;
    last = state.clock.tick;
    seen.ticks += 1;
    let bearers = 0;
    let now = 0;
    for (const e of state.enemies) {
      if (e.gone || e.owner !== 'enemies' || e.body !== body || e.form !== 'regular') continue;
      bearers += 1;
      const shoving = attacking(e) && e.act !== undefined && e.act.card === CARD.heading;
      if (shoving) now += 1;
      if (shoving && e.act!.state === 'tell') {
        if (!telling.has(e.id)) seen.begun += 1;
        telling.add(e.id);
      } else {
        telling.delete(e.id);
      }
    }
    seen.bearers = Math.max(seen.bearers, bearers);
    seen.most = Math.max(seen.most, now);
    if (now > CAP && seen.first < 0) seen.first = state.clock.tick;
  }
  return seen;
}

describe('the Shield Shove\'s cap on the level as it is played (ENEMIES-behaviours.md l.167: "one active, with a second allowed from LA6 onward only on a different rider approach angle")', () => {
  it('the card\'s sentence names the count and the land, and a level under that land teaches a Heavy Shieldbearer', () => {
    expect(SENTENCE).not.toBeNull();
    expect(CAP).toBeGreaterThan(0);
    expect(CAP_LATER).toBe(CAP + 1);
    expect(AT).toBeDefined();
    expect(AT!.land).toBeLessThan(FROM_LAND);
  });

  it.each(BED_SEEDS)('seed %i: round a knight who stands, the level\'s own Shieldbearers are never more at once in a Shield Shove than the card\'s count', (seed) => {
    const seen = ride(seed);
    const where = `${levelId(AT!)} seed ${seed}, ${seen.ticks} ticks`;
    // The ground of the "never": more Shieldbearers at once than the count, and more Shoves begun than it.
    expect(seen.bearers, `${where}: the most regular Shieldbearers at once`).toBeGreaterThan(CAP);
    expect(seen.begun, `${where}: the Shield Shoves begun`).toBeGreaterThan(CAP);
    expect(seen.most, `${where}: the most in a Shield Shove at once (first tick over the count: ${seen.first}; ${seen.bearers} Shieldbearers at once, ${seen.begun} Shoves begun)`).toBe(CAP);
  }, RIDE_LIMIT_MS);
});
