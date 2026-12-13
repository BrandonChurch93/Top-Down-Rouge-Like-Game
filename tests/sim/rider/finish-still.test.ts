// ROW O3265 OF THE KEEPER'S LIST: THE RIDER DOES NOT MOVE DURING THE FINISH (game-plan/ENEMIES-lords.md l.847,
// the Level clear: "Hold through the visible six-pose death and ring release (`lord_death_s`, 3.0 s), then the
// `victory_settle_s` pickup cue, before opening Victory (exact rules F4). The rider does not move during the
// finish."). The fault, found by floor reader 10 on the lead's order of Dec 11, 2026, 8:02 PM MT (his red,
// tests/sim/integration/lord-finish-rider-still.test.ts, the real loop in every land that has a lord): with a
// steer held through a lord's death the knight rode on.
//
// The contract tells the death as the fight's stage 'dying' (src/sim/contract/types.ts, BossStage: "'dying' runs
// for lord_death_s after victory locks, with damage stopped"), a stage a lord alone has. After it the ring
// breaks and the level settles, where no step 5 runs (the loop's settleTick).
//
// The clauses, on a stage of the rider alone with a lord's fight laid by hand in a stage, as
// tests/sim/field/receipt-stages.test.ts lays one:
//  (1) each of the eight ways ridden up to speed, then his death with the steer held: on every tick of
//      lord_death_s his place is his place at the hit, to the bit, his velocity nothing, his prev his pos.
//  (2) the control: in every other stage, and with no fight, the same steer moves him (the plan's own word of a
//      break, ENEMIES-lords.md l.846: "The rider can steer and see the body change throughout
//      `lord_phase_break_s`").
//  (3) what the page hears: he stopped, told once on the death's first tick, and nothing more of him through it.
//  (4) a stick turned in his death turns nothing: his way forward and the side his picture shows stand.
//  (5) he stands at once and is at a stand: what he rides after it he rides from a standstill.
//  (6) a knight who stood before the hit is told nothing.
// And the real loop once, the first land that has a lord (tests/sim/boss/lords/union-ride.ts): the steer held
// from before the killing hit to the run's end, his place stands from the first tick of the death to the end.
//
// No number of the game is typed: the death's length and the rider's times are settings.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { BossStage, Fixture, SimEvent, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { LANDS, lordRide } from '../boss/lords/union-ride';
import { body } from './helpers';
import { RIDE_LIMIT_MS, TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** Long enough to be at his whole speed. */
const WHILE = (ACCEL + STOP) * TWO;
const DEATH = ticksOf(settingNumber('lord_death_s'));
const PHASES = settingNumber('lord_phases');
/** The eight ways of the compass and the diagonals, at the whole tilt. */
const WAYS: readonly Vec[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => ({ x: x! * STEER_GRID, y: y! * STEER_GRID }));
/** Every stage of the contract but his death, and no fight at all. */
const OTHER: readonly (BossStage | null)[] = [null, 'warning', 'fight', 'break', 'dead'];

/** A lord's fight laid by hand in a stage; its ring so wide that no wall of it is met. */
function laid(stage: BossStage | null): Fixture {
  const f = makeFixture({ modules: { rider } });
  if (stage === null) return f;
  const far = f.state.view.w * DEATH;
  const lord = body(f, far, far, { form: 'boss', hpClass: 'Lord', owner: 'boss', contact: false, targetable: stage === 'fight' });
  f.state.boss = {
    fight: 0, last: true, card: 'test-lord', enemyId: lord.id, stage, warningUntil: 0,
    ring: { x: 0, y: 0, r: far * TWO, locked: stage !== 'warning' }, open: false, openUntil: 0, own: {},
    phase: PHASES, phases: PHASES,
  };
  return f;
}
function steer(f: Fixture, s: Vec): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: s.x, y: s.y, tick: f.state.run.gateTick });
}
/** `n` steps of step 5; what was told on them. */
function ride(f: Fixture, n: number, each?: () => void): SimEvent[] {
  const told: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
    told.push(...f.ctx.takeEvents());
    each?.();
  }
  return told;
}
const placeOf = (f: { state: Fixture['state'] }): Vec => ({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
const ofRider = (told: readonly SimEvent[]): SimEvent[] => told.filter((e) => e.type === 'riderMoved' || e.type === 'riderTurned' || e.type === 'riderBumped');
/** Ridden `way` up to speed in the fight, then the killing hit: the stage is his death. */
function atTheHit(way: Vec): Fixture {
  const f = laid('fight');
  steer(f, way);
  ride(f, WHILE);
  f.state.boss!.stage = 'dying';
  return f;
}

describe('the finish of a lord\'s fight: the rider does not move (ENEMIES-lords.md l.847; row O3265)', () => {
  it.each(WAYS)('(1) ridden ($x, $y) up to speed, the steer held through his death: he stands where the hit found him on every tick', (way) => {
    const f = atTheHit(way);
    const at = placeOf(f);
    // The test's teeth: the steer had moved him.
    expect(at.x !== 0 || at.y !== 0).toBe(true);
    let ticks = 0;
    ride(f, DEATH, () => {
      ticks += 1;
      steer(f, way);
      expect(f.state.rider.pos, `tick ${ticks} of his death`).toEqual(at);
      expect(f.state.rider.prev, `tick ${ticks} of his death`).toEqual(at);
      expect(f.state.rider.vel, `tick ${ticks} of his death`).toEqual({ x: 0, y: 0 });
    });
    expect(ticks).toBe(DEATH);
  });

  it.each(OTHER.map((stage) => ({ stage })))('(2) the control, stage $stage: the same steer moves him on every tick', ({ stage }) => {
    for (const way of WAYS) {
      const f = laid(stage);
      steer(f, way);
      ride(f, WHILE);
      let last = placeOf(f);
      ride(f, DEATH, () => {
        const now = placeOf(f);
        expect(now.x !== last.x || now.y !== last.y, `${way.x}, ${way.y}`).toBe(true);
        last = now;
      });
    }
  });

  it.each(WAYS)('(3) ridden ($x, $y): that he stopped is told once, on the first tick of the death, and nothing more of him through it', (way) => {
    const f = atTheHit(way);
    // An event holds the tick it was sent on beside its own words (the context lays it): the words alone.
    const first = ofRider(ride(f, 1)).map((e) => (e.type === 'riderMoved' ? `${e.type}, moving ${e.moving}` : e.type));
    expect(first).toEqual(['riderMoved, moving false']);
    expect(ofRider(ride(f, DEATH - 1))).toEqual([]);
  });

  it.each(WAYS)('(4) ridden ($x, $y): a stick turned in his death turns nothing: his way forward and his picture\'s side stand', (way) => {
    const f = atTheHit(way);
    const dir = { x: f.state.rider.dir.x, y: f.state.rider.dir.y };
    const facing = f.state.rider.facing;
    for (const turned of WAYS) {
      steer(f, turned);
      const told = ride(f, STOP + 1);
      expect(f.state.rider.dir, `${turned.x}, ${turned.y}`).toEqual(dir);
      expect(f.state.rider.facing, `${turned.x}, ${turned.y}`).toBe(facing);
      expect(told.filter((e) => e.type === 'riderTurned')).toEqual([]);
    }
    // The stick let go in his death turns nothing either (no look back of the let-go across it).
    steer(f, { x: 0, y: 0 });
    ride(f, STOP + 1);
    expect(f.state.rider.dir).toEqual(dir);
    expect(f.state.rider.facing).toBe(facing);
  });

  it.each(WAYS)('(5) ridden ($x, $y): he is at a stand at once: what he rides after it is the first stride of a start', (way) => {
    const f = atTheHit(way);
    ride(f, 1);
    const at = placeOf(f);
    // The fight told over by hand (no stage of the loop: the level settles after his death): the same steer.
    f.state.boss = null;
    steer(f, way);
    ride(f, 1);
    const fresh = laid(null);
    steer(fresh, way);
    ride(fresh, 1);
    expect(f.state.rider.vel).toEqual(fresh.state.rider.vel);
    expect(f.state.rider.pos.x !== at.x || f.state.rider.pos.y !== at.y).toBe(true);
  });

  it('(6) a knight who stood before the hit, the stick at rest: nothing of him is told through the death, and he stands', () => {
    const f = laid('fight');
    ride(f, WHILE);
    f.state.boss!.stage = 'dying';
    const at = placeOf(f);
    expect(ofRider(ride(f, DEATH))).toEqual([]);
    expect(f.state.rider.pos).toEqual(at);
  });
});

describe('the finish of a lord\'s fight on the real loop (row O3265)', () => {
  it(`land ${LANDS[0]}: the steer held from before the killing hit to the run's end: his place stands from the first tick of the death`, () => {
    const r = lordRide(LANDS[0]!, 1);
    for (let p = 1; p < r.phases; p++) {
      r.strike();
      r.until(() => r.own().step === 'break', `the break after phase ${p}`, 'in');
      r.until(() => r.own().step !== 'break', `the end of the break after phase ${p}`, 'in');
    }
    // At the far end of the ring from where he stands: a way that is open for longer than the ride.
    const ring = r.state.boss!.ring!;
    const dx = ring.x - r.state.rider.pos.x;
    const dy = ring.y - r.state.rider.pos.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const end = d > 0 ? { x: ring.x + (dx / d) * ring.r, y: ring.y + (dy / d) * ring.r } : { x: ring.x + ring.r, y: ring.y };
    const from = placeOf(r);
    for (let i = 0; i < WHILE; i++) r.step(end);
    // The test's teeth: the steer moves him before the hit.
    expect(placeOf(r)).not.toEqual(from);
    r.strike();
    let first: Vec | null = null;
    let dying = 0;
    const moved: string[] = [];
    r.until(() => {
      const stage = r.state.boss === null ? 'none' : r.state.boss.stage;
      if (first === null && stage === 'dying') first = placeOf(r);
      if (first !== null) {
        if (stage === 'dying') dying += 1;
        const now = placeOf(r);
        if (moved.length === 0 && (now.x !== first.x || now.y !== first.y)) moved.push(`tick ${r.state.clock.tick}, stage ${stage}, phase ${r.state.run.phase}`);
      }
      return r.state.run.end !== null;
    }, 'the run\'s end', end);
    expect(dying).toBeGreaterThanOrEqual(DEATH);
    expect(moved).toEqual([]);
    expect(r.state.run.end!.route).toBe('clear');
  }, RIDE_LIMIT_MS);
});
