// THE CLAUSES OF WEAPON 14 (src/sim/weapons/storm_falcons.ts, `flock`: the Storm Falcons, the Storm Eagles; The
// Wild Hunt keeps the falcons), EACH HELD HERE BY A TEST OF ITS OWN WHERE NO TEST OF tests/sim/weapons HELD IT.
// Tests alone: no line of src is changed. Found by changing storm_falcons.ts a place at a time (134 changes of
// l.67 to l.285) and running, one file a call, the 22 light files of tests/sim/weapons that name the weapon or
// ride every weapon: where a changed line stayed green, its clause had no test seen, and has one here.
// tests/sim/weapons/storm_falcons.test.ts holds the rest (the check's columns, the hold, the dives spread
// across the cooldown, the Strongest aim, the most falcons a foe takes, Shock, the lightning, Quiver, Area,
// Attack speed) and is not said again. The plan by file and line (the words stand in the plan):
//   game-plan/BALANCE-weapons.md l.137 (the timing table, the row of the falcons: `w_falcons_windup_s`,
//     `w_falcons_hit_s`, `w_falcons_anim_s`, the column of the notes).
//   l.73 `aim_reach_strongest_L`; l.75 `aim_hold_when_empty`; l.79 `weapon_anim_scale_rule`.
//   l.751 to l.797 (the weapon); l.766 `w_falcons_orbit_L`; l.769 `w_falcons_max_per_target`.
//   game-plan/BALANCE-build.md l.24 (Quiver), l.30 (the values of a launch), l.35 (the period).
//   The manager's ruling of Dec 2, 2026, Part 1 point 1 (the place a flying body's hit comes from).
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of storm_falcons.ts, none of them
// the plan's own words): a dive keeps the place its target last stood while it could be struck (l.67, l.113 to
// l.119, l.263 to l.269); the perch a dive leaves is its perch of the tick its flight begins (l.103 to l.110);
// the order of the hits inside one strike circle and one lightning (l.146 to l.149, l.167); the slot's own
// words `dives`, `quiver`, `aimed` (l.186, l.207, l.239).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW). Every loop is a count of
// ticks, rows or dives, or a wait under the helper's bound. No number of the game is typed: every time,
// length and count is read from the data or from the state the weapon keeps.
import { describe, expect, it, vi } from 'vitest';
import { cos, hypot, sin } from '../../../src/core/math';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import type { Enemy, SimEvent, Tick, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { PERCENT, TURN, facingAngle } from '../../../src/sim/weapons/frame';
import { checkRows, forward, liftMarks, ridden, rideStraight, rowSetting, run, runWhile, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'storm_falcons';
const rows = checkRows(ID);
/** The first row: one falcon, so one dive at a time. */
const lone = rows[0]!;
const evolved = rows.at(-1)!;

/** Shares of a length, where bodies stand. The test's own. */
const NEAR = 1 / 4;
const HALF = 1 / 2;
const MID = 3 / 4;
/** How many strike circles aside a body is moved to stand clear of one. The test's own count. */
const CLEAR = 4;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** A way forward off both of the field's axes, of length 1. The test's own. */
const SLANT: Vec = { x: 3 / 5, y: 4 / 5 };
/** The counts of a list the tests name. No number of the game. */
const NONE = 0;
const ONE = 1;
/** The field's own origin: a place a dive is laid at by hand. The test's own. */
const ORIGIN: Vec = { x: 0, y: 0 };

const damage = (r: CheckRow) => rowSetting('w_falcons_damage', r);
const count = (r: CheckRow) => rowSetting('w_falcons_count', r);
const reach = settingNumber('aim_reach_strongest_L');
const orbit = settingNumber('w_falcons_orbit_L');
const strike = settingNumber('w_falcons_strike_radius_L');

/** The last base row: the most falcons a base row has. */
const flockRow = rows.filter((r) => r.form === 'base').at(-ONE)!;
/** The rounds a ride is watched for. The test's own count. */
const WATCH = 3;
/** Twice: how far past the least cooldown a rate is laid by hand. The test's own. */
const TWICE = 2;
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

/**
 * BY HAND: the first argument's row at an attack rate past the rate that brings its cooldown to `cooldown_min_s`
 * (BALANCE-build.md l.35), so the period is `cooldown_min_s` itself. No build of the data is asked for it.
 */
function fastest(r: CheckRow): WeaponFixture {
  const fx = weaponFixture(ID, r.rank, r.form);
  fx.state.build.derived.attackRateMult = (rowSetting('w_falcons_dive_s', r) / settingNumber('cooldown_min_s')) * TWICE;
  return fx;
}

/** A dive as the flock keeps it (storm_falcons.ts, Dive): what a test reads of it. */
interface Dive {
  falcon: number; count: number; x: number; y: number; target: number; tx: number; ty: number; flyAt: Tick; live: number;
  until: Tick; fromX: number; fromY: number; step: number; radius: number; born: Tick; rx: number; ry: number; round: number; extra: boolean;
}
/** The dives the Falcons keep after a tick, in the slot's own (dive_tell.test.ts, divesOf). */
const divesOf = (fx: WeaponFixture): Dive[] => ((fx.slot.own['dives'] ?? []) as unknown as Dive[]).map((d) => ({ ...d }));
/** The tick the last `run` of one tick fired on. */
const fired = (fx: WeaponFixture): Tick => fx.state.clock.tick - ONE;
const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
/** The circles the weapon says that stand (no show of one step). */
const circles = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.shape.kind === 'circle' && s.show !== true);
const at = (s: WeaponShape): Vec => {
  if (s.shape.kind !== 'circle') throw new Error('not a circle');
  return { x: s.shape.x, y: s.shape.y };
};
/** A still body `far` L ahead of the knight on his way forward and `side` L across it. */
const ahead = (fx: WeaponFixture, far: number, side = NONE, form: Enemy['form'] = 'regular'): Enemy => {
  const way = forward(fx);
  return still(fx, way.x * far - way.y * side, way.y * far + way.x * side, form);
};
/** A still body at a place of the field. */
const stillAt = (fx: WeaponFixture, p: Vec): Enemy => still(fx, p.x - fx.state.rider.pos.x, p.y - fx.state.rider.pos.y);
/** The perch of the falcon `k` of `n` as the knight stands and faces now (BALANCE-weapons.md l.766; storm_falcons.ts l.92 to l.96). */
const perchOf = (fx: WeaponFixture, k: number, n: number): Vec => {
  const a = facingAngle(fx.state) + (k * TURN) / n;
  return { x: fx.state.rider.pos.x + orbit * cos(a), y: fx.state.rider.pos.y + orbit * sin(a) };
};

describe('storm_falcons.ts l.67, l.116, l.269: a dive keeps the place its target last stood while it could be struck (AS BUILT, the PICK of l.113 and of l.263)', () => {
  /** The two ways a listed body stops standing (l.67): it is gone, or it cannot be struck (a body under the ground). */
  const LOST: [string, (e: Enemy) => void][] = [
    ['gone', (e) => { e.gone = true; }],
    ['not targetable', (e) => { e.targetable = false; }],
  ];
  for (const [word, lose] of LOST) {
    it(`a target that is ${word}, still listed and moved away: the tell lies and the dive strikes where it last stood, not where it is`, () => {
      const fx = weaponFixture(ID, lone.rank, lone.form);
      const foe = ahead(fx, reach * HALF);
      run(fx, ONE);
      expect(divesOf(fx).map((d) => d.target)).toEqual([foe.id]);
      const born = divesOf(fx)[NONE]!.born;
      const stood = { ...foe.pos };
      lose(foe);
      const way = forward(fx);
      foe.pos = { x: stood.x - way.y * strike * CLEAR, y: stood.y + way.x * strike * CLEAR };
      // A witness where the target stood and one where it is now: each clear of the other's strike circle.
      const here = stillAt(fx, stood);
      const there = stillAt(fx, foe.pos);
      run(fx, ONE);
      // The dive rises still: its tell at the foe lies at the kept place.
      expect(fired(fx)).toBeLessThan(divesOf(fx)[NONE]!.flyAt);
      const tells = (p: Vec) => circles(fx).filter((s) => s.from === born && s.phase === 'tell' && at(s).x === p.x && at(s).y === p.y).length;
      expect(tells(stood)).toBe(ONE);
      expect(tells(foe.pos)).toBe(NONE);
      runWhile(fx, () => fx.hits.length === NONE);
      expect(of(fx, here).map((h) => h.amount)).toEqual([damage(lone)]);
      expect(of(fx, there).length).toBe(NONE);
      expect(of(fx, foe).length).toBe(NONE);
    });
  }
});

describe('storm_falcons.ts l.77 (BALANCE-weapons.md l.73, `aim_reach_strongest_L`): the reach holds its own edge', () => {
  it('a foe whose centre is aim_reach_strongest_L from the knight to the bit is dived at', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    const edge = ahead(fx, reach);
    // The case bites: the body stands on the edge to the bit, and inside the view.
    expect(hypot(edge.pos.x - fx.state.rider.pos.x, edge.pos.y - fx.state.rider.pos.y)).toBe(reach);
    expect(Math.abs(edge.pos.x - fx.state.view.x)).toBeLessThanOrEqual(fx.state.view.w * HALF);
    expect(Math.abs(edge.pos.y - fx.state.view.y)).toBeLessThanOrEqual(fx.state.view.h * HALF);
    run(fx, ONE);
    expect(divesOf(fx).map((d) => d.target)).toEqual([edge.id]);
  });
});

describe('storm_falcons.ts l.103 to l.110 (BALANCE-weapons.md l.137, l.766): the perch a dive leaves', () => {
  it('l.103: the knight rides while the falcon rises: on every tick of the rise the falcon is at its perch round him as he stands, and on the tick its flight begins it has flown one step from its perch of that tick', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    const foe = ahead(fx, reach * HALF);
    run(fx, ONE, rideStraight);
    const flyAt = divesOf(fx)[NONE]!.flyAt;
    // The case bites: the rise is longer than a tick.
    expect(flyAt).toBeGreaterThan(fired(fx) + ONE);
    for (let t = fired(fx); t < flyAt; t++) {
      const d = divesOf(fx)[NONE]!;
      const p = perchOf(fx, d.falcon, d.count);
      expect([d.x, d.y], `the rise at tick ${t}`).toEqual([p.x, p.y]);
      run(fx, ONE, rideStraight);
    }
    expect(fired(fx)).toBe(flyAt);
    const d = divesOf(fx)[NONE]!;
    const p = perchOf(fx, d.falcon, d.count);
    const far = hypot(foe.pos.x - p.x, foe.pos.y - p.y);
    expect(far).toBeGreaterThan(d.step);
    expect(d.x).toBeCloseTo(p.x + ((foe.pos.x - p.x) / far) * d.step, DIGITS);
    expect(d.y).toBeCloseTo(p.y + ((foe.pos.y - p.y) / far) * d.step, DIGITS);
    expect([d.rx, d.ry]).toEqual([p.x, p.y]);
  });

  it('l.109: the knight faces off both axes: on the first tick of the flight the dive\'s shape says the one step it has flown from its perch (WeaponShape.sinceTurn)', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    ridden(fx, SLANT.x, SLANT.y);
    ahead(fx, reach * HALF);
    run(fx, ONE);
    const flyAt = divesOf(fx)[NONE]!.flyAt;
    run(fx, flyAt - fired(fx));
    expect(fired(fx)).toBe(flyAt);
    const d = divesOf(fx)[NONE]!;
    const p = perchOf(fx, d.falcon, d.count);
    // The case bites: the perch is off the knight on both axes.
    expect(p.x).not.toBe(fx.state.rider.pos.x);
    expect(p.y).not.toBe(fx.state.rider.pos.y);
    const flying = circles(fx).filter((s) => s.from === d.born && s.flight === true);
    expect(flying.length).toBe(ONE);
    expect(flying[NONE]!.sinceTurn).toBeCloseTo(d.step, DIGITS);
    expect(flying[NONE]!.sinceTurn).toBeCloseTo(hypot(d.x - p.x, d.y - p.y), DIGITS);
  });
});

describe('storm_falcons.ts l.121 to l.144 (BALANCE-weapons.md l.137, `w_falcons_dive_speed_L_s`, `w_falcons_hit_s`): the landing and the strike', () => {
  /** The dive of the first row at a still foe, run to the tick of its first hit; `before`: the dive as it stood before that tick. */
  function flown(slant: boolean): { fx: WeaponFixture; foe: Enemy; before: Dive } {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    if (slant) ridden(fx, SLANT.x, SLANT.y);
    const foe = ahead(fx, reach * HALF);
    let before: Dive | undefined;
    runWhile(fx, () => fx.hits.length === NONE, () => { before = divesOf(fx)[NONE]; });
    return { fx, foe, before: before! };
  }

  it('l.121: a dive that stands one step from its target, to the bit, lands on that tick (the dive laid by hand)', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    const foe = ahead(fx, reach * HALF);
    run(fx, ONE);
    run(fx, divesOf(fx)[NONE]!.flyAt - fired(fx));
    const kept = (fx.slot.own['dives'] as unknown as Dive[])[NONE]!;
    // The case bites: it flies, and has more than a step to go.
    expect(kept.until).toBeLessThan(NONE);
    expect(hypot(foe.pos.x - kept.x, foe.pos.y - kept.y)).toBeGreaterThan(kept.step);
    // BY HAND: the dive at the field's own origin, its target one step along the field's width from it.
    kept.x = ORIGIN.x;
    kept.y = ORIGIN.y;
    foe.pos = { x: ORIGIN.x + kept.step, y: ORIGIN.y };
    expect(hypot(foe.pos.x - kept.x, foe.pos.y - kept.y)).toBe(kept.step);
    run(fx, ONE);
    expect(of(fx, foe).map((h) => [h.tick, h.amount])).toEqual([[fired(fx), damage(lone)]]);
    expect(divesOf(fx)[NONE]!.until).toBe(fired(fx) + kept.live);
  });

  it('l.126, l.127, l.144 (the manager\'s ruling of Dec 2, 2026, Part 1 point 1): the hit comes from the place the falcon stood on the tick before it struck, on both axes', () => {
    const { fx, foe, before } = flown(true);
    const struck = divesOf(fx)[NONE]!;
    // The case bites: it came in from a place off its strike's centre on both axes.
    expect(before.x).not.toBe(struck.x);
    expect(before.y).not.toBe(struck.y);
    expect(of(fx, foe).map((h) => h.from)).toEqual([{ x: before.x, y: before.y }]);
  });

  it('l.130, l.138, l.144: the strike is live for ticks(`w_falcons_hit_s`) ticks from the tick it lands: a body that comes into its circle on the last of them is hit, from the place the falcon came in from; one that comes on the tick after is not', () => {
    const live = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_falcons_hit_s'));
    // The case bites: the first row's cooldown is no shorter than the attack, so its timings are the row's own (l.79).
    expect(rowSetting('w_falcons_dive_s', lone)).toBeGreaterThanOrEqual(settingNumber('w_falcons_anim_s'));
    const LATE: [string, number, boolean][] = [['the last live tick', NONE, true], ['the tick after', ONE, false]];
    for (const [name, past, hit] of LATE) {
      const { fx, foe, before } = flown(true);
      const landed = of(fx, foe)[NONE]!.tick;
      const d = divesOf(fx)[NONE]!;
      expect(d.live, name).toBe(live(fx));
      expect(d.live, name).toBeGreaterThan(ONE);
      expect(d.until, name).toBe(landed + d.live);
      // The ticks between the landing and the tick the body comes on.
      run(fx, d.live - ONE - ONE + past);
      const late = stillAt(fx, { x: d.x, y: d.y });
      run(fx, ONE);
      expect(fired(fx), name).toBe(landed + d.live - ONE + past);
      expect(of(fx, late).map((h) => [h.amount, h.from]), name).toEqual(hit ? [[damage(lone), { x: before.x, y: before.y }]] : []);
      // The target is hit once by the dive, however long it stands in the strike.
      expect(of(fx, foe).length, name).toBe(ONE);
    }
  });
});

describe('the_wild_hunt.ts l.163 to l.166 with storm_falcons.ts l.134: a dive whose target does not stand when it lands marks nothing', () => {
  const HUNT = 'the_wild_hunt';
  const LOST: [string, (e: Enemy) => void][] = [
    ['gone', (e) => { e.gone = true; }],
    ['not targetable', (e) => { e.targetable = false; }],
  ];
  /** The Wild Hunt's dives, in its flock's timers (dive_tell.test.ts, divesOf). */
  const huntDives = (fx: WeaponFixture): Dive[] => (((fx.slot.own['flock'] as Record<string, unknown> | undefined)?.['dives'] ?? []) as Dive[]).map((d) => ({ ...d }));
  /** The hunt's bed: one still body ahead; the ticks to the tick its first dive lands, and the marks the slot holds after it. */
  function landing(lose?: (e: Enemy) => void): { marks: unknown; target: number; id: number } {
    const fx = weaponFixture(HUNT, settingNumber('rank_cap'), 'fusion');
    const foe = ahead(fx, reach * HALF);
    run(fx, ONE);
    const target = huntDives(fx)[NONE]!.target;
    const born = huntDives(fx)[NONE]!.born;
    const first = () => huntDives(fx).find((d) => d.born === born && d.falcon === NONE);
    runWhile(fx, () => first() !== undefined && first()!.until < NONE, () => { if (lose && first() !== undefined && fired(fx) >= first()!.flyAt) lose(foe); });
    return { marks: fx.slot.own['marks'], target, id: foe.id };
  }

  it('the premise: the dive of the bed lands on its target standing and marks it', () => {
    const { marks, target, id } = landing();
    expect(target).toBe(id);
    expect((marks as [number, number][]).map((m) => m[NONE])).toEqual([id]);
  });

  for (const [word, lose] of LOST) {
    it(`the target ${word} while the dive flies, still listed: the slot holds no mark after the tick the dive lands`, () => {
      const { marks, target, id } = landing(lose);
      expect(target).toBe(id);
      expect(marks).toEqual([]);
    });
  }
});

describe('storm_falcons.ts l.146 to l.149, l.167: the order of the hits of one tick (AS BUILT)', () => {
  it('l.149: in the strike circle the target is hit first, then the nearer to the strike\'s centre, a younger body before an older where it is nearer', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    // The oldest stands the farthest from the target; the target is the youngest, and the strongest.
    const farther = ahead(fx, reach * HALF, strike * MID);
    const nearer = ahead(fx, reach * HALF, strike * NEAR);
    const target = ahead(fx, reach * HALF);
    farther.hp = target.hp * HALF;
    nearer.hp = target.hp * HALF;
    runWhile(fx, () => fx.hits.length === NONE);
    expect(fx.hits.map((h) => [h.enemyId, h.amount])).toEqual([target, nearer, farther].map((e) => [e.id, damage(lone)]));
  });

  it('l.149: a body older than the target at the target\'s very place is hit after it: the target is first by name, not by its nearness alone', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    const twin = ahead(fx, reach * HALF);
    const target = ahead(fx, reach * HALF);
    twin.hp = target.hp * HALF;
    // The case bites: the two stand at one place, and the weaker is the older.
    expect(twin.pos).toEqual(target.pos);
    expect(twin.spawnTick < target.spawnTick || (twin.spawnTick === target.spawnTick && twin.id < target.id)).toBe(true);
    runWhile(fx, () => fx.hits.length === NONE);
    expect(divesOf(fx).map((d) => d.target)).toEqual([target.id]);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([target.id, twin.id]);
  });

  it('l.167: the Storm Eagles\' lightning hits the nearer to the strike\'s centre first, a younger body before an older where it is nearer', () => {
    const fx = weaponFixture(ID, evolved.rank, evolved.form);
    const bolt = settingNumber('w_falcons_bolt_radius_L_evolved');
    // The case bites: both stand outside the strike and inside the lightning.
    expect(bolt * HALF).toBeGreaterThan(strike);
    const farther = ahead(fx, reach * HALF, bolt * MID);
    const nearer = ahead(fx, reach * HALF, bolt * HALF);
    const target = ahead(fx, reach * HALF);
    farther.hp = target.hp * HALF;
    nearer.hp = target.hp * HALF;
    runWhile(fx, () => fx.hits.length === NONE);
    const landed = fx.hits[NONE]!.tick;
    // The dive's own hit, then the lightning's (a hit with no place on the ground).
    const first = fx.hits.filter((h) => h.tick === landed);
    expect(first.map((h) => [h.enemyId, h.from === undefined])).toEqual([[target.id, false], [target.id, true], [nearer.id, true], [farther.id, true]]);
  });
});

describe('storm_falcons.ts l.153 (BALANCE-build.md l.24, `quiver_extra_same_target_cap`): the cap is of one foe', () => {
  it('a falcon Quiver adds hits every foe in its strike circle: its hit on the target takes nothing from its hit on the body beside it', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    const share = settingNumbers('quiver_extra_hit_share')[NONE]! / PERCENT;
    fx.state.build.derived.extraCount = ONE;
    fx.state.build.derived.more['quiverHitShare'] = share;
    const target = ahead(fx, reach * HALF);
    const beside = ahead(fx, reach * HALF, strike * HALF);
    beside.hp = target.hp * HALF;
    // One round: the row's falcon, then Quiver's.
    const span = fx.ctx.ticks(rowSetting('w_falcons_dive_s', lone));
    run(fx, span, liftMarks);
    for (const e of [target, beside]) {
      const mine = of(fx, e).map((h) => h.amount);
      expect(mine.length, `${e.id}`).toBe(ONE + ONE);
      expect(mine[NONE], `${e.id}`).toBe(damage(lone));
      expect(mine[ONE], `${e.id}`).toBeCloseTo(damage(lone) * share, DIGITS);
    }
  });
});

describe('storm_falcons.ts l.153 (BALANCE-build.md l.24): the cap is of one round', () => {
  it('two falcons of Quiver and one foe: in every round the first of the two lands Quiver\'s one hit, on the tick it lands, and the second lands none, a hit of the round before taking nothing from it', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    // BY HAND: two falcons of Quiver, a count the data allows.
    const extras = ONE + ONE;
    expect(extras).toBeLessThanOrEqual(settingNumber('extra_projectile_cap'));
    const share = settingNumbers('quiver_extra_hit_share')[NONE]! / PERCENT;
    fx.state.build.derived.extraCount = extras;
    fx.state.build.derived.more['quiverHitShare'] = share;
    const foe = ahead(fx, orbit * HALF);
    const own = count(lone);
    /** The dives of Quiver that have landed: round, falcon, and the hits on the foe while each struck. */
    const seen = new Map<string, { round: number; falcon: number; hits: number }>();
    const span = fx.ctx.ticks(rowSetting('w_falcons_dive_s', lone));
    let had = NONE;
    for (let i = NONE; i < span * WATCH; i++) {
      liftMarks(fx);
      run(fx, ONE);
      const fresh = of(fx, foe).slice(had);
      had += fresh.length;
      const striking = divesOf(fx).filter((d) => d.until >= NONE);
      // The case bites: no two dives strike on one tick, so a hit of the tick is the striking dive's.
      expect(striking.length, `tick ${fired(fx)}`).toBeLessThanOrEqual(ONE);
      for (const d of striking.filter((x) => x.extra)) {
        const key = `${d.round}:${d.falcon}`;
        const row = seen.get(key) ?? { round: d.round, falcon: d.falcon, hits: NONE };
        row.hits += fresh.length;
        for (const h of fresh) {
          expect(h.amount, key).toBeCloseTo(damage(lone) * share, DIGITS);
          // On the tick the dive lands (l.130: its strike ends `live` ticks after), not on a later tick of its strike.
          expect(h.tick, key).toBe(d.until - d.live);
        }
        seen.set(key, row);
      }
    }
    const landed = [...seen.values()];
    // The case bites: Quiver's two have each landed in more rounds than one.
    for (const k of [own, own + ONE]) expect(landed.filter((d) => d.falcon === k).length, `falcon ${k}`).toBeGreaterThan(ONE);
    for (const d of landed) expect(d.hits, `round ${d.round} falcon ${d.falcon}`).toBe(d.falcon === own ? ONE : NONE);
  });
});

describe('storm_falcons.ts l.189 (game-plan/SOUND.md l.316): the beat `summon` is said at the new bird\'s perch', () => {
  for (const r of rows) {
    it(`${r.label}: on the first tick the weapon is carried, one \`summon\` for each of its ${count(r)} falcon(s), each at that falcon's even share of the circle round the knight, counted from his way forward`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      ridden(fx, SLANT.x, SLANT.y);
      fx.ctx.takeEvents();
      run(fx, ONE);
      const said = fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.beat === 'summon');
      const want: Vec[] = [];
      for (let k = NONE; k < count(r); k++) want.push(perchOf(fx, k, count(r)));
      expect(said.map((e) => e.pos)).toEqual(want);
      // The case bites: no perch is the knight's own place.
      expect(want.every((w) => w.x !== fx.state.rider.pos.x && w.y !== fx.state.rider.pos.y)).toBe(true);
    });
  }
});

describe('storm_falcons.ts l.191 to l.214 (BALANCE-weapons.md l.75, l.137): the round\'s clock', () => {
  /** The ticks on which a dive started in `ticks` ticks from now: the weapon counts each as an attack (l.231). */
  function starts(fx: WeaponFixture, ticks: number, each?: () => void): Tick[] {
    const list: Tick[] = [];
    let seen = (fx.slot.own['attackNo'] as number | undefined) ?? NONE;
    for (let i = NONE; i < ticks; i++) {
      run(fx, ONE);
      const now = (fx.slot.own['attackNo'] as number | undefined) ?? NONE;
      if (now > seen) list.push(fired(fx));
      seen = now;
      each?.();
    }
    return list;
  }

  it('l.231, l.232 (AS BUILT, the slot\'s own words): a dive is counted and timed as the frame\'s cycle counts an attack: `attackNo` one more, `startAt` the tick it starts', () => {
    const fx = weaponFixture(ID, flockRow.rank, flockRow.form);
    ahead(fx, orbit * HALF);
    const at = starts(fx, fx.ctx.ticks(rowSetting('w_falcons_dive_s', flockRow)), () => {
      if (divesOf(fx).some((d) => d.born === fired(fx))) expect(fx.slot.own['startAt'], `tick ${fired(fx)}`).toBe(fired(fx));
    });
    expect(at.length).toBe(count(flockRow));
    expect(fx.slot.own['attackNo']).toBe(count(flockRow));
    expect(fx.slot.own['startAt']).toBe(at.at(-ONE));
  });

  it('l.199 (AS BUILT): a round ends on the tick its last falcon starts its dive: a falcon gained on the tick after (BY HAND, Quiver\'s) first dives in the round that follows, its share of the cooldown after the first falcon', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    ahead(fx, orbit * HALF);
    const p = fx.ctx.ticks(rowSetting('w_falcons_dive_s', lone));
    const first = starts(fx, ONE);
    expect(first.length).toBe(count(lone));
    // BY HAND: one falcon more, on the tick after the round's last dive began.
    fx.state.build.derived.extraCount = ONE;
    const flockNow = count(lone) + ONE;
    const born: [number, Tick][] = [];
    starts(fx, p * (ONE + ONE), () => {
      for (const d of divesOf(fx).filter((x) => x.born === fired(fx))) born.push([d.falcon, d.born]);
    });
    const want: [number, Tick][] = [];
    for (let round = ONE; round <= ONE + ONE; round++) {
      for (let k = NONE; k < flockNow; k++) {
        const tick = first[NONE]! + round * p + Math.floor((k * p) / flockNow);
        if (tick <= fired(fx)) want.push([k, tick]);
      }
    }
    // The case bites: the gained falcon has dived.
    expect(want.some(([k]) => k === count(lone))).toBe(true);
    expect(born).toEqual(want);
  });

  it('l.214: a flock held for a whole cooldown with nothing in reach: from the tick a foe is in reach its falcons dive spread evenly across the cooldown, as a flock that was never held', () => {
    const r = flockRow;
    // The case bites: the row has more falcons than one.
    expect(count(r)).toBeGreaterThan(ONE);
    const fx = weaponFixture(ID, r.rank, r.form);
    const p = fx.ctx.ticks(rowSetting('w_falcons_dive_s', r));
    expect(starts(fx, p)).toEqual([]);
    const entered = fx.state.clock.tick;
    ahead(fx, orbit * HALF);
    const want: Tick[] = [];
    for (let round = NONE; round < WATCH; round++) for (let k = NONE; k < count(r); k++) want.push(entered + round * p + Math.floor((k * p) / count(r)));
    expect(starts(fx, p * WATCH)).toEqual(want);
  });

  it('l.209, l.136 (AS BUILT): a falcon whose turn comes while it is still in its dive holds the round: no falcon is in two dives, and its next dive starts on the tick after the tick its strike ends (the rate laid by hand)', () => {
    const fx = fastest(lone);
    ahead(fx, reach * MID);
    const period = fx.ctx.ticks(settingNumber('cooldown_min_s'));
    let ended: Tick | undefined;
    let longest = NONE;
    const after: [Tick | undefined, Tick][] = [];
    let seen = NONE;
    const span = fx.ctx.ticks(rowSetting('w_falcons_dive_s', lone));
    for (let i = NONE; i < span; i++) {
      run(fx, ONE);
      const dives = divesOf(fx);
      expect(dives.length, `tick ${fired(fx)}`).toBeLessThanOrEqual(count(lone));
      const now = (fx.slot.own['attackNo'] as number | undefined) ?? NONE;
      if (now > seen) after.push([ended, fired(fx)]);
      seen = now;
      for (const d of dives) if (d.until >= NONE) {
        ended = d.until;
        longest = Math.max(longest, d.until - d.born);
      }
    }
    // The case bites: a dive outlasts the period, and the flock dived more than once.
    expect(longest).toBeGreaterThan(period);
    expect(after.length).toBeGreaterThan(ONE);
    expect(after[NONE]![NONE]).toBeUndefined();
    for (const [end, start] of after.slice(ONE)) expect(start).toBe(end! + ONE);
  });

  it('l.206 (laid by hand: no rule of the game seen takes a falcon away): a flock that has grown smaller than the place its round had come to starts its next round with its first falcon', () => {
    const fx = weaponFixture(ID, lone.rank, lone.form);
    const share = settingNumbers('quiver_extra_hit_share')[NONE]! / PERCENT;
    fx.state.build.derived.extraCount = ONE;
    fx.state.build.derived.more['quiverHitShare'] = share;
    const foe = ahead(fx, orbit * HALF);
    const p = fx.ctx.ticks(rowSetting('w_falcons_dive_s', lone));
    run(fx, ONE);
    // The row's falcon has dived; the round has come to Quiver's.
    expect(fx.slot.own['next']).toBe(ONE);
    // BY HAND: Quiver's falcon is taken away.
    fx.state.build.derived.extraCount = NONE;
    const from = fx.state.clock.tick;
    expect(starts(fx, p + p - ONE)).toEqual([p]);
    expect(from).toBeLessThan(p);
    // Every hit is the row's own falcon's: no dive at Quiver's share.
    expect(of(fx, foe).map((h) => h.amount)).toEqual([damage(lone), damage(lone)]);
  });

  it('l.207, l.239 (AS BUILT, the slot\'s own words): the slot keeps no pair older than the last round, in `aimed` and in `quiver`: what a ride carries does not grow with its rounds', () => {
    const r = flockRow;
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.extraCount = ONE;
    fx.state.build.derived.more['quiverHitShare'] = settingNumbers('quiver_extra_hit_share')[NONE]! / PERCENT;
    ahead(fx, orbit * HALF);
    const span = fx.ctx.ticks(rowSetting('w_falcons_dive_s', r)) * (WATCH + ONE);
    let most = NONE;
    for (let i = NONE; i < span; i++) {
      run(fx, ONE);
      const round = fx.slot.own['round'] as number;
      const aimed = fx.slot.own['aimed'] as [number, number][];
      const quiver = fx.slot.own['quiver'] as [number, number][];
      expect(aimed.every((a) => a[NONE] >= round - ONE), `aimed at tick ${fired(fx)}`).toBe(true);
      expect(quiver.every((q) => q[NONE] >= round - ONE), `quiver at tick ${fired(fx)}`).toBe(true);
      most = Math.max(most, round);
    }
    // The case bites: the ride saw more rounds than two, and Quiver's falcon struck.
    expect(most).toBeGreaterThan(ONE + ONE);
    expect((fx.slot.own['quiver'] as unknown[]).length).toBeGreaterThan(NONE);
  });
});

describe('storm_falcons.ts l.215, l.222 (BALANCE-weapons.md l.79, `weapon_anim_scale_rule`; l.137): a cooldown shorter than the attack scales the rise and the strike (the rate laid by hand)', () => {
  it('the rise is ticks(`w_falcons_windup_s` by the scale) and the strike is live ticks(`w_falcons_hit_s` by the scale), the scale the cooldown over `w_falcons_anim_s`', () => {
    const fx = fastest(lone);
    ahead(fx, reach * HALF);
    run(fx, ONE);
    const d = divesOf(fx)[NONE]!;
    const period = settingNumber('cooldown_min_s');
    const anim = settingNumber('w_falcons_anim_s');
    const windup = settingNumber('w_falcons_windup_s');
    const hit = settingNumber('w_falcons_hit_s');
    const scale = period / anim;
    // The case bites: the cooldown is shorter than the attack, and both lengths are shorter by it in whole ticks.
    expect(period).toBeLessThan(anim);
    expect(fx.ctx.ticks(windup * scale)).toBeLessThan(fx.ctx.ticks(windup));
    expect(fx.ctx.ticks(hit * scale)).toBeLessThan(fx.ctx.ticks(hit));
    expect(d.flyAt - d.born).toBe(fx.ctx.ticks(windup * scale));
    expect(d.live).toBe(fx.ctx.ticks(hit * scale));
  });
});
