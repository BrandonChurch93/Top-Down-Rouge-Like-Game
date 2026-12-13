// THE LINES OF src/sim/weapons/frostfire_maelstrom.ts THAT A ONE-LINE CHANGE LEFT GREEN, EACH HELD HERE BY A
// TEST OF ITS OWN (the keeper's lot PV, his mail of Dec 11, 2026, 11:56 PM MT: "every one-line change of a
// rule ... for the live ones write the tests that hold them, tests alone"). Tests alone: no line of src is
// changed. Found by 133 one-line changes of frostfire_maelstrom.ts l.19 to l.91, each ridden against the
// test files of tests/sim/weapons that run the weapon's step. Those that change an outcome are held here,
// each named at its test by its line and its words; those that change none as the frame stands are named
// with their reasons in the builder's record (work/reports/weapons_builder.md).
// The plan and the contract by file and line (the words stand there):
//   game-plan/BALANCE-weapons.md l.1025 to l.1036 (the row; l.1032, the cooldown; l.1033, the growth; l.1034,
//     the fire ring's delay), l.1112 to l.1116 (the words), l.79 (`weapon_anim_scale_rule`), l.1239.
//   game-plan/BALANCE-build.md l.35 (the period under a rate), l.45 (the outgoing order of a hit), l.81 (the
//     status basis: the local hit before crit and target effects).
//   src/sim/weapons/frostfire_maelstrom.ts l.8 ("a crit rolls for each foe of each ring").
//   src/sim/contract/types.ts, `WeaponShape` (`from`, `until`: the first and the last tick a shape stands).
//   src/sim/weapons/frostfire_maelstrom.ts l.38 to l.49 (the tell and its PICK: "never from sooner than the
//     tick after the attack before it began").
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count. No number of the game is typed: every time and length is read from the data
// or from the build the game made; a setting moved in memory is moved to a value made from the data and put
// back in `finally`; a rate laid by hand is made from the data and said (the PICK of
// frostfire_maelstrom_anim_scale.test.ts).
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settings } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import type { Json, WeaponShape } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { fusionRow, run, still, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'frostfire_maelstrom';
const r = fusionRow(ID);
/** The attacks a ride is watched for. The test's own count. */
const WATCH = 3;
const HALF = 1 / 2;
/** The decimal places two amounts are held equal to. The test's own. */
const DIGITS = 9;
/** How far from the place he starts at the knight is laid, in the rings' radius of the row. The test's own. */
const FAR = 4;

const cooldownS = settingNumber('f_frostfire_cooldown_s');
const delayS = settingNumber('f_frostfire_fire_delay_s');
const growS = settingNumber('w_pyre_hit_s');
const windS = settingNumber('w_pyre_windup_s');
const radiusL = settingNumber('f_frostfire_radius_L');
const damage = settingNumber('f_frostfire_damage');
const critMult = settingNumber('crit_damage_mult');

interface Bed {
  fx: WeaponFixture;
  /** The period, the fire ring's delay and the growth, in ticks, as l.79 scales them under the bed's rate. */
  period: number; delay: number; span: number;
}

/** The times the plan gives a fixture, read from the data and the fixture's rate, never from the weapon. */
function laid(fx: WeaponFixture): Bed {
  const period = Math.max(settingNumber('cooldown_min_s'), cooldownS / fx.state.build.derived.attackRateMult);
  const end = delayS + growS;
  const scale = period < end ? period / end : 1;
  return { fx, period: fx.ctx.ticks(period), delay: fx.ctx.ticks(delayS * scale), span: fx.ctx.ticks(growS * scale) };
}

/** The bed of the row at its own rate. */
const plain = (): Bed => laid(weaponFixture(ID, r.rank, r.form));

/** The rate that makes the period `cooldown_min_s` (BALANCE-build.md l.35), made from the data. */
const fastRate = cooldownS / settingNumber('cooldown_min_s');

/** A setting that is one number, moved in memory for one asking and put back. */
function moved<T>(name: string, to: number, ask: () => T): T {
  const s = (settings as Record<string, Setting | undefined>)[name];
  if (!s || typeof s.value !== 'number') throw new Error(`The data holds no one number ${name}`);
  const kept = s.value;
  s.value = to;
  try {
    return ask();
  } finally {
    s.value = kept;
  }
}

/** The bed of the row with the crit chance laid by hand to the whole: every hit that rolls a crit is one. */
function sure(): Bed {
  const b = plain();
  b.fx.state.build.derived.critChancePct = PERCENT;
  return b;
}

/** The hits of a body that are no status's, in order. */
const direct = (b: Bed, id: number): Landed[] => b.fx.hits.filter((h) => h.enemyId === id && h.kind !== 'status');

/** The weapon's shapes as they stand after a tick. */
const shapes = (b: Bed): WeaponShape[] => b.fx.state.shapes.filter((s) => s.weapon === ID);
const tells = (b: Bed): WeaponShape[] => shapes(b).filter((s) => s.phase === 'tell');

/** One tick: the tick that ran, the knight's place as the weapons fired, the shapes listed after it. */
interface Seen { n: number; x: number; y: number; shapes: WeaponShape[]; tells: WeaponShape[] }
function step(b: Bed): Seen {
  const n = b.fx.state.clock.tick;
  const { x, y } = b.fx.state.rider.pos;
  run(b.fx, 1);
  return { n, x, y, shapes: shapes(b), tells: tells(b) };
}
function ride(b: Bed, ticks: number): Seen[] {
  const out: Seen[] = [];
  for (let i = 0; i < ticks; i++) out.push(step(b));
  return out;
}

/** The knight and his view laid off the place he stands at, by the test's hand, on both axes, standing. */
function away(b: Bed): void {
  const rider = b.fx.state.rider;
  const dx = radiusL * HALF;
  const dy = -radiusL * FAR;
  rider.pos.x += dx;
  rider.pos.y += dy;
  rider.prev = { ...rider.pos };
  b.fx.state.view.x += dx;
  b.fx.state.view.y += dy;
}

describe('frostfire_maelstrom.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  it('at the row\'s own rate an attack ends inside its period and the Pyre\'s wind-up is shorter than the period and not 0; under the rate made from the data the growth is fewer ticks than at the row\'s own and not 0', () => {
    const b = plain();
    expect(b.delay + b.span).toBeLessThan(b.period);
    expect(b.fx.ctx.ticks(windS)).toBeGreaterThan(0);
    expect(b.fx.ctx.ticks(windS)).toBeLessThan(b.period);
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.attackRateMult = fastRate;
    const fast = laid(fx);
    expect(fast.span).toBeGreaterThan(0);
    expect(fast.span).toBeLessThan(b.span);
  });
});

describe('frostfire_maelstrom.ts l.27 and l.86: the rings the slot keeps', () => {
  it('l.27 (`ownList<Ring>(f.own, \'rings\')`: the list read is the list l.86 writes back): on the tick before each attack after the first, every ring of the attacks before has grown out, and every list of the slot\'s own is empty', () => {
    const b = plain();
    const lists = (): Json[][] => Object.values(b.fx.slot.own).filter((v): v is Json[] => Array.isArray(v));
    for (let attack = 0; attack < WATCH; attack++) {
      // The attack's first tick: the slot holds the two rings of this attack, and no more.
      ride(b, 1);
      expect(lists().length, `attack ${attack}`).toBeGreaterThan(0);
      expect(lists().flat().length, `attack ${attack}`).toBe(['ice', 'fire'].length);
      ride(b, b.period - 1);
      for (const list of lists()) expect(list, `attack ${attack}`).toEqual([]);
    }
  });
});

describe('frostfire_maelstrom.ts l.48: the tell is never from sooner than the tick after the attack before it began', () => {
  it('l.48 (`Math.max(due - ..., ownNumber(f.own, \'startAt\', f.now) + 1)`), with `w_pyre_windup_s` moved in memory to twice the row\'s cooldown: on every tick between two attacks one tell is listed, from the tick after the attack before to the tick before the next; on an attack\'s first tick none', () => {
    const b = plain();
    const start = b.fx.state.clock.tick;
    const seen = moved('w_pyre_windup_s', cooldownS + cooldownS, () => ride(b, b.period * WATCH));
    expect(seen.length).toBe(b.period * WATCH);
    for (const t of seen) {
      const into = (t.n - start) % b.period;
      const began = t.n - into;
      if (into === 0) {
        expect(t.tells, `tick ${t.n}`).toEqual([]);
        continue;
      }
      expect(t.tells.map((s) => [s.from, s.until]), `tick ${t.n}`).toEqual([[began + 1, began + b.period - 1]]);
    }
  });
});

describe('frostfire_maelstrom.ts l.49: the tell lies round the knight as he stands', () => {
  it('l.49 (`{ kind: \'circle\', x: at.x, y: at.y, r: last }`), the knight and his view laid off the place he starts at on both axes after the first attack\'s first tick, and again inside the tell: every tick\'s tell is a circle round the place he stands at on that tick', () => {
    const b = plain();
    const from = { ...b.fx.state.rider.pos };
    ride(b, 1);
    away(b);
    const first = { ...b.fx.state.rider.pos };
    expect(first.x).not.toBe(from.x);
    expect(first.y).not.toBe(from.y);
    const seen = ride(b, b.period - 1 - 1);
    away(b);
    seen.push(...ride(b, 1));
    const told = seen.filter((t) => t.tells.length > 0);
    expect(told.length).toBe(b.fx.ctx.ticks(windS));
    expect(told.at(-1)!.y).not.toBe(first.y);
    for (const t of told) {
      expect(t.tells.length, `tick ${t.n}`).toBe(1);
      const s = t.tells[0]!.shape;
      if (s.kind !== 'circle') throw new Error(`tick ${t.n}: the tell is a ${s.kind}`);
      expect([s.x, s.y], `tick ${t.n}`).toEqual([t.x, t.y]);
    }
  });
});

describe('frostfire_maelstrom.ts l.56: a ring past its growth is not listed', () => {
  it('l.56 (`if (into < 0 || into >= span) continue;`), the rate laid by hand to the one made from the data on each tick of an ice ring\'s growth in turn, so that the growth is from then fewer ticks than the ring has grown for: no shape of the weapon is listed on a tick before its `from` or after its `until`', () => {
    const slow = plain();
    // Each tick of the row's own growth in turn: a count of the data's own.
    for (let k = 1; k <= slow.span; k++) {
      const b = plain();
      ride(b, k);
      b.fx.state.build.derived.attackRateMult = fastRate;
      const seen = ride(b, slow.delay + slow.span);
      for (const t of seen) {
        for (const s of t.shapes) {
          expect(t.n, `rate laid after ${k} ticks, tick ${t.n}, shape from ${s.from}`).toBeGreaterThanOrEqual(s.from);
          expect(t.n, `rate laid after ${k} ticks, tick ${t.n}, shape from ${s.from} until ${s.until}`).toBeLessThanOrEqual(s.until);
        }
      }
    }
  });
});

describe('frostfire_maelstrom.ts l.68 and l.83: the crit of each ring and the Burn\'s basis', () => {
  it('the premise: a crit multiplies a hit by another number than 1', () => {
    expect(critMult).not.toBe(1);
  });

  it('l.68 (`hit(f, e, damage, { from: at, area: true })`: the ice ring\'s hit rolls a crit as the fire ring\'s; frostfire_maelstrom.ts l.8), the crit chance laid by hand to the whole: the ice ring\'s hit on a body inside the rings is a crit of the row\'s damage times the build\'s and `crit_damage_mult`', () => {
    const b = sure();
    const foe = still(b.fx, radiusL * HALF, 0);
    ride(b, b.delay);
    const hits = direct(b, foe.id);
    expect(hits.length).toBe(1);
    expect(hits[0]!.crit).toBe(true);
    expect(hits[0]!.amount).toBeCloseTo(damage * b.fx.state.build.derived.damageMult * critMult, DIGITS);
  });

  it('l.83 (`addBurn(f, e, result.basis / mult)`; BALANCE-build.md l.81), the crit chance laid by hand to the whole: the Burn the fire ring leaves on a body is one, of the row\'s damage times the build\'s, without the crit and without the shatter', () => {
    const b = sure();
    const foe = still(b.fx, radiusL * HALF, 0);
    ride(b, b.delay + b.span);
    const hits = direct(b, foe.id);
    expect(hits.map((h) => h.crit)).toEqual([true, true]);
    const burn = foe.status['burn'] as unknown as { shots: { basis: number }[] };
    expect(burn.shots.length).toBe(1);
    expect(burn.shots[0]!.basis).toBeCloseTo(damage * b.fx.state.build.derived.damageMult, DIGITS);
  });
});
