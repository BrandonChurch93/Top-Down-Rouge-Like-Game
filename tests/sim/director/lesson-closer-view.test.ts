// The first lesson tell at the closer views, on the real loop (the lead's rule of Dec 5, 2026, 7:55 PM MT,
// (ii): "where a rule itself reads the view ... add ONE test of that rule at the closer view"; his order of
// 8:06 PM MT: "one test of the rule at the closer view in your own folder, the real loop of LA4.5 with a
// rider who stands his ground and fights, counted over the beds two seeds").
// game-plan/ENEMIES-behaviours.md l.38: "Give the first clear lesson tell its reserved place"; l.646: "The
// 18 s `lesson_beat_s` reserves the new role's first display and at most one active warning of that new
// role". A body tells only on screen (BALANCE-feel.md l.404) and an arrival is born past the view's edge, so
// the way a new role's first body has to come before it may tell is counted by the view: this file asks
// whether the tell still falls inside its beat where the field is shown closer.
// MEASURED Dec 5, 2026, 8:12 PM MT, this file, the eight rides: the first tell 253 ticks into the beat at a view
// of 1 on both seeds, 195 and 202 at 0.83, 178 and 188 at 0.75, 172 and 175 at 0.67: sooner the closer the view.
// NOT asked here: a knight who flees. The bed's kiter (tests/sim/integration/bed.ts, EveryTickRider) keeps off
// every body within a quarter of the view's width, so he rides another ride at each view; one probe of him
// (seed 20261202, no test holds it) saw the first tell 327 ticks into the beat at 1 and 369 ticks after it at 0.75.
// Every expected number is read from the data; the level is found by the plan's own rows.
import { describe, expect, it } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import { ZOOM_NONE, fieldZoomChoices } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, RunStart, State } from '../../../src/sim/contract/index';
import { minutePlan, profilesByMinute } from '../../../src/sim/director/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { LEVEL_RIDE_LIMIT_MS } from './driver';

/** The role of the lesson asked here: the Splitter, the one role whose beat the director's own bed ends with no tell (lesson-late-tell.test.ts). A name, no number. */
const ROLE = 'Splitter';

interface Bag { lessonUntil: number; lessonRole?: string; lessonTold?: number }
const bagOf = (state: State): Bag => state.director.own as unknown as Bag;

/** The first level, in the lands' order, whose rows hold one minute with a lesson's beat, the role's (as lesson-late-tell.test.ts finds it). */
function levelOf(): LevelId {
  for (const land of data.tables.rosters) {
    for (let n = 1; ; n++) {
      const id = `${land.code}.${n}` as LevelId;
      let level;
      try {
        level = data.level(id);
      } catch {
        break;
      }
      const beats = profilesByMinute(data, level).map((_, m) => minutePlan(data, level, m)).filter((p) => p.lessonBeat);
      if (beats.length === 1 && beats[0]!.lessonRole === ROLE) return id;
    }
  }
  throw new Error(`No level holds one lesson's beat, the ${ROLE}'s`);
}

interface Ride {
  view: number;
  seed: number;
  /** The beat: the tick the bag's end was written on with the role, and that end. */
  from: number;
  until: number;
  /** The first tick a regular body of the role stood in a tell, from the beat's begin on (-1: none in the ride). */
  told: number;
  /** The bag's note as the ride ended (undefined: none). */
  noted: number | undefined;
  kills: number;
  steps: number;
  end: string | null;
}

/**
 * One ride of the real loop: every module the game's own, the knight standing where he starts and fighting
 * (the bed's rider answers every card the game lays before him; his steering is left out, so the knight
 * never moves and his weapons fire as the rules have them). His health is filled before each step: a
 * standing knight of a new save does not live to the beat on this level, and the test asks the tell, not
 * his life. The ride ends on the role's first tell, or a beat's length past the beat's end, or with the run.
 */
function ride(level: LevelId, view: number, seed: number): Ride {
  const s: RunStart = { ...start, level, firstRun: false, fieldZoomStart: view };
  const sim = createSim(s, seed, 'computer', buildModules());
  const state = sim.state;
  const rider = new EveryTickRider(seed);
  const stands = (): InputBody[] => rider.inputs(state).filter((i) => i.type !== 'steer');
  const beat = sim.ctx.ticks(proseNumber('lesson_beat_s'));
  const out: Ride = { view, seed, from: -1, until: -1, told: -1, noted: undefined, kills: 0, steps: 0, end: null };
  const ofRole = () => state.enemies.filter((e) => e.owner === 'enemies' && !e.gone && e.role === ROLE && e.form === 'regular');
  const most = sim.ctx.ticks(data.level(level).lengthS);
  for (let i = 0; i < most && state.run.end === null; i++) {
    state.rider.hp = state.rider.maxHp;
    sim.step(stands());
    out.steps += 1;
    const bag = bagOf(state);
    const tick = state.clock.tick;
    if (out.from < 0 && bag.lessonRole === ROLE && bag.lessonUntil > tick) {
      out.from = tick;
      out.until = bag.lessonUntil;
    }
    if (out.from < 0) continue;
    if (ofRole().some((e) => e.act?.state === 'tell')) {
      out.told = tick;
      // One step more: the director thinks again and writes its note (or none, past the beat).
      state.rider.hp = state.rider.maxHp;
      sim.step(stands());
      out.steps += 1;
      break;
    }
    if (tick >= out.until + beat) break;
  }
  out.noted = bagOf(state).lessonTold;
  out.kills = state.stats.kills;
  out.end = state.run.end?.route ?? null;
  return out;
}

const line = (r: Ride): string => `LESSON AT A VIEW OF ${r.view}, seed ${r.seed}: the beat of the ${ROLE} from tick ${r.from} to ${r.until}; the first tell at tick ${r.told}`
  + ` (${r.told < 0 ? 'none' : r.told < r.until ? `${r.until - r.told} ticks before the beat's end` : `${r.told - r.until} ticks AFTER the beat's end`}), the bag's note ${String(r.noted)};`
  + ` kills ${r.kills}, ${r.steps} steps, end ${r.end ?? 'none'}`;

describe('the first lesson tell of a new role falls inside its beat at every view the data names (ENEMIES-behaviours.md l.38, l.646)', () => {
  const level = levelOf();
  const views = [...fieldZoomChoices(data)].sort((a, b) => b - a);

  it('the data names the view of 1 and a closer view', () => {
    expect(views[0]).toBe(ZOOM_NONE);
    expect(views.length).toBeGreaterThan(1);
  });

  for (const view of views) {
    it(`at a view of ${view}, on the real loop of ${level}, a knight who stands and fights: the ${ROLE}'s first tell is inside the beat and the bag notes it, on each seed of the bed`, () => {
      for (const seed of BED_SEEDS) {
        const r = ride(level, view, seed);
        console.log(line(r));
        expect(r.from, `seed ${seed}: the beat began`).toBeGreaterThan(0);
        expect(r.told, `seed ${seed}: a tell of the role`).toBeGreaterThanOrEqual(r.from);
        expect(r.told, `seed ${seed}: the tell inside the beat`).toBeLessThan(r.until);
        expect(r.noted, `seed ${seed}: the bag's note`).toBeDefined();
      }
    }, LEVEL_RIDE_LIMIT_MS);
  }
});
