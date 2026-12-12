// THE RIDER DOES NOT MOVE DURING THE FINISH (game-plan/ENEMIES-lords.md l.847, the Level clear: "Hold through
// the visible six-pose death and ring release (`lord_death_s`, 3.0 s), then the `victory_settle_s` pickup cue,
// before opening Victory (exact rules F4). The rider does not move during the finish.").
//
// The lead's order of Dec 11, 2026, 8:02 PM MT (fr10zd, on row O3245): "MEASURE ONE THING MORE: with a steer
// held through his death, does the knights place change in the 180 steps, and by how much. If it does, that
// is a fault of its own with its red".
//
// WHAT IS RIDDEN. The lord's fight of every land that has a lord, in the real loop (tests/sim/boss/lords/
// union-ride.ts, lordRide), struck to his last phase by the boss's own damage. The knight is steered at full
// tilt at the end of the ring that lies beyond its middle from where he stands, for a count of ticks (the
// test's teeth: that steer moves him); the killing hit falls; the same steer is held to the end of the death.
// WHAT IS HELD: on every tick of his death the knight's place is the place he had on its first tick.
// THE CONTROL: the stick let go and the knight at rest before the hit, he stands through the death.
// WHAT IS PRINTED AND NOT HELD: how far he came (the most from the first tick's place, and the way ridden).
// NOT HELD HERE: the ring's release and the victory_settle_s after the death (the order names the death's
// ticks), what the camera does, the knight's picture.
//
// No number of the game is typed: the death's length is read by name.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { LANDS, lordRide } from '../boss/lords/union-ride';
import type { LordRide } from '../boss/lords/union-ride';

/** The file's own time limit, the machine's clock alone: a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const PER_CENT = 100;
/** What a place may stand off itself by the arithmetic alone, in L: no number of the game. */
const SMALL = 1 / (PER_CENT * PER_CENT * PER_CENT);
/** The ticks the knight is steered before the killing hit, to show the steer moves him. A test's own number. */
const TEETH_TICKS = 30;

const DEATH = ticksOf(settingNumber('lord_death_s'));

interface Finish {
  /** How far the steer carried him over TEETH_TICKS before the hit, in L. */
  before: number;
  /** The ticks of his death. */
  ticks: number;
  /** Over his death: the most the knight stood from his place of its first tick, and the way he rode, in L. */
  most: number; way: number;
}

function atLastPhase(land: number): LordRide {
  const r = lordRide(land, 1);
  for (let p = 1; p < r.phases; p++) {
    r.strike();
    r.until(() => r.own().step === 'break', `the break after phase ${p}`, 'in');
    r.until(() => r.own().step !== 'break', `the end of the break after phase ${p}`, 'in');
  }
  return r;
}

/** The killing hit, and his death with `steer` told on every tick of it (null: nothing is told). */
function finish(r: LordRide, steer: { x: number; y: number } | null, before: number): Finish {
  r.strike();
  const out: Finish = { before, ticks: 0, most: 0, way: 0 };
  let first: { x: number; y: number } | null = null;
  let last: { x: number; y: number } | null = null;
  let seen = -1;
  r.until(() => {
    const fight = r.state.boss;
    if (fight === null || fight.stage === 'dead') return true;
    if (fight.stage === 'dying' && r.state.clock.tick !== seen) {
      seen = r.state.clock.tick;
      const p = { x: r.state.rider.pos.x, y: r.state.rider.pos.y };
      if (first === null) first = p;
      if (last !== null) out.way += Math.hypot(p.x - last.x, p.y - last.y);
      last = p;
      out.ticks += 1;
      out.most = Math.max(out.most, Math.hypot(p.x - first.x, p.y - first.y));
    }
    return false;
  }, 'the end of his death', steer ?? 'still');
  return out;
}

/** A steer held through his death: at the end of the ring beyond its middle from where the knight stands. */
function steered(land: number): Finish {
  const r = atLastPhase(land);
  const ring = r.state.boss!.ring!;
  const dx = ring.x - r.state.rider.pos.x, dy = ring.y - r.state.rider.pos.y;
  const d = Math.hypot(dx, dy);
  // A knight on the very middle rides the ring's first bearing.
  const end = d > 0 ? { x: ring.x + (dx / d) * ring.r, y: ring.y + (dy / d) * ring.r } : { x: ring.x + ring.r, y: ring.y };
  const from = { x: r.state.rider.pos.x, y: r.state.rider.pos.y };
  for (let i = 0; i < TEETH_TICKS; i++) r.step(end);
  return finish(r, end, Math.hypot(r.state.rider.pos.x - from.x, r.state.rider.pos.y - from.y));
}

/** The stick let go (a steer of nothing, told once: a steer stands until the next) and the knight at rest before the hit. */
function atRest(land: number): Finish {
  const r = atLastPhase(land);
  r.state.rider.hp = r.held();
  r.events.push(...r.sim.step([{ type: 'steer', x: 0, y: 0 }]).events);
  let last: { x: number; y: number } | null = null;
  r.until(() => {
    const rests = last !== null && Math.hypot(r.state.rider.pos.x - last.x, r.state.rider.pos.y - last.y) === 0;
    last = { x: r.state.rider.pos.x, y: r.state.rider.pos.y };
    return rests;
  }, 'the knight at rest', 'still');
  return finish(r, null, 0);
}

describe('the finish of a lord\'s fight: the rider does not move (ENEMIES-lords.md l.847)', () => {
  for (const land of LANDS) {
    it(`land ${land}: a steer held through the lord's death does not move the knight`, () => {
      const f = steered(land);
      console.log(`LORD-FINISH land ${land}, a steer held: before the hit it carried him ${f.before} L in ${TEETH_TICKS} ticks; ticks of the death ${f.ticks} (lord_death_s ${DEATH}); over them he stood at most ${f.most} L from his place of its first tick, the way ridden ${f.way} L`);
      // The test's teeth: the steer moves him before the hit, and the death ran its whole time.
      expect(f.before).toBeGreaterThan(SMALL);
      expect(f.ticks).toBe(DEATH);
      expect(f.most, 'the most the knight stood from his place of the first tick of the death, in L').toBeLessThanOrEqual(SMALL);
    });
  }

  it(`land ${LANDS[0]} (the control): the stick let go and the knight at rest, he stands through the death`, () => {
    const f = atRest(LANDS[0]!);
    console.log(`LORD-FINISH land ${LANDS[0]}, the stick let go: ticks of the death ${f.ticks}; he stood at most ${f.most} L from his place of its first tick`);
    expect(f.ticks).toBe(DEATH);
    expect(f.most).toBeLessThanOrEqual(SMALL);
  });
});
