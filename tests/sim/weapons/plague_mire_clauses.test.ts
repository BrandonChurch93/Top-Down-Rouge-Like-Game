// THE PLAGUE MIRE, CLAUSE BY CLAUSE (src/sim/weapons/plague_mire.ts; game-plan/BALANCE-weapons.md l.937 to
// l.984, the weapon; l.141, its timing).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "take the next of them in that
// order"): 99 hand-written changes of plague_mire.ts, one at a time, were run against the weapon's two own
// tests (plague_mire.test.ts, mire_anim_guard.test.ts), then against the 10 other quick files of
// tests/sim/weapons that run its tick, then against five files outside this folder that name it, then against
// the long files props_beyond_reach.test.ts and props_edges.test.ts. Each case below holds a clause that every
// one of them left green. What the file does not hold, and why, stands in work/reports/weapons_helper.md.
//
// No number of the game is typed here: every one is read from the data, from the plan's words (plan_words.ts)
// or from what the weapon said. The test's own number (twice) is named and is no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, Fixture, SimEvent, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { checkRows, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'plague_mire';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_mire_cooldown_s', r);
const count = (r: CheckRow) => rowSetting('w_mire_count', r);
const radius = (r: CheckRow) => rowSetting('w_mire_radius_L', r);
const lifeS = (r: CheckRow) => rowSetting('w_mire_life_s', r);
const windupS = settingNumber('w_mire_windup_s');
const grid = settingNumber('aim_densest_grid_L');
const spread = settingNumber('w_mire_spread_L_evolved');
const most = settingNumber('w_mire_max_pools');
const share = planWord('w_mire_place_gap_radii');
const area = settingNumber('area_mult_cap');
/** The farthest step of the aim's grid from the knight along one axis: no spot of the search lies past it. */
const edge = Math.floor(settingNumber('aim_reach_densest_L') / grid) * grid;

/** The test's own: twice. No number of the game. */
const TWICE = 2;

interface Laid { x: number; y: number; openAt: number; life: number; born: number }
const pools = (fx: WeaponFixture) => (fx.slot.own['pools'] ?? []) as unknown as Laid[];
const place = (p: Vec): Vec => ({ x: p.x, y: p.y });
const openAt = (fx: Fixture) => fx.ctx.ticks(windupS);
const blows = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status');
const rotOf = (e: Enemy) => (e.status['rot'] ?? []) as unknown[];
/** A step of the grid past the rule's gap and a pool's radius: a body there is reached by no pool laid nearer than the gap to another. */
const far = (r: CheckRow) => Math.ceil((share * radius(r) + radius(r)) / grid) * grid;
/** A pool's radius at an age of its life, before Area: the row's, and the Drowned Fen's growth evenly with the age (l.966). */
const reachAt = (r: CheckRow, age: number, life: number) => (r.form === 'evolved' ? radius(r) + (spread * age) / life : radius(r));

const shapesAt = (fx: WeaponFixture, at: Vec): WeaponShape[] =>
  fx.state.shapes.filter((s) => s.weapon === ID && s.shape.kind === 'circle' && s.shape.x === at.x && s.shape.y === at.y);

type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };
/** Step 7 alone for `ticks` ticks (helper.ts, `run`), with the beats `end` of each tick. */
function ends(fx: WeaponFixture, ticks: number, each?: (fx: Fixture) => void): Fired[] {
  const fired: Fired[] = [];
  for (let i = 0; i < ticks; i++) {
    each?.(fx);
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const tick = fx.state.clock.tick;
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID && e.beat === 'end') fired.push({ ...e, tick });
    fx.state.clock.tick += 1;
  }
  return fired;
}

describe('the Plague Mire: the place rule with three pools (w_mire_place_rule, l.948)', () => {
  const three = rows.find((r) => count(r) > TWICE)!;

  it('the third pool opens at least the rule\'s share of the radius from BOTH others, and each pool on its own spot along both axes', () => {
    const fx = weaponFixture(ID, three.rank, three.form);
    // Three groups, each smaller than the one before: by the knight, at the far edge of the aim's grid on
    // the other side (no spot holds it but those nearer than the gap to its own pool), and across.
    const big = [still(fx, grid, 0), still(fx, grid, 0), still(fx, grid, 0)];
    const mid = [still(fx, -edge, 0), still(fx, -edge, 0)];
    const small = still(fx, grid, far(three));
    run(fx, openAt(fx) + 1);
    const laid = pools(fx).map(place);
    expect(laid.length).toBe(count(three));
    for (const [i, a] of laid.entries()) {
      for (const b of laid.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(share * radius(three));
    }
    // Each body is in one pool: the second pool lies off the first along x, the third off both.
    for (const e of [...big, ...mid, small]) expect(blows(fx, e).length, `the body ${e.id}`).toBe(1);
  });

  it('with no spot far enough from the others the third pool opens on the densest again: the first, not the last laid', () => {
    const fx = weaponFixture(ID, three.rank, three.form);
    const big = [still(fx, 0, 0), still(fx, 0, 0)];
    const lone = still(fx, -edge, 0);
    run(fx, openAt(fx) + 1);
    const laid = pools(fx).map(place);
    expect(laid.length).toBe(count(three));
    expect(laid[1]).not.toEqual(laid[0]);
    expect(laid.slice(TWICE)).toEqual(laid.slice(TWICE).map(() => laid[0]));
    // "a foe inside k pools takes k ticks" (l.948).
    for (const e of big) expect(blows(fx, e).length).toBe(count(three) - 1);
    expect(blows(fx, lone).length).toBe(1);
  });
});

describe('the Plague Mire: the aim reads the pool\'s radius as Area made it (l.968, "using the pool radius", "Area scales the radius")', () => {
  it('a body past the row\'s radius and inside the radius under Area is under a pool at the knight\'s own spot', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.areaMult = area;
    const x = Math.ceil(radius(r) / grid) * grid;
    expect(x).toBeGreaterThan(radius(r));
    expect(x).toBeLessThanOrEqual(radius(r) * area);
    const foe = still(fx, x, 0);
    run(fx, openAt(fx) + 1);
    // The nearest spot of the grid that holds the body within the pool's radius is the knight's own.
    expect(pools(fx).map(place)).toEqual([place(fx.state.rider.pos)]);
    expect(blows(fx, foe).length).toBe(1);
  });
});

describe('the Plague Mire: the pool as the scene is told of it (contract 3, W1)', () => {
  for (const r of [rows[0]!, evolved]) {
    it(`${r.label}: a pool is listed on its own place from the cast through the last tick of its life, its radius the row's and its growth under Area, and on no tick after`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = area;
      // A made build: no second cast while the first one's pools live.
      fx.state.build.derived.attackRateMult = 1 / TWICE;
      expect(cooldown(r) * TWICE).toBeGreaterThan(windupS + lifeS(r));
      // A body far enough that its pool is not at the knight's place.
      const foe = still(fx, Math.ceil((TWICE * radius(r) * area) / grid) * grid, 0);
      run(fx, 1);
      const first = pools(fx)[0]!;
      const at = place(first);
      expect(at).not.toEqual(place(fx.state.rider.pos));
      const here = pools(fx).filter((p) => p.x === at.x && p.y === at.y).length;
      const life = fx.ctx.ticks(lifeS(r));
      const open = openAt(fx);
      expect(first.openAt).toBe(open);
      for (let t = 0; t < open + life; t++) {
        if (t > 0) run(fx, 1);
        const said = shapesAt(fx, at);
        expect(said.length, `tick ${t}`).toBe(here);
        const age = Math.max(t - open, 0);
        for (const s of said) {
          expect(s.shape.kind === 'circle' && s.shape.r, `tick ${t}`).toBeCloseTo(reachAt(r, age, life) * area);
          expect([s.from, s.until, s.phase], `tick ${t}`).toEqual([first.born, open + life - 1, t < open ? 'tell' : 'live']);
        }
      }
      // A hit of a pool is an area hit from the pool's place (l.939, a field), not from the knight's.
      expect(blows(fx, foe).length).toBeGreaterThan(0);
      for (const h of blows(fx, foe)) expect([h.kind, h.from]).toEqual(['area', at]);
      run(fx, 1);
      expect(shapesAt(fx, at)).toEqual([]);
      expect(pools(fx).length).toBe(0);
    });
  }
});

describe('the Plague Mire: the beat `end` is sent from the pool that closes (game-plan/SOUND.md l.333)', () => {
  it('the oldest pool closed for a new one says `end` from its own place, not from the newest\'s', () => {
    const r = evolved;
    const fx = weaponFixture(ID, r.rank, r.form);
    // A life long enough that only the cap closes a pool.
    fx.state.build.derived.durationMult = most;
    expect(most % count(r)).toBe(0);
    const casts = most / count(r);
    const period = fx.ctx.ticks(cooldown(r));
    // The knight rides on with the body beside him (helper.ts, rideStraight), so each cast lies on new ground.
    still(fx, grid, 0);
    run(fx, 1, rideStraight);
    const oldest = pools(fx).map(place);
    expect(oldest.length).toBe(count(r));
    expect(ends(fx, casts * period - 1, rideStraight)).toEqual([]);
    expect(pools(fx).length).toBe(most);
    expect(pools(fx).slice(-count(r)).map(place)).not.toEqual(oldest);
    const closed = ends(fx, 1, rideStraight);
    expect(closed.map((b) => place(b.pos))).toEqual(oldest);
    expect(closed.map((b) => b.last)).toEqual(oldest.map(() => false));
    expect(pools(fx).length).toBe(most);
  });

  it('two pools of one cast whose life ends on one tick each say `end` from their own place, the last alone `last`', () => {
    const r = rows.find((x) => count(x) === TWICE)!;
    const fx = weaponFixture(ID, r.rank, r.form);
    // A made build: no second cast while the first one's pools live.
    fx.state.build.derived.attackRateMult = 1 / TWICE;
    expect(cooldown(r) * TWICE).toBeGreaterThan(windupS + lifeS(r));
    still(fx, grid, 0);
    still(fx, grid, 0);
    still(fx, -edge, 0);
    run(fx, 1);
    const laid = pools(fx).map(place);
    expect(laid.length).toBe(TWICE);
    expect(laid[1]).not.toEqual(laid[0]);
    const life = fx.ctx.ticks(lifeS(r));
    const said = ends(fx, openAt(fx) + life);
    expect(said.map((b) => b.tick)).toEqual(laid.map(() => openAt(fx) + life));
    expect(said.map((b) => place(b.pos))).toEqual(laid);
    expect(said.map((b) => b.last)).toEqual(laid.map((_, i) => i === laid.length - 1));
  });
});

describe('the Plague Mire: a body a weapon may not hit (frame.ts, `foes`: alive and targetable)', () => {
  it('a body that is no target, standing in an open pool, is sent no tick and carries no Rot', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const on = still(fx, grid, 0);
    const under = still(fx, grid, 0);
    under.targetable = false;
    run(fx, openAt(fx) + 1);
    expect(blows(fx, on).length).toBe(1);
    expect(rotOf(on).length).toBe(1);
    expect(fx.hits.filter((h) => h.enemyId === under.id)).toEqual([]);
    expect(rotOf(under)).toEqual([]);
  });
});
