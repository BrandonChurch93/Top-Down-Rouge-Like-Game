// THE EDGES OF THE STORM FALCONS THAT NO FAST TEST HELD (the lead's wh31 of Dec 10, 2026, 7:00 PM MT: the sweep
// of small changes, on the next files the weapons' builder names; his word of 7:05 PM: storm_falcons.ts second).
//
// HOW THEY WERE FOUND: 40 places of src/sim/weapons/storm_falcons.ts, drawn by the seed 20261210 from the 91
// places of the file where one sign may be turned, each turned alone and ridden against 107 files of
// tests/sim/weapons (every file that rides no long loop bed). A change that stood is held here by a clause
// that is red on the change and green on the rule as it stands. Each clause names its place (the line of
// storm_falcons.ts at main caf5e0f3) and the sign that stood.
//
// No number of the game is typed: every length is read from the data, from the state or from the dive the
// flock keeps.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Tick } from '../../../src/sim/contract/index';
import { bound, checkRows, forward, ridden, rowSetting, run, still, weaponFixture } from '../weapons/helper';
import type { WeaponFixture } from '../weapons/helper';

const FALCONS = 'storm_falcons';

/** A dive as the flock keeps it (storm_falcons.ts, Dive): what these clauses read of it. */
interface Dive { falcon: number; x: number; y: number; target: number; flyAt: Tick; live: number; until: Tick; step: number; born: Tick; rx: number; ry: number }
/** The dives the Falcons keep after a tick, each a copy (the flock writes its dives in place). */
const divesOf = (fx: WeaponFixture): Dive[] => ((fx.slot.own['dives'] ?? []) as unknown as Dive[]).map((d) => ({ ...d }));

/** A bed of the first row of the Storm Falcons. */
function bed(): WeaponFixture {
  const first = checkRows(FALCONS)[0]!;
  return weaponFixture(FALCONS, first.rank, first.form);
}

const reach = settingNumber('aim_reach_strongest_L');
const twice = (n: number): number => n + n;
const half = (n: number): number => n / twice(1);

describe('the reach of the aim (storm_falcons.ts, `choose`, l.77)', () => {
  it('l.77, `dist(e.pos, at) <= aim_reach_strongest_L` turned to `<`: a foe that stands exactly AT the reach is in reach, and a falcon dives at him on the first tick; a foe at twice the reach is dived at by none', () => {
    const fx = bed();
    const ahead = forward(fx);
    const foe = still(fx, ahead.x * reach, ahead.y * reach);
    // The length the rule reads is the reach to the bit (the sum the rule makes is asserted).
    expect(hypot(foe.pos.x - fx.state.rider.pos.x, foe.pos.y - fx.state.rider.pos.y)).toBe(reach);
    run(fx, 1);
    expect(divesOf(fx).map((d) => d.target)).toEqual([foe.id]);

    const far = bed();
    still(far, ahead.x * twice(reach), ahead.y * twice(reach));
    run(far, 1);
    expect(divesOf(far)).toEqual([]);
  });
});

describe('the perch a dive leaves (storm_falcons.ts, `advance`, l.103)', () => {
  it('l.103, `f.now <= d.flyAt` turned to `<`: on the tick its flight begins the falcon is still on its circle, which goes with the knight: a knight who has ridden on that tick is left from where he stands, not from where he stood', () => {
    const fx = bed();
    const ahead = forward(fx);
    still(fx, ahead.x * half(reach), ahead.y * half(reach));
    const turn = bound(fx);
    while (divesOf(fx).length === 0 && turn()) run(fx, 1);
    const first = divesOf(fx)[0]!;
    // The rise has ticks of its own: the flight begins after the tick the dive was begun on.
    expect(first.flyAt).toBeGreaterThan(fx.state.clock.tick);
    while (fx.state.clock.tick < first.flyAt && turn()) run(fx, 1);
    expect(fx.state.clock.tick).toBe(first.flyAt);
    const rose = divesOf(fx)[0]!;
    // The knight stood through the rise: the perch of the last tick of the rise is the perch of the first.
    expect([rose.rx, rose.ry]).toEqual([first.rx, first.ry]);
    // The knight rides one step of his mount across his way on the tick the flight begins.
    const stride = fx.state.build.derived.mountSpeed * stepSeconds();
    expect(stride).toBeGreaterThan(0);
    const by = { x: -ahead.y * stride, y: ahead.x * stride };
    fx.state.rider.pos.x += by.x;
    fx.state.rider.pos.y += by.y;
    run(fx, 1);
    const flown = divesOf(fx)[0]!;
    expect(flown.until).toBeLessThan(0);
    // The perch it left is the circle's place round the knight as he stands on this tick.
    expect(flown.rx).toBeCloseTo(rose.rx + by.x);
    expect(flown.ry).toBeCloseTo(rose.ry + by.y);
    // And its first step is flown from that perch: one step of the dive lies between the two.
    expect(hypot(flown.x - flown.rx, flown.y - flown.ry)).toBeCloseTo(flown.step);
  });
});

describe('the order of a strike (storm_falcons.ts, `advance`, l.149)', () => {
  it('l.149, `q.id === d.target` turned to `!==`: the dive hits its target first, before a foe that is older on the field and stands on the same place', () => {
    const fx = bed();
    const ahead = forward(fx);
    const far = half(reach);
    // The older body, an ordinary foe; then the dive's target on the same place: an elite, the strongest in reach (l.73).
    const older = still(fx, ahead.x * far, ahead.y * far);
    const elite = still(fx, ahead.x * far, ahead.y * far, 'elite');
    expect(older.id).toBeLessThan(elite.id);
    expect(older.spawnTick).toBe(elite.spawnTick);
    expect(older.pos).toEqual(elite.pos);
    const turn = bound(fx);
    while (fx.hits.length === 0 && turn()) run(fx, 1);
    expect(divesOf(fx).map((d) => d.target)).toEqual([elite.id]);
    // Both stand in the strike's circle and are hit on its first tick: the target first.
    expect(fx.hits.map((h) => h.enemyId)).toEqual([elite.id, older.id]);
  });
});

describe('the turn of a round (storm_falcons.ts, `flock`, `turn`, l.199)', () => {
  it('l.199, `k >= count` turned to `>`: the round turns on the tick its last falcon dives, so a falcon the flock gains on the next tick waits for the new round: the next dive begun is the first falcon\'s', () => {
    const first = checkRows(FALCONS)[0]!;
    const count = rowSetting('w_falcons_count', first);
    const fx = bed();
    expect(fx.state.build.derived.extraCount).toBe(0);
    const ahead = forward(fx);
    still(fx, ahead.x * half(reach), ahead.y * half(reach));
    // The round's falcons, each begun under the level's bound: the last of them is the falcon count - 1.
    const turn = bound(fx);
    const begun = new Set<number>();
    while (begun.size < count && turn()) {
      run(fx, 1);
      for (const d of divesOf(fx)) begun.add(d.falcon);
    }
    expect([...begun].sort((p, q) => p - q)).toEqual([...begun.keys()].map((_, i) => i));
    // The round has turned on that tick: the flock stands at its first falcon, a round on.
    expect(fx.slot.own['next']).toBe(0);
    expect(fx.slot.own['round']).toBe(1);
    // The flock gains a falcon before its next tick (Quiver's, laid by this test's hand).
    fx.state.build.derived.extraCount += 1;
    const last = Math.max(...divesOf(fx).map((d) => d.born), fx.state.clock.tick - 1);
    const fresh = (): Dive[] => divesOf(fx).filter((d) => d.born > last);
    while (fresh().length === 0 && turn()) run(fx, 1);
    expect(fresh().map((d) => d.falcon)).toEqual([0]);
  });
});

describe('the strike of a dive whose period is shorter than its animation (storm_falcons.ts, `flock`, l.222)', () => {
  it('l.222, `w_falcons_hit_s * scale` turned to `/`: under a rate laid past every build the strike is live for ticks(w_falcons_hit_s x period / w_falcons_anim_s), shorter than the row\'s own (BALANCE-weapons.md l.79)', () => {
    const first = checkRows(FALCONS)[0]!;
    const fx = bed();
    // PICK of this clause (as pyre_nova_anim_scale.test.ts lays it): the rate is laid by hand so that the dive
    // cooldown is `cooldown_min_s` (BALANCE-build.md l.35). To undo: delete this clause.
    const least = settingNumber('cooldown_min_s');
    fx.state.build.derived.attackRateMult = rowSetting('w_falcons_dive_s', first) / least;
    const anim = settingNumber('w_falcons_anim_s');
    const hitS = settingNumber('w_falcons_hit_s');
    // The premise: the period is under the animation's end, and the scaled strike is shorter in ticks than the row's own.
    expect(least).toBeLessThan(anim);
    const scale = least / anim;
    const live = fx.ctx.ticks(hitS * scale);
    expect(live).toBeLessThan(fx.ctx.ticks(hitS));
    const ahead = forward(fx);
    still(fx, ahead.x * half(reach), ahead.y * half(reach));
    const turn = bound(fx);
    while (divesOf(fx).length === 0 && turn()) run(fx, 1);
    const dive = divesOf(fx)[0]!;
    expect(dive.live).toBe(live);
    expect(dive.flyAt - dive.born).toBe(fx.ctx.ticks(settingNumber('w_falcons_windup_s') * scale));
    // And the strike it opens ends that many ticks after the tick it lands on.
    while (divesOf(fx).some((d) => d.born === dive.born && d.until < 0) && turn()) run(fx, 1);
    const struck = divesOf(fx).find((d) => d.born === dive.born)!;
    expect(struck.until - (fx.state.clock.tick - 1)).toBe(live);
  });
});

describe('the word of a dive that flies up the field\'s height (storm_falcons.ts, `flock`, l.255)', () => {
  it('l.255, `d.y - d.ry` turned to `+`: a knight who rides up the field\'s height has his falcon\'s perch off the field\'s width; the dive at a foe ahead of him says one step on the first tick of its flight, and the straight way from its perch on every tick after', () => {
    const fx = bed();
    const was = forward(fx);
    // The knight has ridden a quarter turn from the bed's way: his way forward lies along the field's height.
    ridden(fx, -was.y, was.x);
    const ahead = forward(fx);
    expect([ahead.x, ahead.y]).toEqual([-was.y, was.x]);
    expect(ahead.y).not.toBe(0);
    still(fx, ahead.x * half(reach), ahead.y * half(reach));
    const turn = bound(fx);
    while (divesOf(fx).length === 0 && turn()) run(fx, 1);
    const born = divesOf(fx)[0]!.born;
    const mine = (): Dive | undefined => divesOf(fx).find((d) => d.born === born && d.until < 0);
    let flights = 0;
    while (mine() !== undefined && turn()) {
      run(fx, 1);
      const d = mine();
      if (d === undefined || fx.state.clock.tick - 1 < d.flyAt) continue;
      // The perch lies off the field's width: the change is seen on it.
      expect(d.ry).not.toBe(0);
      const said = fx.state.shapes.filter((s) => s.flight === true && s.from === born).map((s) => s.sinceTurn!);
      expect(said.length).toBe(1);
      expect(said[0]!).toBeCloseTo(hypot(d.x - d.rx, d.y - d.ry));
      if (flights === 0) expect(said[0]!).toBeCloseTo(d.step);
      flights += 1;
    }
    expect(flights).toBeGreaterThan(0);
  });
});
