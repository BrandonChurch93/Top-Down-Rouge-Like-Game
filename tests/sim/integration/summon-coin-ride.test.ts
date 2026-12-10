// A SUMMONED BODY SHOWS NO COIN, FOR IT DROPS NONE, ON THE REAL LOOP (the lead's row of words of Dec 9, 2026,
// 5:46 AM MT, on the form 'child': "No line of src/sim writes that form"; my read of it found this).
// WHAT THE PLAN SAYS: game-plan/ENEMIES-behaviours.md l.369, of a Summoner's added bodies: "They never
// become elite or summon, and give no independent experience or loot"; game-plan/BALANCE-build.md l.130:
// "Eligible carrier means a natural, payout-eligible ordinary regular, not a scripted helper, summoned
// no-loot body, elite, boss or Plunderer."
// WHAT THE CONTRACT SAYS: Enemy.carriesGold (src/sim/contract/types.ts), "True when it carries a coin": the
// scene paints the coin on a body that says so. Enemy.parent, "the id of the body that summoned it": the
// one public word that tells a summoned body, for no module writes the form 'child'.
// WHY THIS FILE: a body that shows a coin and drops none is a promise to the player not kept. On a fixture
// the enemies' tests lay a summon by hand; on the real loop a summon is born through the same door as a
// body of the waves, where the coin is drawn.
// THE CURE is the enemies builder's (57deb8fa, the lead's order en1, row O2270: a body born of another body
// carries no coin); this file was red before it and stands over it.
// THIS TEST IS NOT ABOUT THE VIEW: the ride starts at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// WHICH LEVEL: the first of the data, in the lands' own order, where the roster's plain Summoner is first
// met: the land's first body whose Behaviour is the word Summoner alone, on the level its row names.
// THE RIDE: that level, the bed's seeds, every module the real one, the bed's fighter kept alive, no
// save's first run, the level's whole length.
// One clause a test:
//   the ride is whole: summoned bodies arrived, and bodies of the waves that carry a coin too;
//   l.369, "give no independent experience or loot": no summoned body carries a coin;
//   and the bed's guards find no fault.
// NOT HELD HERE: the field's marks of a carrier of food or of a tactical item on a summoned body (the
// field's own bag; BALANCE-build.md l.130); the experience; an elite's summons; a part (it names a parent
// too and is no summoned body: left out by its form).
// No number of the game is typed: the level is found in the data, the seeds are the bed's, every count is
// of what the ride met.
import { describe, expect, it } from 'vitest';
import { rosters } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { InputBody, LevelId, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** The behaviour's word of the plan's rosters. */
const SUMMONER = 'Summoner';

/** The first level of the data, in the lands' order, where a roster's plain Summoner is first met; null where none is. */
function firstLevel(): { id: LevelId; body: string } | null {
  for (const land of rosters) {
    for (const body of land.bodies) {
      const met = body.fields['First met']?.level;
      if (body.fields['Behaviour']?.raw === SUMMONER && met !== undefined) return { id: levelId({ land: land.number, level: met }), body: body.name };
    }
  }
  return null;
}

/** One summoned body as the watch saw it first: its number, its body's name, the step, and whether it carries a coin. */
interface Summoned { id: number; body: string; tick: number; coin: boolean }

/** The bed's fighter and the watch: every body on the step it is first in the state. */
class Watcher implements BedRider {
  private readonly rider = new FightRider();
  private readonly seen = new Set<number>();
  private lastTick: number = NO_TICK;
  readonly summoned: Summoned[] = [];
  /** The bodies no body summoned that carry a coin. */
  carriers = NONE;

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      for (const e of state.enemies) {
        if (this.seen.has(e.id)) continue;
        this.seen.add(e.id);
        if (e.form === 'part') continue;
        if (e.parent !== undefined) this.summoned.push({ id: e.id, body: e.body, tick, coin: e.carriesGold });
        else if (e.carriesGold) this.carriers += ONCE;
      }
    }
    return this.rider.inputs(state);
  }
}

const AT = firstLevel();
if (AT === null) throw new Error('no roster of the data holds a plain Summoner with a level it is first met on');
const LEVEL = data.level(AT.id);
/** The bed's start on that level at a view of 1 by name, the knight kept alive, no save's first run. */
const START: RunStart = { ...start, level: AT.id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The rides: one of each seed of the bed. */
const RIDES = BED_SEEDS.map((seed) => {
  const watcher = new Watcher();
  const run = bedRun(`the summoned bodies of ${AT.id}, seed ${seed}`, seed, watcher, { start: START, capSteps: ticksOf(LEVEL.lengthS) });
  return { seed, watcher, run };
});

describe.each(RIDES)(`the summoned bodies of ${AT.id}, where ${AT.body} is first met, seed $seed`, ({ watcher, run }) => {
  it('the ride is whole: summoned bodies arrived, and bodies of the waves that carry a coin too', () => {
    expect(run.steps).toBeGreaterThan(NONE);
    expect(watcher.summoned.length).toBeGreaterThan(NONE);
    expect(watcher.carriers).toBeGreaterThan(NONE);
  });

  it('l.369, "give no independent experience or loot": no summoned body carries a coin', () => {
    const coined = watcher.summoned.filter((s) => s.coin);
    const said = coined.length === NONE ? '' : `${coined.length} of ${watcher.summoned.length} summoned bodies carry a coin; the first: the body ${coined[NONE]!.id} (${coined[NONE]!.body}), first seen on the step ${coined[NONE]!.tick}`;
    expect(said).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});
