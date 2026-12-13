// ROW O3697 of the keeper's list (his mail of Dec 13, 2026, 9:10 AM MT): "makeRoom counts a gold runner as an
// ordinary body and is called for an elite's arrival and return, so a runner may leave in silence on a field
// at the cap. OWED: a failing test first that shows it in the true code (an elite's arrival on a field at the
// cap with a runner on it ...)". Found by two controls of the sweep of row O3676 on ./gold-two-owed-hold.test.ts
// (GH3 and GH3b, work/reports/enemies_builder.md, the entry of Dec 13, 2026, 9:13 AM MT).
//
// THE PLAN: game-plan/ENEMIES-behaviours.md l.488 (the Plunderer: "Start `gold_runner_escape_s` from `BALANCE.md`
// on first visible entry. Do not escape before that clock expires."); game-plan/BALANCE.md l.197 (the Plunderer:
// his gem and his purse "if killed", "nothing if it escapes"). A runner leaves the field killed or escaped, and by
// no third way. THE CODE: src/sim/director/index.ts, `makeRoom` ("the newest ordinary body off screen leaves
// in silence"), called by `arriveElite` before an elite is born.
//
// WHAT IS ASKED: on the first level of the plan that has a gold runner and an elite's slot, the field is laid
// at its cap a gap before the runner's first time (the cap of the row at the count that stands, as
// ./gold-two-owed-hold.test.ts lays it), the runner comes at his time by the director's own step, and on the
// next step an elite of the level's first slot falls due (the director's own row of the slots due, `queue`,
// as its step fills it from the contract's `due.elites`). The elite arrives on a field that stood at its cap
// the step before; the runner still stands on the field.
// Every number is the data's. No test here is about the view: the bed is laid at the view of 1 by name.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { Enemy, LevelData, State } from '../../../src/sim/contract/index';
import { GOLD_EVENT, eliteSlots, goldRunner, goldTimesS } from '../../../src/sim/director/index';
import { VIEW_OF_ONE } from '../enemies/driver';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';

interface Own {
  queue: number[];
  gold?: { sent: number; id: number };
}
const ownOf = (state: State): Own => state.director.own as unknown as Own;

/** Counts of the test: none of a thing, one of it; the first of a list. No number of the game. */
const NONE = 0;
const ONE = 1;
const FIRST = 0;

const GAP = settingNumber('ev_min_gap_s');
const data = makeBed({ start: { fieldZoomStart: VIEW_OF_ONE } }).sim.data;
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
/** The first level of the plan with a gold runner and an elite's slot. */
const LEVEL = all.find((l) => goldRunner(data, l) !== null && eliteSlots(data, l).length > NONE)!;

/** The bodies of the field that stand in the caps: a part an elite planted is none (the director's `bodies`). */
const standing = (state: State): Enemy[] => mine(state).filter((e) => e.form !== 'part');
const elitesOf = (state: State): Enemy[] => mine(state).filter((e) => e.form === 'elite' || e.form === 'namedElite');

interface Ride {
  /** The bodies on the field as the cap was laid, and the cap of arrivals laid there. */
  there: number;
  /** True when the runner's event was said and he stood on the field at the end of that step. */
  came: boolean;
  /** The elites on the field before the slot fell due and after the wait. */
  elitesBefore: number;
  elitesAfter: number;
  /** True when the bodies of the field stood at the cap laid, or over it, at the end of the step before the elite's. */
  full: boolean;
  /** True when the runner still stands on the field after the elite's arrival. */
  stays: boolean;
}

function ride(): Ride {
  const level = LEVEL;
  const at = goldTimesS(level)[FIRST]!;
  const bed = makeBed({ start: { level: levelId({ land: level.land, level: level.level }), fieldZoomStart: VIEW_OF_ONE } });
  bed.toWave(at - GAP);
  const own = ownOf(bed.state);
  const there = standing(bed.state).length;
  bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there };
  let said = false;
  const most = bed.sim.ctx.ticks(level.lengthS);
  for (let i = NONE; i < most && !said; i++) {
    bed.steps(ONE, (_state, events) => {
      said = said || events.some((e) => e.type === 'eventStarted' && e.kind === GOLD_EVENT);
    });
  }
  const runner = own.gold?.id ?? -ONE;
  const came = said && mine(bed.state).some((e) => e.id === runner);
  const elitesBefore = elitesOf(bed.state).length;
  own.queue.push(FIRST);
  let full = false;
  for (let i = NONE; i < bed.sim.data.stepHz && elitesOf(bed.state).length === elitesBefore; i++) {
    full = standing(bed.state).length >= bed.state.meta.capRow.ordinary;
    bed.steps(ONE);
  }
  return { there, came, elitesBefore, elitesAfter: elitesOf(bed.state).length, full, stays: mine(bed.state).some((e) => e.id === runner) };
}

describe('O3697: making room for an elite sends no gold runner out (ENEMIES-behaviours.md l.488; BALANCE.md l.197)', () => {
  const out = ride();

  it('the laying bites: the field stands at its cap, the runner came at his time, and the elite of the slot arrived', { timeout: RIDE_LIMIT_MS }, () => {
    expect(out.there).toBeGreaterThan(NONE);
    expect(out.came).toBe(true);
    expect(out.elitesAfter - out.elitesBefore).toBe(ONE);
    expect(out.full).toBe(true);
  });

  it('the gold runner still stands on the field after the elite\'s arrival', { timeout: RIDE_LIMIT_MS }, () => {
    expect(out.stays).toBe(true);
  });
});
