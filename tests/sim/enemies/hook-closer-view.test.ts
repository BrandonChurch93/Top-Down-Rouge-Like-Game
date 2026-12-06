// The Swarmer's Hook at the closer views, on the real loop (the lead's rule of Dec 5, 2026, 7:55 PM MT, (ii):
// "where a rule itself reads the view (a card that begins only in sight ...) add ONE test of that rule at the
// closer view"; his word of 8:56 PM MT: "the Hook test at the closer view on the real loop next").
// game-plan/ENEMIES-behaviours.md l.80: "At most 0.85 L and facing the rider with clear footing"; BALANCE-feel.md
// l.404: a body begins a tell on screen alone. A body is born past the view's edge, so the way it comes
// before it may begin its Hook is counted by the view: this file asks whether Hooks are begun and completed
// in a level's first minute where the field is shown closer, and that each is begun in sight.
// WHY: the sample of the files (formation.share.test.ts) rides the bed's kiter, and one probe of him with the
// start laid at 0.75 saw no Hook begun in the first minute of its level (8 at a view of 1). The kiter keeps
// off every body within a quarter of the view's width (tests/sim/integration/bed.ts, EveryTickRider), so he
// rides another ride at each view and his count is his luck: he is ridden here beside the knight who stands,
// and logged, and the one thing asked of his ride is that no Hook is begun out of sight.
// Every expected number is read from the data or counted on the ride; the levels are found, not named.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, fieldZoomChoices } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, RunStart } from '../../../src/sim/contract/index';
import { onScreen } from '../../../src/sim/enemies/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { SECONDS_A_MINUTE, lowLevel } from './formation.share';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop").
 * PICK (no line of the plan): twice the least the rule names, since one test rides a minute of a level four
 * times (two seeds, two riders). A limit of the clock only: no rule of the game reads it and no expect is
 * moved.
 */
const RIDE_LIMIT_MS = 480_000;

/** The plan's word for the attack (the name on its card: the heading before its comma, as the sample reads it). */
const HOOK = 'Hook';

type Rider = 'stands' | 'flees';

interface Ride {
  view: number;
  seed: number;
  rider: Rider;
  /** Hooks whose tell was seen begun (a body's card went into its tell between two ticks' ends). */
  begun: number;
  /** Of those, the ones whose body was not on screen at the end of the tick the tell began on. */
  unseen: number;
  /** Hooks completed: a strike at one tick's end and its recovery at the next (the sample's count). */
  completed: number;
  /** The tick of the first tell (-1: none). */
  first: number;
  kills: number;
  steps: number;
  end: string | null;
}

/**
 * One ride of the real loop, a level's first minute: every module the game's own. `stands`: the knight stays
 * where he starts and fights (the bed's rider answers every card the game lays before him; his steering is
 * left out). `flees`: the bed's kiter whole. The knight's health is filled before each step: the test asks
 * the Hooks, not his life.
 */
function ride(level: LevelId, view: number, seed: number, who: Rider): Ride {
  const s: RunStart = { ...start, level, firstRun: false, fieldZoomStart: view };
  const sim = createSim(s, seed, 'computer', buildModules());
  const state = sim.state;
  const rider = new EveryTickRider(seed);
  const inputs = (): InputBody[] => (who === 'flees' ? rider.inputs(state) : rider.inputs(state).filter((i) => i.type !== 'steer'));
  const out: Ride = { view, seed, rider: who, begun: 0, unseen: 0, completed: 0, first: -1, kills: 0, steps: 0, end: null };
  const was = new Map<number, string>();
  const most = Math.min(sim.ctx.ticks(SECONDS_A_MINUTE), sim.ctx.ticks(data.level(level).lengthS));
  for (let i = 0; i < most && state.run.end === null; i++) {
    state.rider.hp = state.rider.maxHp;
    sim.step(inputs());
    out.steps += 1;
    for (const e of state.enemies) {
      if (e.owner !== 'enemies' || e.gone) continue;
      const now = e.act !== undefined && e.act.card.split(',')[0] === HOOK ? e.act.state : 'move';
      const before = was.get(e.id) ?? 'move';
      if (now === 'tell' && before !== 'tell') {
        out.begun += 1;
        if (out.first < 0) out.first = state.clock.tick;
        if (!onScreen(state, e)) out.unseen += 1;
      }
      if (now === 'recover' && before === 'strike') out.completed += 1;
      was.set(e.id, now);
    }
  }
  out.kills = state.stats.kills;
  out.end = state.run.end?.route ?? null;
  return out;
}

const line = (level: LevelId, r: Ride): string => `HOOKS AT A VIEW OF ${r.view}, ${level}, seed ${r.seed}, the knight ${r.rider}, the first ${SECONDS_A_MINUTE} s:`
  + ` begun ${r.begun} (out of sight ${r.unseen}; the first at tick ${r.first}), completed ${r.completed}; kills ${r.kills}, ${r.steps} steps, end ${r.end ?? 'none'}`;

/** The levels ridden: the first ride of a new save (the bed's own start), and the level the sample of the files counts its Hooks on. */
const LEVELS: readonly LevelId[] = [...new Set<LevelId>([start.level, lowLevel()])];
const VIEWS = [...fieldZoomChoices(data)].sort((a, b) => b - a);

describe('the Swarmer\'s Hook is begun in sight and completed at every view the data names (ENEMIES-behaviours.md l.80; BALANCE-feel.md l.404)', () => {
  it('the data names the view of 1 and a closer view', () => {
    expect(VIEWS[0]).toBe(ZOOM_NONE);
    expect(VIEWS.length).toBeGreaterThan(1);
  });

  for (const level of LEVELS) {
    for (const view of VIEWS) {
      it(`at a view of ${view}, the first minute of ${level}: a knight who stands and fights meets Hooks begun in sight and completed, on each seed of the bed; no Hook of the kiter's ride is begun out of sight`, () => {
        for (const seed of BED_SEEDS) {
          const stood = ride(level, view, seed, 'stands');
          console.log(line(level, stood));
          expect(stood.begun, `seed ${seed}: Hooks begun`).toBeGreaterThan(0);
          expect(stood.completed, `seed ${seed}: Hooks completed`).toBeGreaterThan(0);
          expect(stood.unseen, `seed ${seed}: Hooks begun out of sight`).toBe(0);
          const fled = ride(level, view, seed, 'flees');
          console.log(line(level, fled));
          expect(fled.unseen, `seed ${seed}: the kiter's Hooks begun out of sight`).toBe(0);
        }
      }, RIDE_LIMIT_MS);
    }
  }
});
