// THE EDGES OF THE FIREBALL THAT NO FAST TEST HELD (the lead's wh33 of Dec 10, 2026, 10:39 PM MT: the sweep
// goes on, four weapon files a lot; the weapons' builder's word of 10:42 PM: fireball.ts, the second of his
// spares; "a sweep is a second look" beside his own clauses file).
//
// HOW THEY WERE FOUND: 40 small changes of src/sim/weapons/fireball.ts, drawn by the seed 20261210 from the
// 45 places where one sign may be turned, each ridden alone against 109 files of tests/sim/weapons (every
// file that rides no long loop bed, iron_snares_ring.test.ts and stormward_snares_ring.test.ts). A change
// that stood is held here by a clause that is red on the change and green on the rule as it stands. Each
// clause names its place (the line of fireball.ts at main caf5e0f3) and the sign that stood.
//
// BESIDE THE BUILDER'S OWN: the gap of the Quiver's ball (l.112) is held by his laid beds too
// (tests/sim/weapons/fireball_quiver_far.test.ts, which is none of the 109: its beds ride every rank of the
// Quiver at every row). The clause here is one bed a row, of the fast kind.
//
// NAMED AS READ, no clause: none. Both changes that stood are held below.
//
// No number of the game is typed: every amount, time and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import type { Blast } from '../../../src/sim/weapons/fireball';
import { weapons } from '../../../src/sim/weapons/index';
import { gridSpots } from '../weapons/fireball_spots';
import { checkRows, rowSetting, run, still, weaponFixture } from '../weapons/helper';
import type { CheckRow, WeaponFixture } from '../weapons/helper';

const ID = 'fireball';
const rows = checkRows(ID);
const before = rows.filter((r) => r.form === 'base');
const grid = settingNumber('aim_densest_grid_L');
const reach = settingNumber('aim_reach_densest_L');
const windup = settingNumber('w_fireball_windup_s');
const lob = settingNumber('w_fireball_lob_s');
const anim = settingNumber('w_fireball_anim_s');
/** How far apart the balls of one cast land, in radii of the ball (BALANCE-weapons.md l.953, the Mire's; the lead's ruling of Dec 7, 2026, 11:53 AM MT). */
const gapRadii = proseNumber('w_mire_place_gap_radii');
const radiusOf = (r: CheckRow): number => rowSetting('w_fireball_radius_L', r);
const cooldown = (r: CheckRow): number => rowSetting('w_fireball_cooldown_s', r);
const half = (n: number): number => n / [n, n].length;
const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);
/** A place on the search's grid, half its reach from the knight. */
const PLACE = grid * Math.round(half(reach) / grid);
/** The blasts the weapon keeps, in the order thrown. */
const thrown = (fx: WeaponFixture): Blast[] => (fx.slot.own['blasts'] ?? []) as unknown as Blast[];
const hitsOn = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);

describe('the wind-up of a cast that is hurried (fireball.ts, `tick`, l.129)', () => {
  it.each(rows)('l.129, `num(\'w_fireball_windup_s\') * scale` turned to `/`, $label: at the shortest cooldown the ball lands when the shrunk wind-up and the lob are over', (r) => {
    const fx = weaponFixture(ID, r.rank, r.form);
    // PICK of this file: a rate no build reaches, laid by hand, so the period is the game's shortest cooldown.
    const periodS = settingNumber('cooldown_min_s');
    fx.state.build.derived.attackRateMult = cooldown(r) / periodS;
    const scale = periodS / anim;
    expect(scale).toBeLessThan(1);
    const wind = fx.ctx.ticks(windup * scale);
    // The premise: the shrunk wind-up is shorter than the wind-up laid over the scale.
    expect(wind).toBeLessThan(fx.ctx.ticks(windup / scale));
    const lands = wind + fx.ctx.ticks(lob / fx.state.build.derived.flightSpeedMult);
    const foe = still(fx, PLACE, [].length);
    const start = fx.state.clock.tick;
    run(fx, lands);
    // The cast is thrown on the first tick and its ball is in the air: no hit yet.
    expect(thrown(fx).length).toBeGreaterThan([].length);
    expect(hitsOn(fx, foe)).toEqual([]);
    run(fx, 1);
    expect(hitsOn(fx, foe).map((h) => h.tick - start)[[].length]).toBe(lands);
  });
});

describe('the gap of the Quiver\'s ball from the first (fireball.ts, `quiverSpots`, l.112)', () => {
  /** The row before evolving with the Quiver at its last rank, no critical hit in the count. */
  function bed(r: CheckRow): WeaponFixture {
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.relics.push({ item: 'relic_quiver', rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = [].length;
    fx.state.build.mutation = {};
    return fx;
  }

  it('the data reaches the case: a ball is wider than one length, so the gap times the radius is wider than the gap laid over it', () => {
    expect(before.length).toBeGreaterThan([].length);
    for (const r of before) {
      expect(radiusOf(r)).toBeGreaterThan(1);
      expect(bed(r).state.build.derived.extraCount).toBeGreaterThan([].length);
    }
  });

  it.each(before)('l.112, `planWord(\'w_mire_place_gap_radii\') * radius` turned to `/`, $label: a pair inside the first ball, held by no spot the gap from it, takes no ball of the Quiver', (r) => {
    const radius = radiusOf(r);
    const gap = gapRadii * radius;
    const fx = bed(r);
    const at = { ...fx.state.rider.pos };
    // The first ball's group: the four arms of a cross round the place, each short of the ball's edge.
    const arm = radius - half(half(grid));
    const cross = ([[arm, [].length], [-arm, [].length], [[].length, arm], [[].length, -arm]] as const).map(([dx, dy]) => still(fx, PLACE + dx, dy));
    // The pair: two bodies on one place, a step of the grid from the cross's middle towards the knight.
    const pair = [still(fx, PLACE - grid, [].length), still(fx, PLACE - grid, [].length)];
    const middle = { x: at.x + PLACE, y: at.y };
    // The bed is what it says: no spot of the grid the gap from the middle holds the pair; a spot nearer than
    // the gap, and outside the gap laid over the radius, holds it; and a spot the gap away holds an arm.
    const spots = gridSpots(at);
    const holds = (s: Vec, e: Enemy): boolean => far(s, e.pos) <= radius;
    expect(spots.filter((s) => far(s, middle) >= gap && holds(s, pair[[].length]!))).toEqual([]);
    expect(spots.filter((s) => far(s, middle) >= gapRadii / radius && holds(s, pair[[].length]!)).length).toBeGreaterThan([].length);
    expect(spots.filter((s) => far(s, middle) >= gap && cross.some((e) => holds(s, e))).length).toBeGreaterThan([].length);

    run(fx, 1);
    const balls = thrown(fx).map((b) => ({ x: b.x, y: b.y, share: b.share }));
    expect(balls.length).toBe(1 + fx.state.build.derived.extraCount);
    expect({ x: balls[[].length]!.x, y: balls[[].length]!.y }).toEqual(middle);
    // The first of the Quiver's balls: the gap from the first ball, or farther.
    expect(far(balls[1]!, middle)).toBeGreaterThanOrEqual(gap);
    // The cast lands, and no second is thrown: the pair took the first ball's whole hit and nothing more.
    const whole = fx.ctx.ticks(windup) + fx.ctx.ticks(lob) + fx.ctx.ticks(settingNumber('w_fireball_hit_s'));
    expect(whole).toBeLessThan(fx.ctx.ticks(cooldown(r)));
    run(fx, whole);
    for (const e of pair) expect(hitsOn(fx, e).map((h) => h.amount)).toEqual([rowSetting('w_fireball_damage', r)]);
  });
});
