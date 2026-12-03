// B1 of work/PHASE-2-MAP.md, 3.1 and 3.3 item 7: "a test of the raise with each source".
// game-plan/STORES.md l.184: "The run save carries `extra_try_used` from day one, false when the Ride
// starts. The code that raises the knight is one routine that takes its source. ... Proved by: a test that
// calls the routine with each source and gets the same rise." With it l.620 (once a run), l.621 (the rise is
// the Revive's own), l.624 (a rider who owns the Revive can rise twice, once by each) and l.631 (a rise by
// an ad counts as a use for the Unbroken Oath; `Revives left` counts bought charges only).
//
// Every test here is SKIPPED BY NAME until B1 is built: the routine and its three names are not in the
// contract yet (CONTRACT 3, item 7), and my files are t21's until T21 LANDED. The names below are the ones
// asked of the mapper on Dec 3, 12:32 AM MT; they are read through AWAITED alone, so a name the contract
// cuts differently is one line here. Run once unskipped on a4665707, all seven were red (no routine, no
// names); against a trial of the routine in the rider, not committed, all seven were green.
// No expected number is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { Ctx, EndRoute, Fixture, Hazard, RunStart, State } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { body, hazard } from './helpers';

/** The sources of a rise: the bought Revive's charge, and the try the plan keeps for version 1.1 (STORES.md l.620). */
const SOURCES = ['revive', 'extraTry'] as const;
type RiseSource = (typeof SOURCES)[number];

/** The names CONTRACT 3 is asked for, each read here and nowhere else in this file. */
const AWAITED = {
  /** `RiderModule.rise(state, ctx, source)`: the one routine that raises the knight. */
  rise(f: Fixture, source: RiseSource): void {
    const routine = (rider as unknown as { rise?: (state: State, ctx: Ctx, source: RiseSource) => void }).rise;
    if (!routine) throw new Error('the rider holds no rise routine yet (CONTRACT 3, item 7)');
    routine(f.state, f.ctx, source);
  },
  /** `state.run.extraTryUsed`: the plan's `extra_try_used`. */
  extraTryUsed: (f: Fixture): boolean | undefined => (f.state.run as unknown as { extraTryUsed?: boolean }).extraTryUsed,
  /** `state.stats.rises`: every rise of the run, by either source (the Unbroken Oath reads it). */
  rises: (f: Fixture): number | undefined => (f.state.stats as unknown as { rises?: number }).rises,
  /** The `revived` events since the last read, each with the `source` it is asked to carry. */
  revived: (f: Fixture): { type: string; source?: RiseSource }[] => f.ctx.takeEvents().filter((e) => e.type === 'revived'),
};

const BOUGHT: Partial<RunStart> = { purchases: { extraReroll: false, chestRedraw: false, revive: true } };

interface Fallen {
  f: Fixture;
  routes: EndRoute[];
  /** What the enemies' push and the boss's rest were asked, in order. */
  pushes: unknown[][];
  rests: unknown[][];
  shot: Hazard;
  tell: Hazard;
  pool: Hazard;
}

/**
 * A knight at zero health among a shot in flight, a tell and a pool, with a body in the push's reach. The
 * prompt is not opened: the routine is called as the plan's proof calls it, by its source.
 */
function fallen(start: Partial<RunStart> = BOUGHT): Fallen {
  const routes: EndRoute[] = [];
  const pushes: unknown[][] = [];
  const rests: unknown[][] = [];
  const stubs = stubModules();
  const f = makeFixture({
    start,
    modules: {
      rider,
      field: { ...stubs.field, endRun: (_s, _c, route) => { routes.push(route); } },
      enemies: { ...stubs.enemies, push: (_s, _c, ...ask) => { pushes.push(structuredClone(ask)); } },
      boss: { ...stubs.boss, rest: (_s, _c, ...ask) => { rests.push(ask); } },
    },
  });
  const reach = settingNumber('revive_push_radius_l');
  body(f, reach / 2, 0);
  f.state.clock.tick += 1;
  hazard(f, { kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: 0 }, 'Heavy', { own: { raw: f.state.rider.maxHp } });
  rider.takeHits(f.state, f.ctx);
  const shot = hazard(f, { kind: 'capsule', x0: reach, y0: 0, x1: reach, y1: 0, r: 0 });
  const tell = hazard(f, { kind: 'circle', x: 0, y: 0, r: reach }, 'Heavy', { phase: 'tell' });
  const pool = hazard(f, { kind: 'circle', x: 0, y: 0, r: reach }, 'Graze', { once: false });
  f.ctx.takeEvents();
  return { f, routes, pushes, rests, shot, tell, pool };
}

/** The whole of the rules' state after a rise, without the three things a source is allowed to change. */
function risen(f: Fixture): unknown {
  const state = structuredClone(f.state) as unknown as { rider: { reviveLeft?: number }; run: { extraTryUsed?: boolean } };
  delete state.rider.reviveLeft;
  delete state.run.extraTryUsed;
  return state;
}

describe('the run\'s extra try (STORES.md l.184, l.620)', () => {
  it.skip('SKIPPED until B1 (STORES.md l.184; CONTRACT 3 item 7 names state.run.extraTryUsed): it is in the run\'s state from the start, false when the Ride starts, with the Revive bought or not', () => {
    for (const start of [{}, BOUGHT]) {
      const f = makeFixture({ start, modules: { rider } });
      expect(AWAITED.extraTryUsed(f)).toBe(false);
    }
  });

  it.skip('SKIPPED until B1 (STORES.md l.184; CONTRACT 3 item 7): a Rise again by the prompt, the showcase\'s only way, leaves it false and is a rise by the Revive', () => {
    const { f, routes } = fallen();
    rider.death(f.state, f.ctx);
    const overlay = f.state.run.overlay as { inputFrom: number };
    f.ctx.takeEvents();
    rider.overlayInput(f.state, f.ctx, { type: 'prompt', prompt: 'revive', rise: true, tick: overlay.inputFrom });
    expect(routes).toEqual([]);
    expect(AWAITED.extraTryUsed(f)).toBe(false);
    expect(AWAITED.revived(f)).toMatchObject([{ source: SOURCES[0] }]);
    expect(f.state.rider.reviveLeft).toBe(settingNumber('revive_charges') - 1);
  });
});

describe('the rise, one routine that takes its source (STORES.md l.184, l.621; exact-rules G2)', () => {
  it.skip('SKIPPED until B1 (STORES.md l.184; CONTRACT 3 item 7 names rider.rise): each source gives the rise of exact-rules G2: revive_health of the maximum, shots and tells cleared and a pool kept, the push and the boss\'s rest asked once, revive_safety_s', () => {
    for (const source of SOURCES) {
      const { f, routes, pushes, rests, shot, tell, pool } = fallen();
      const r = f.state.rider;
      const at = { ...r.pos };
      AWAITED.rise(f, source);
      expect(r.hp, source).toBe(r.maxHp * settingNumber('revive_health'));
      expect([shot.phase, tell.phase, pool.phase], source).toEqual(['spent', 'spent', 'live']);
      expect(pushes, source).toEqual([[at, settingNumber('revive_push_radius_l'), settingNumber('revive_push_distance_l')]]);
      expect(rests, source).toEqual([[settingNumber('revive_boss_rest_s')]]);
      expect(r.safetyUntil, source).toBe(f.state.clock.tick + ticksOf(settingNumber('revive_safety_s')));
      expect(AWAITED.revived(f), source).toMatchObject([{ source }]);
      // He is up: the death step that follows opens no prompt and ends no run.
      rider.death(f.state, f.ctx);
      expect(f.state.run.overlay, source).toBeNull();
      expect(routes, source).toEqual([]);
    }
  });

  it.skip('SKIPPED until B1 (STORES.md l.184; CONTRACT 3 item 7): the two sources give the same rise: the whole state is equal but for the charge and extraTryUsed, and the events but for their source', () => {
    const [byCharge, byTry] = SOURCES.map((source) => {
      const fall = fallen();
      AWAITED.rise(fall.f, source);
      const events = fall.f.ctx.takeEvents().map((e) => ({ ...e, source: undefined }));
      return { state: risen(fall.f), events, pushes: fall.pushes, rests: fall.rests };
    });
    expect(byTry).toEqual(byCharge);
  });

  it.skip('SKIPPED until B1 (STORES.md l.184; CONTRACT 3 item 7): the Revive\'s rise spends one charge and leaves extraTryUsed false', () => {
    const { f } = fallen();
    AWAITED.rise(f, 'revive');
    expect(f.state.rider.reviveLeft).toBe(settingNumber('revive_charges') - 1);
    expect(AWAITED.extraTryUsed(f)).toBe(false);
  });

  it.skip('SKIPPED until B1 (STORES.md l.184; CONTRACT 3 item 7): the extra try\'s rise spends no charge and sets extraTryUsed, with the Revive bought or not (STORES.md l.620, l.622, l.631 "Revives left counts bought charges only")', () => {
    for (const start of [{}, BOUGHT]) {
      const { f } = fallen(start);
      const charges = f.state.rider.reviveLeft;
      AWAITED.rise(f, 'extraTry');
      expect(f.state.rider.reviveLeft).toBe(charges);
      expect(AWAITED.extraTryUsed(f)).toBe(true);
      expect(f.state.rider.hp).toBe(f.state.rider.maxHp * settingNumber('revive_health'));
    }
  });

  it.skip('SKIPPED until B1 (STORES.md l.184; CONTRACT 3 item 7 names state.stats.rises): a rider who owns the Revive can rise twice in a run, once by each, and each is counted as a use (STORES.md l.624, l.631)', () => {
    const { f, pool } = fallen();
    expect(AWAITED.rises(f)).toBe(0);
    SOURCES.forEach((source, i) => {
      if (i > 0) {
        // Past the safety of the rise before, with the pool gone (its hit would shield him from the next
        // one), a second hit that takes all his health.
        pool.phase = 'spent';
        f.state.clock.tick = f.state.rider.safetyUntil + 1;
        hazard(f, { kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: 0 }, 'Heavy', { own: { raw: f.state.rider.maxHp } });
        rider.takeHits(f.state, f.ctx);
        expect(f.state.rider.hp).toBe(0);
      }
      AWAITED.rise(f, source);
      expect(AWAITED.rises(f)).toBe(i + 1);
    });
    expect(AWAITED.rises(f)).toBe(SOURCES.length);
    expect(f.state.rider.reviveLeft).toBe(settingNumber('revive_charges') - 1);
    expect(AWAITED.extraTryUsed(f)).toBe(true);
  });
});
