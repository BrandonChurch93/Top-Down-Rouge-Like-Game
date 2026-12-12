// THE IRON SNARES, CLAUSE BY CLAUSE (src/sim/weapons/iron_snares.ts; game-plan/BALANCE-weapons.md l.603 to
// l.652, the weapon; l.134, its timing; game-plan/BALANCE-build.md l.81, a status's basis).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "take the next of them in that
// order"): 149 hand-written changes of iron_snares.ts, one at a time, were run against the weapon's three own
// tests, then against the 23 other quick files of tests/sim/weapons that run its code (its own tick, or the
// Stormward Snares' that calls its `dropOnCooldown` and `spring`), then against the long files
// props_beyond_reach.test.ts and props_edges.test.ts and the files outside this folder named in the record.
// Each case below holds a clause that every one of them left green. What the file does not hold, and why,
// stands in work/reports/weapons_helper.md.
//
// No number of the game is typed here: every one is read from the data, from the plan's words (plan_words.ts)
// or from what the weapon said. The test's own number (twice) is named and is no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, Fixture, SimEvent, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { DEG, facingAngle, LEFT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { checkRows, forward, rideStraight, rowSetting, run, runWhile, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { ARENA, fight, from as fromRing, inRing } from './ring_bed';
import type { Ring } from './ring_bed';
import { fixtureOn, heldIn, jawsOf, stand, walledLevels, WAYS } from './wall_bed';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'iron_snares';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_snares_cooldown_s', r);
const count = (r: CheckRow) => rowSetting('w_snares_count', r);
const damage = (r: CheckRow) => rowSetting('w_snares_damage', r);
const snapL = (r: CheckRow) => rowSetting('w_snares_snap_radius_L', r);
const bites = settingNumber('w_snares_bites_evolved');
const trigger = settingNumber('w_snares_trigger_radius_L');
const most = settingNumber('w_snares_max_alive');
const first = planWord('w_snares_line_first_L');

/** The test's own: twice. No number of the game. */
const TWICE = 2;

interface Laid { x: number; y: number; sprungAt: number; until: number; born: number }
const snares = (fx: WeaponFixture) => (fx.slot.own['snares'] ?? []) as unknown as Laid[];
const waiting = (fx: WeaponFixture) => snares(fx).filter((s) => s.sprungAt < 0);
const sprung = (fx: WeaponFixture) => snares(fx).filter((s) => s.sprungAt >= 0);
const blows = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status');
const dropAt = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_windup_s'));
const armAt = (fx: Fixture) => dropAt(fx) + fx.ctx.ticks(planWord('w_snares_armed_after_s'));
const live = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_hit_s'));
const gap = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_bite_gap_s_evolved'));
/** The ticks a sprung snare of a row stands: its bites and their gaps, or the Maw's pull if that is longer. */
const stands = (fx: Fixture, r: CheckRow) => (r.form === 'evolved'
  ? Math.max((bites - 1) * gap(fx) + live(fx), fx.ctx.ticks(planWord('w_snares_pull_s_evolved')))
  : live(fx));

/** The place of the first snare of a row's first drop, as an offset from the knight: behind him, or the Maw's first jaw. */
function firstPlace(fx: Fixture, r: CheckRow): Vec {
  if (r.form !== 'evolved') return { x: -first * forward(fx).x, y: -first * forward(fx).y };
  const a = facingAngle(fx.state) + LEFT * planWords('w_snares_ring_deg_evolved')[0]! * DEG;
  const ring = planWord('w_snares_ring_L_evolved') * fx.state.build.derived.areaMult;
  return { x: cos(a) * ring, y: sin(a) * ring };
}

const shapesAt = (fx: WeaponFixture, at: Vec): WeaponShape[] =>
  fx.state.shapes.filter((s) => s.weapon === ID && s.shape.kind === 'circle' && s.shape.x === at.x && s.shape.y === at.y);

type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };
/** Step 7 alone for `ticks` ticks (helper.ts, `run`), with the beats of each tick. */
function watch(fx: WeaponFixture, ticks: number): Fired[] {
  const fired: Fired[] = [];
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const tick = fx.state.clock.tick;
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) fired.push({ ...e, tick });
    fx.state.clock.tick += 1;
  }
  return fired;
}

describe('the Iron Snares: the snap', () => {
  it('the Bleed a snap lays stands on the hit after the build\'s damage, before a crit (BALANCE-build.md l.81)', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.damageMult = TWICE;
    const at = firstPlace(fx, r);
    const on = still(fx, at.x, at.y);
    run(fx, armAt(fx) + 1);
    expect(blows(fx, on).map((h) => h.amount)).toEqual([damage(r) * TWICE]);
    const stacks = on.status['bleed'] as { basis: number }[];
    expect(stacks.map((s) => s.basis)).toEqual([damage(r) * TWICE]);
  });

  for (const r of [rows[0]!, evolved]) {
    it(`${r.label}: a sprung snare is listed as its snap's circle, the radius Area gives it, on every tick through the one it says is its last and on none after`, () => {
      const area = settingNumber('area_mult_cap');
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = area;
      const off = firstPlace(fx, r);
      const knight = fx.state.rider.pos;
      const at = { x: knight.x + off.x, y: knight.y + off.y };
      still(fx, off.x, off.y);
      run(fx, armAt(fx) + 1);
      const sprang = armAt(fx);
      expect(sprung(fx).map((s) => s.sprungAt)).toEqual([sprang]);
      const said = shapesAt(fx, at);
      expect(said.length).toBe(1);
      const shape = said[0]!.shape;
      expect(shape.kind === 'circle' && shape.r).toBe(snapL(r) * area);
      expect(snapL(r) * area).not.toBe(trigger);
      const until = said[0]!.until;
      expect(until).toBe(sprang + stands(fx, r) - 1);
      // The premise: no later drop falls inside the span, so the place holds this snare alone.
      expect(until).toBeLessThan(fx.ctx.ticks(cooldown(r)));
      for (let tick = sprang + 1; tick <= until; tick++) {
        run(fx, 1);
        expect(shapesAt(fx, at).map((s) => s.until), `listed on tick ${tick}`).toEqual([until]);
      }
      run(fx, 1);
      expect(shapesAt(fx, at), 'gone the tick after its last').toEqual([]);
    });
  }
});

describe('the Iron Snares: the Maw of the Pit', () => {
  const r = evolved;

  it('a body that comes onto a sprung jaw after a bite\'s span is first bitten when the next bite begins', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const at = firstPlace(fx, r);
    const on = still(fx, at.x, at.y);
    run(fx, armAt(fx) + 1);
    const sprang = armAt(fx);
    expect(blows(fx, on).map((h) => h.tick)).toEqual([sprang]);
    expect(gap(fx)).toBeGreaterThan(live(fx));
    // Through the last tick of the first bite's span; the newcomer stands on the jaw from the tick after.
    run(fx, live(fx) - 1);
    expect(fx.state.clock.tick).toBe(sprang + live(fx));
    const late = still(fx, at.x, at.y);
    run(fx, gap(fx) - live(fx) + 1);
    expect(blows(fx, late).map((h) => h.tick)).toEqual([sprang + gap(fx)]);
    expect(blows(fx, on).map((h) => h.tick)).toEqual([sprang, sprang + gap(fx)]);
  });

  it('the most alive counts the snares that wait: a jaw that has sprung is not the oldest unsprung, and bites on (BALANCE-weapons.md l.620)', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    // A life long enough that only the cap takes a snare away.
    fx.state.build.derived.durationMult = most;
    const period = fx.ctx.ticks(cooldown(r));
    expect(most % count(r)).toBe(0);
    const drops = most / count(r);
    // The knight rides on, so no ring lies on another. Through the tick before the attack that would pass the cap.
    run(fx, drops * period, rideStraight);
    expect(waiting(fx).length).toBe(most);
    expect(sprung(fx).length).toBe(0);
    const oldest = snares(fx)[0]!;
    const knight = fx.state.rider.pos;
    const on = still(fx, oldest.x - knight.x, oldest.y - knight.y);
    // The knight stands from here (a ride of the bed carries its bodies with him). The oldest springs on
    // this tick; the next drop lands at the wind-up's end, inside its bites.
    expect(dropAt(fx)).toBeLessThan(stands(fx, r));
    run(fx, dropAt(fx) + 1);
    expect(sprung(fx).map((s) => ({ x: s.x, y: s.y }))).toEqual([{ x: oldest.x, y: oldest.y }]);
    expect(waiting(fx).length).toBe(most);
    run(fx, stands(fx, r));
    expect(blows(fx, on).length).toBe(bites);
  });
});

describe('the Iron Snares: the beat `end` and its `last` (contract 3, V8)', () => {
  it('of the snares of one drop that end on one tick with none left after, the last alone says `last`', () => {
    const r = rows.find((x) => x.form === 'base' && count(x) > 1)!;
    const fx = weaponFixture(ID, r.rank, r.form);
    // A made build: a life so short that a drop's snares are gone before the next drop lands.
    fx.state.build.derived.durationMult = 1 / most;
    const period = fx.ctx.ticks(cooldown(r));
    const life = fx.ctx.ticks(settingNumber('w_snares_armed_s') / most);
    expect(armAt(fx) + life).toBeLessThan(period);
    const ends = watch(fx, period).filter((b) => b.beat === 'end');
    expect(ends.map((b) => b.tick)).toEqual(Array.from({ length: count(r) }, () => armAt(fx) + life));
    expect(ends.map((b) => b.last)).toEqual(Array.from({ length: count(r) }, (_, i) => i === count(r) - 1));
    expect(snares(fx).length).toBe(0);
  });
});

describe('the Iron Snares: a locked ring on a walled map', () => {
  it('a jaw past the wall of a locked ring is laid at the ring\'s wall where the map has walls of its own', () => {
    const r = evolved;
    const reach = planWord('w_snares_ring_L_evolved') + trigger;
    let found = 0;
    for (const { level } of walledLevels()) {
      for (const way of WAYS) {
        const drop = (locked: boolean): { ring: Ring; jaws: Vec[]; clear: boolean } => {
          const fx = fixtureOn(ID, r, level);
          const ring: Ring = { x: fx.start.x, y: fx.start.y, r: ARENA };
          if (locked) fight(fx, ring, true);
          const at = inRing(ring, way, settingNumber('rider_body_radius_L'));
          // The premise of a case: every place round the knight is clear of the map's own walls.
          const clear = [-reach, reach].every((d) => {
            const p = { x: at.x + d, y: at.y + d };
            const held = heldIn(fx.bounds, p);
            return held.x === p.x && held.y === p.y;
          });
          stand(fx, at, way);
          runWhile(fx, () => jawsOf(fx.slot.own).length === 0);
          return { ring, jaws: jawsOf(fx.slot.own).map((s) => ({ x: s.x, y: s.y })), clear };
        };
        const twin = drop(false);
        if (!twin.clear) continue;
        const farthest = (d: { ring: Ring; jaws: Vec[] }) => Math.max(...d.jaws.map((j) => fromRing(d.ring, j)));
        // The premise: with no ring a jaw lies past where the ring's wall would hold it.
        if (farthest(twin) <= twin.ring.r - trigger) continue;
        found += 1;
        const held = drop(true);
        expect(held.jaws.length).toBe(count(r));
        expect(farthest(held), `${level}, the way ${way.x}, ${way.y}`).toBeCloseTo(held.ring.r - trigger);
      }
    }
    expect(found).toBeGreaterThan(0);
  });
});
