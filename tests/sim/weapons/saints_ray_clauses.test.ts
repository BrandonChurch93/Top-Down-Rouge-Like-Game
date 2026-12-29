// SAINT'S RAY, CLAUSE BY CLAUSE (src/sim/weapons/saints_ray.ts; game-plan/BALANCE-weapons.md l.843 to l.886,
// the weapon; l.139, its timing; l.79, the rule of an attack's timings under Attack speed).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "take the next of them in that
// order"): 104 hand-written changes of saints_ray.ts, one at a time, were run against the weapon's own test
// (saints_ray.test.ts), then against the 14 other quick files of tests/sim/weapons that run its tick, then
// against eight files outside this folder that name it, then against the long files props_beyond_reach.test.ts
// and props_edges.test.ts. Each case below holds a clause that every one of them left green. What the file
// does not hold, and why, stands in work/reports/weapons_helper.md.
//
// No number of the game is typed here: every one is read from the data or from what the weapon said. The
// test's own numbers (twice, a half, its nearness) are named and are no numbers of the game.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { CLOCKWISE, rightOf, shapeBox } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, SimEvent, Vec } from '../../../src/sim/contract/index';
import { TURN, facingAngle } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, ridden, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'saints_ray';
const rows = checkRows(ID);
const first = rows[0]!;
const cooldown = (r: CheckRow) => rowSetting('w_ray_cooldown_s', r);
const sweep = (r: CheckRow) => rowSetting('w_ray_sweep_s', r);
const length = (r: CheckRow) => rowSetting('w_ray_length_L', r);
const beams = (r: CheckRow) => rowSetting('w_ray_beams', r);
const windupS = settingNumber('w_ray_windup_s');
const width = settingNumber('w_ray_width_L');
const cap = settingNumber('w_ray_length_cap_L');
const area = settingNumber('area_mult_cap');
const floorS = settingNumber('cooldown_min_s');

/** The test's own: twice, a half, a quarter. No numbers of the game. */
const TWICE = 2;
const HALF = 1 / TWICE;
const QUARTER = HALF * HALF;
/** The test's own nearness of two lengths worked two ways: far under any length of the game. */
const NEAR = Math.sqrt(Number.EPSILON);

/** The beam's reach under the most Area: the row's length times Area, never past the Ray's cap (l.858, l.859). */
const reach = (r: CheckRow) => Math.min(length(r) * area, cap);
const appearT = (fx: Fixture) => fx.ctx.ticks(windupS);
const turnT = (fx: Fixture, r: CheckRow) => fx.ctx.ticks(sweep(r));
const hitsOf = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
const place = (p: Vec): Vec => ({ x: p.x, y: p.y });

/**
 * A still body `along` L out on the line a share `turn` of a full circle clockwise from the facing, and
 * `across` L to that line's clockwise side (under nothing: the side the beam turns away from).
 */
function put(fx: WeaponFixture, along: number, across: number, turn: number): Enemy {
  const a = facingAngle(fx.state) + CLOCKWISE * turn * TURN;
  const side = rightOf(a);
  return still(fx, cos(a) * along + cos(side) * across, sin(a) * along + sin(side) * across);
}

/** The knight stands away from the field's own middle, before any body is laid: by the row's length and by the cap, no place of the game. */
function away(fx: WeaponFixture, r: CheckRow): void {
  fx.state.rider.pos.x += length(r);
  fx.state.rider.pos.y += cap;
}

/**
 * The build at the plan's shortest period (cooldown_min_s): the Attack speed that takes the row's cooldown to
 * it. The period is then shorter than the sweep, so every timing of the attack is multiplied by period / sweep
 * (l.79, l.871). The whole ticks of the wind-up, of the full circle and of the period, by that rule.
 */
function fast(fx: WeaponFixture, r: CheckRow): { appear: number; turn: number; period: number } {
  fx.state.build.derived.attackRateMult = cooldown(r) / floorS;
  const period = Math.max(floorS, cooldown(r) / fx.state.build.derived.attackRateMult);
  const scale = period / sweep(r);
  return { appear: fx.ctx.ticks(windupS * scale), turn: fx.ctx.ticks(sweep(r) * scale), period: fx.ctx.ticks(period) };
}

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** Step 7 alone for `ticks` ticks (helper.ts, `run`), with the beats `end` of the weapon. */
function ends(fx: WeaponFixture, ticks: number): Fired[] {
  const fired: Fired[] = [];
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID && e.beat === 'end') fired.push(e);
    fx.state.clock.tick += 1;
  }
  return fired;
}

describe('Saint\'s Ray: a body is met by its hurt circle', () => {
  it('keeps the pass available when a hurt circle clears the tip diagonally', () => {
    const fx = weaponFixture(ID, first.rank, first.form);
    const radius = width * HALF;
    // Each projection overlaps, but the nearest corner is more than a radius away.
    const gap = radius * (1 - QUARTER);
    const foe = put(fx, length(first) + gap, -(width * HALF + gap), 0);
    foe.hurtRadius = radius;
    run(fx, appearT(fx) + 1);
    expect(hitsOf(fx, foe)).toHaveLength(0);
    const dir = facingAngle(fx.state) + CLOCKWISE * TURN / turnT(fx, first);
    fx.state.rider.pos = { x: foe.pos.x - length(first) * cos(dir), y: foe.pos.y - length(first) * sin(dir) };
    run(fx, 2);
    expect(hitsOf(fx, foe).map(h => h.tick)).toEqual([appearT(fx) + 1]);
  });

  it('a body whose circle touches the beam\'s corner behind its root, or the corner past its tip, is hit on the tick the beam appears', () => {
    const r = first;
    const fx = weaponFixture(ID, r.rank, r.form);
    const half = width * HALF;
    // The body's own size: as far across as the beam is to one side.
    const size = half;
    // Each centre lies half the body's size out from a corner of the beam, both along and across, on the side
    // the beam turns away from: off the strip, its circle over the corner.
    const behind = put(fx, -size * HALF, -(half + size * HALF), 0);
    const past = put(fx, length(r) + size * HALF, -(half + size * HALF), 0);
    behind.hurtRadius = size;
    past.hurtRadius = size;
    // The body by the root is touched by the strip and not by the root's own point.
    expect(Math.hypot(size * HALF, half + size * HALF)).toBeGreaterThan(size);
    // The same two places with no size: the strip does not reach the centres.
    const bare = [put(fx, -size * HALF, -(half + size * HALF), 0), put(fx, length(r) + size * HALF, -(half + size * HALF), 0)];
    run(fx, fx.ctx.ticks(cooldown(r)));
    for (const e of [behind, past]) expect(hitsOf(fx, e).map((h) => h.tick)).toEqual([appearT(fx)]);
    for (const e of bare) expect(hitsOf(fx, e).some((h) => h.tick === appearT(fx))).toBe(false);
  });
});

describe('Saint\'s Ray: Area scales the width and the length, the length never past the cap (l.858, l.859)', () => {
  for (const r of rows) {
    it(`${r.label}: with the most Area the beam is wider and longer on the tick it appears, and no longer than the cap`, () => {
      const half = width * HALF;
      const lay = (fx: WeaponFixture) => ({
        // Beside the beam on the side it turns away from, between its half width and that times Area.
        wide: put(fx, length(r) * HALF, -(half + half * area) * HALF, 0),
        // On that side inside the half width, between the row's length and the reach under Area.
        long: put(fx, (length(r) + reach(r)) * HALF, -half * HALF, 0),
        // As far out, just past the line the beam stands on at the end of its first tick's turn.
        ahead: put(fx, (length(r) + reach(r)) * HALF, half * HALF, 1 / turnT(fx, r)),
      });
      expect(cap).toBeGreaterThanOrEqual(length(r));
      expect(length(r) * area).toBeGreaterThan(cap);
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = area;
      const grown = lay(fx);
      // Between the cap and the row's length times Area, a quarter turn round: the cap holds the beam short of it.
      const beyond = put(fx, (cap + length(r) * area) * HALF, 0, QUARTER);
      run(fx, fx.ctx.ticks(cooldown(r)));
      for (const e of Object.values(grown)) {
        expect(hitsOf(fx, e).length).toBe(beams(r));
        expect(hitsOf(fx, e)[0]!.tick).toBe(appearT(fx));
      }
      expect(hitsOf(fx, beyond).length).toBe(0);
      // Without Area the beam reaches none of the three on the tick it appears.
      const plain = weaponFixture(ID, r.rank, r.form);
      const bare = lay(plain);
      run(plain, plain.ctx.ticks(cooldown(r)));
      for (const e of Object.values(bare)) expect(hitsOf(plain, e).some((h) => h.tick === appearT(plain))).toBe(false);
    });
  }
});

describe('Saint\'s Ray: under Attack speed the sweep scales only when the cooldown is shorter than it (l.79, l.871)', () => {
  for (const r of rows) {
    it(`${r.label}: at the shortest period the wind-up and the circle are scaled by period / sweep; a foe between two ticks' beams is hit once a pass a beam; the beat end says last only when no sweep is open`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      away(fx, r);
      fx.state.build.derived.areaMult = area;
      const was = fx.state.build.derived.attackRateMult;
      expect(floorS).toBeLessThan(sweep(r));
      const t = fast(fx, r);
      // One body in the middle of each tick's turn, past the row's own length and inside the reach under Area:
      // farther from both lines the beam stands on that tick than the beam is wide to one side.
      const out = (length(r) + reach(r)) * HALF;
      expect(out * sin((TURN / t.turn) * HALF)).toBeGreaterThan(width * HALF * area);
      const ring = Array.from({ length: t.turn }, (_, k) => put(fx, out, 0, (k + HALF) / t.turn));
      // The next cast is laid no later than the tick this circle is done, and its beam appears after it.
      expect(t.period).toBeLessThanOrEqual(t.appear + t.turn - 1);
      expect(t.period + t.appear).toBeGreaterThanOrEqual(t.appear + t.turn);
      const during = ends(fx, t.appear + t.turn);
      ring.forEach((e, k) => {
        // Each beam comes to the body on the tick its turn crosses the body's line: the beams stand evenly round.
        const want = Array.from({ length: beams(r) }, (_, b) => {
          const share = (k + HALF) / t.turn - b / beams(r);
          return t.appear + Math.floor((share - Math.floor(share)) * t.turn);
        }).sort((a, b) => a - b);
        expect(hitsOf(fx, e).map((h) => h.tick)).toEqual(want);
      });
      // The circle is done on its last tick, from the knight's place; another sweep of the weapon is open then.
      expect(during.map((e) => e.tick)).toEqual([t.appear + t.turn - 1]);
      expect(during[0]!.last).toBe(false);
      expect(place(during[0]!.pos)).toEqual(place(fx.state.rider.pos));
      // The Attack speed is taken off: the sweeps still open end one by one, and only the last of them says last.
      fx.state.build.derived.attackRateMult = was;
      const after = ends(fx, fx.ctx.ticks(cooldown(r)));
      const early = after.slice(0, -1);
      expect(early.length).toBeGreaterThan(0);
      expect(early.every((e) => e.last === false)).toBe(true);
      expect(after.at(-1)!.last).toBe(true);
    });
  }
});

describe('Saint\'s Ray: what the scene is told (contract 3, W1; the tell, the lead\'s ruling of Dec 6, 2026)', () => {
  for (const r of rows) {
    it(`${r.label}: with the most Area and a knight who rides, the tell and the beam are said from his place at their grown size, for the ticks they stand and no tick more`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      away(fx, r);
      // He has ridden along neither axis of the ground: an eighth of a turn off it.
      ridden(fx, cos(TURN * QUARTER * HALF), sin(TURN * QUARTER * HALF));
      fx.state.build.derived.areaMult = area;
      const appear = appearT(fx);
      const turn = turnT(fx, r);
      const half = width * HALF * area;
      const mine = () => fx.state.shapes.filter((s) => s.weapon === ID);
      /** The box from the knight's place out along an angle, as the contract lays a lane. */
      const lane = (angle: number) => {
        const at = fx.state.rider.pos;
        return shapeBox(at.x, at.y, at.x + cos(angle) * reach(r), at.y + sin(angle) * reach(r), half) as unknown as Record<string, number | string>;
      };
      const same = (got: unknown, want: Record<string, number | string>) =>
        Object.entries(want).every(([k, v]) => {
          const g = (got as Record<string, number | string>)[k];
          return typeof v === 'number' ? typeof g === 'number' && Math.abs(g - v) <= NEAR : g === v;
        });
      let start = facingAngle(fx.state);
      const cast = fx.state.clock.tick;
      const span = fx.ctx.ticks(cooldown(r));
      expect(span).toBeGreaterThan(appear + turn);
      for (let tick = cast; tick < cast + span; tick++) {
        rideStraight(fx);
        if (tick === cast + appear) start = facingAngle(fx.state);
        weapons.fire(fx.state, fx.ctx);
        const shapes = mine();
        if (tick < cast + appear) {
          expect(shapes.length).toBe(beams(r));
          shapes.forEach((s, b) => {
            expect([s.phase, s.from, s.until]).toEqual(['tell', cast, cast + appear - 1]);
            expect(same(s.shape, lane(facingAngle(fx.state) + (b * TURN) / beams(r)))).toBe(true);
          });
        } else if (tick < cast + appear + turn) {
          expect(shapes.length).toBe(beams(r));
          shapes.forEach((s, b) => {
            expect([s.phase, s.from, s.until]).toEqual(['live', cast + appear, cast + appear + turn - 1]);
            // Where the beam stands at the end of this tick's turn.
            expect(same(s.shape, lane(start + (CLOCKWISE * TURN * (tick - cast - appear + 1)) / turn + (b * TURN) / beams(r)))).toBe(true);
          });
        } else {
          expect(shapes.length).toBe(0);
        }
        fx.state.clock.tick += 1;
      }
    });
  }
});

describe('Saint\'s Ray: each foe is hit once a pass (l.139, "turns one full circle")', () => {
  it('a foe that comes to a place the beam has passed is not hit on that pass, and is hit on the next', () => {
    const r = first;
    const fx = weaponFixture(ID, r.rank, r.form);
    const appear = appearT(fx);
    const turn = turnT(fx, r);
    const done = appear + Math.floor(turn * HALF);
    run(fx, done);
    // The beam stands half a turn round: a quarter turn round lies behind it.
    const late = put(fx, length(r) * HALF, 0, QUARTER);
    run(fx, appear + turn - done);
    expect(hitsOf(fx, late).length).toBe(0);
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect(hitsOf(fx, late).length).toBe(beams(r));
  });

  it('a body that is no target is not hit; the one beside it is', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const hidden = put(fx, length(r) * HALF, 0, QUARTER);
      const seen = put(fx, length(r) * HALF, 0, QUARTER);
      hidden.targetable = false;
      run(fx, fx.ctx.ticks(cooldown(r)));
      expect(hitsOf(fx, hidden).length).toBe(0);
      expect(hitsOf(fx, seen).length).toBe(beams(r));
    }
  });

  // AS BUILT (the builder's PICK in saints_ray.ts: "for a guard a beam's pass is a direct hit from the beam's
  // root, the knight's place, as a cut's is; no pierce"): held here as it stands, so that a change of it is seen.
  it('a pass is a direct hit from the knight\'s place and says no pierce', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      away(fx, r);
      const foe = put(fx, length(r) * HALF, 0, QUARTER);
      run(fx, fx.ctx.ticks(cooldown(r)));
      const mine = hitsOf(fx, foe);
      expect(mine.length).toBe(beams(r));
      for (const h of mine) {
        expect(h.kind).toBe('direct');
        expect(h.pierces === true).toBe(false);
        expect(place(h.from!)).toEqual(place(fx.state.rider.pos));
      }
    }
  });
});
