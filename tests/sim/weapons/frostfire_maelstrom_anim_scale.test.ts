// game-plan/BALANCE-weapons.md l.79 (`weapon_anim_scale_rule`: "the attack animation (wind-up, hit span, end)
// keeps its authored length unless the period is shorter than the end time; then every timing of that attack
// is multiplied by period divided by the end time") ON src/sim/weapons/frostfire_maelstrom.ts, UNDER A RATE
// LAID BY HAND (the keeper's row O2588; the row of pyre_nova_anim_scale.test.ts, O2410, on the fusion that
// reads the same band, pyre_nova.ts `bandAt`, at frostfire_maelstrom.ts l.57).
//
// THE END TIME of this file's attack (frostfire_maelstrom.ts l.26: "The attack ends as the fire ring has
// grown"): the row's fire delay and the growth, `w_pyre_hit_s` (the file's PICK of l.21, on l.1033 and l.1239).
//
// WHY THE RATE IS LAID: PICK of this file (as PICK N1 of pyre_nova_anim_scale.test.ts): the bed lays
// `attackRateMult` to the row's cooldown over `cooldown_min_s`, so that the period is `cooldown_min_s`
// (BALANCE-build.md l.35), under the end time, and says so. Whether a build of the data reaches a period
// under the end time on this file is not asked here. To undo: delete this file.
//
// THE RULE HELD HERE, a clause a test, on the fusion's one row:
//   (1) the premise: under the laid rate the period is `cooldown_min_s`, under the end time; the delay and
//       the growth are each shorter in ticks than the row's own, and neither is 0;
//   (2) the beat `fire` is said a period apart;
//   (3) each attack lists an ice ring from its first tick and a fire ring from ticks(the row's delay x period
//       / end time) later, each for ticks(`w_pyre_hit_s` x period / end time), on those ticks and no other;
//       each ring's outer edge grows on every tick and ends on the radius it ends on at the row's own rate;
//   (4) each attack after the first has one tell, a circle, listed up to the tick before the attack, from
//       ticks(`w_pyre_windup_s` x period / end time) before it and never from sooner than the tick after the
//       attack before it began (frostfire_maelstrom.ts l.39 to l.49); the first attack has none;
//   (5) a body of no size held on the radius the rings grow from is hit once by each ring, on the first tick
//       of that ring's growth, and on no other tick;
//   (6) bodies of no size held on SAMPLES radii from that radius toward the last are each hit once by each
//       ring, on a tick of that ring's growth, at the row's own Area and at an Area laid to the Pyre's cap;
//   (7) the premise of (5) and (6) at the row's own rate: on every tick of the growth the listed band is
//       `w_pyre_ring_band_L` thick (or reaches the centre), at the row's own Area and at the cap.
// WHY (5) AND (6): under the laid rate the outer edge steps further in a tick than `w_pyre_ring_band_L`; the
// band of a tick must begin no further out than the outer edge of the tick before (PICK N2 of
// pyre_nova_anim_scale.test.ts; pyre_nova.ts l.25), or ground between two ticks' bands is held by no tick.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks, attacks, rings or radii. No number of the game is typed: every time and
// length is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { forward, fusionRow, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'frostfire_maelstrom';
const r = fusionRow(ID);
/** The attacks a ride is watched for. The test's own count. */
const WATCH = 3;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** The radii bodies are held on in (6). The test's own count. */
const SAMPLES = 12;
/** The rings of one attack: an ice ring and a fire ring (l.1115). */
const KINDS = ['ice', 'fire'] as const;
const cooldownS = settingNumber('f_frostfire_cooldown_s');
const delayS = settingNumber('f_frostfire_fire_delay_s');
const growS = settingNumber('w_pyre_hit_s');
const radiusL = settingNumber('f_frostfire_radius_L');
/** l.130: the radius the ring grows from; l.438: the Pyre's cap; the band. */
const fromL = planWord('w_pyre_ring_from_L');
const capL = settingNumber('w_pyre_radius_cap_L');
const bandL = settingNumber('w_pyre_ring_band_L');

interface Bed {
  fx: WeaponFixture;
  /** The period, the fire ring's delay, the growth and the tell's wind-up, in ticks, as l.79 scales them. */
  gap: number; delay: number; span: number; wind: number;
  /** The scale of l.79: period / end time, or 1. */
  scale: number;
}

/** The times the plan gives a fixture, read from the data and the fixture's rate, never from the weapon. */
function laid(fx: WeaponFixture): Bed {
  const period = Math.max(settingNumber('cooldown_min_s'), cooldownS / fx.state.build.derived.attackRateMult);
  const end = delayS + growS;
  const scale = period < end ? period / end : 1;
  return {
    fx, scale,
    gap: fx.ctx.ticks(period),
    delay: fx.ctx.ticks(delayS * scale),
    span: fx.ctx.ticks(growS * scale),
    wind: fx.ctx.ticks(settingNumber('w_pyre_windup_s') * scale),
  };
}

/** The last radius of a fixture (BALANCE-build.md l.36; l.438), read from the data and the fixture's build. */
function lastOf(fx: WeaponFixture): number {
  const window = fx.state.view.base;
  const hold = Math.max(radiusL, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  return Math.min(radiusL * fx.state.build.derived.areaMult, hold, capL);
}

/** Lays the Area by hand so that the row's radius times it is the Pyre's cap. */
function toCap(b: Bed): Bed {
  b.fx.state.build.derived.areaMult = capL / radiusL;
  return b;
}

/** The hits of a body that are no status's. */
const landed = (b: Bed, id: number): number[] => b.fx.hits.filter((h) => h.enemyId === id && h.kind !== 'status').map((h) => h.tick);

/** The bed of the row at its own rate. */
const plain = (): Bed => laid(weaponFixture(ID, r.rank, r.form));

/** The bed of the row with the rate laid by hand past every build: the period is `cooldown_min_s` (the PICK above). */
function fast(): Bed {
  const fx = weaponFixture(ID, r.rank, r.form);
  fx.state.build.derived.attackRateMult = cooldownS / settingNumber('cooldown_min_s');
  return laid(fx);
}

interface Shape { id: string; tell: boolean; what: string | null; from: number; until: number; ticks: number[]; outer: number[]; inner: number[] }
interface Log { shapes: Shape[]; said: Record<string, number[]>; ticks: number }

/** Rides `ticks` ticks, `each` before a tick's fire: every shape the weapon listed, with the ticks it was listed on, and the ticks of each beat. */
function ride(b: Bed, ticks: number, each?: () => void): Log {
  const byId = new Map<string, Shape>();
  const said: Record<string, number[]> = {};
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    each?.();
    run(b.fx, 1);
    for (const s of b.fx.state.shapes) {
      if (s.weapon !== ID) continue;
      const id = String(s.id);
      const seen = byId.get(id) ?? { id, tell: s.phase === 'tell', what: s.what ?? null, from: s.from, until: s.until, ticks: [], outer: [], inner: [] };
      // A shape keeps its start, its end, its phase and its kind for its whole life.
      expect([s.from, s.until, s.phase === 'tell', s.what ?? null]).toEqual([seen.from, seen.until, seen.tell, seen.what]);
      seen.ticks.push(n);
      if (s.shape.kind === 'ring') { seen.outer.push(s.shape.rOuter); seen.inner.push(s.shape.rInner); }
      byId.set(id, seen);
    }
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) (said[e.beat] ??= []).push(n);
  }
  return { shapes: [...byId.values()], said, ticks };
}

/** The ticks from `from` to `until`, cut at the ride's last tick. */
const span = (from: number, until: number, ticks: number): number[] => Array.from({ length: Math.max(0, Math.min(until, ticks - 1) - from + 1) }, (_, i) => from + i);

/** The tick ring `no` (0 the ice ring, 1 the fire ring) of attack `j` starts to grow. */
const startOf = (b: Bed, j: number, no: number): number => j * b.gap + no * b.delay;

/** The ride's length: WATCH attacks and the whole of the last one's rings. */
const whole = (b: Bed): number => (WATCH - 1) * b.gap + b.delay + b.span + 1;

/** The attacks that start inside a ride. */
const attacks = (b: Bed, ticks: number): number[] => Array.from({ length: Math.floor((ticks - 1) / b.gap) + 1 }, (_, j) => j);

/** The first tick of the growth of every ring that begins to grow inside a ride, in order. */
const begun = (b: Bed, ticks: number): number[] => attacks(b, ticks).flatMap((j) => KINDS.map((_, no) => startOf(b, j, no))).filter((from) => from < ticks).sort((p, q) => p - q);

const order = (p: { from: number }, q: { from: number }): number => p.from - q.from;

describe(`frostfire_maelstrom.ts, ${r.label}: BALANCE-weapons.md l.79 \`weapon_anim_scale_rule\` under a rate laid by hand`, () => {
  it('(1) the premise: under the laid rate the period is `cooldown_min_s`, under the end time; the delay and the growth are each shorter in ticks than at the row\'s own rate, and neither is 0', () => {
    const b = fast();
    const own = plain();
    expect(own.scale).toBe(1);
    expect(b.scale).toBeLessThan(1);
    expect(b.gap).toBe(b.fx.ctx.ticks(settingNumber('cooldown_min_s')));
    expect(b.gap).toBeLessThan(b.fx.ctx.ticks(delayS + growS));
    expect(b.delay).toBeLessThan(own.delay);
    expect(b.span).toBeLessThan(own.span);
    expect(Math.min(b.delay, b.span)).toBeGreaterThan(0);
  });

  it(`(2) over ${WATCH} attacks the beat \`fire\` is said a period apart, from the first tick`, () => {
    const b = fast();
    const log = ride(b, whole(b));
    expect(log.said['fire'] ?? []).toEqual(attacks(b, log.ticks).map((j) => j * b.gap));
    expect(attacks(b, log.ticks).length).toBeGreaterThanOrEqual(WATCH);
  });

  it('(3) each attack lists an ice ring from its first tick and a fire ring the scaled delay later, each for the scaled growth, on those ticks and no other; each outer edge grows on every tick and ends on the radius it ends on at the row\'s own rate', () => {
    const b = fast();
    const log = ride(b, whole(b));
    const asked = attacks(b, log.ticks).flatMap((j) => KINDS.map((what, no) => ({ what: what as string, from: startOf(b, j, no) })))
      .filter((q) => q.from < log.ticks)
      .map((q) => ({ ...q, until: q.from + b.span - 1, ticks: span(q.from, q.from + b.span - 1, log.ticks) }));
    const rings = log.shapes.filter((s) => !s.tell);
    expect(rings.map((s) => ({ what: s.what, from: s.from, until: s.until, ticks: s.ticks })).sort(order)).toEqual(asked.sort(order));
    // The radius a ring ends on at the row's own rate, on the same bed.
    const own = plain();
    const ownRings = ride(own, own.delay + own.span).shapes.filter((s) => !s.tell).sort(order);
    expect(ownRings.length).toBe(KINDS.length);
    for (const s of ownRings) expect(s.outer.length).toBe(own.span);
    const last = ownRings[0]!.outer.at(-1)!;
    expect(ownRings[1]!.outer.at(-1)!).toBe(last);
    const full = rings.filter((s) => s.ticks.length === b.span);
    expect(full.length).toBeGreaterThanOrEqual(WATCH * KINDS.length);
    for (const s of full) {
      expect(s.outer.length).toBe(b.span);
      for (let i = 1; i < s.outer.length; i++) expect(s.outer[i]!).toBeGreaterThan(s.outer[i - 1]!);
      expect(s.outer.at(-1)!).toBeCloseTo(last, DIGITS);
    }
  });

  it('(4) each attack after the first has one tell, a circle, up to the tick before the attack, from the scaled wind-up before it and never from sooner than the tick after the attack before it began; the first attack has none', () => {
    const b = fast();
    const log = ride(b, whole(b));
    const asked = attacks(b, log.ticks).filter((j) => j > 0).map((j) => {
      const from = Math.max(j * b.gap - b.wind, (j - 1) * b.gap + 1);
      return { from, until: j * b.gap - 1, ticks: span(from, j * b.gap - 1, log.ticks) };
    });
    // The premise: the scaled wind-up is not 0, so each of those attacks has ticks to tell on.
    expect(b.wind).toBeGreaterThan(0);
    const tells = log.shapes.filter((s) => s.tell);
    for (const s of tells) expect(s.what).toBeNull();
    expect(tells.map((s) => ({ from: s.from, until: s.until, ticks: s.ticks })).sort(order)).toEqual(asked.sort(order));
    expect(asked.length).toBeGreaterThanOrEqual(WATCH - 1);
  });

  it('(5) a body of no size, held by the test on the radius the rings grow from, is hit once by each ring, on the first tick of that ring\'s growth, and on no other tick', () => {
    const b = fast();
    const way = forward(b.fx);
    const body = still(b.fx, way.x * fromL, way.y * fromL);
    expect(body.hurtRadius).toBe(0);
    const stood = { ...body.pos };
    // The fire ring pushes the body it hits (l.1115): the test lays it back where it stood before every tick.
    const log = ride(b, whole(b), () => { body.pos = { ...stood }; });
    const grown = begun(b, log.ticks);
    expect(landed(b, body.id)).toEqual(grown);
    expect(grown.length).toBeGreaterThanOrEqual(WATCH * KINDS.length);
  });

  for (const [name, make] of [['the row\'s own Area', (): Bed => fast()], ['an Area laid to `w_pyre_radius_cap_L`', (): Bed => toCap(fast())]] as const) {
    it(`(6) ${name}: bodies of no size held on ${SAMPLES} radii from the radius the rings grow from toward the last are each hit once by each ring, on a tick of that ring's growth`, () => {
      const b = make();
      const way = forward(b.fx);
      const last = lastOf(b.fx);
      // The premise: the rings have ground to grow over, and step further in a tick than the band is thick.
      expect(last).toBeGreaterThan(fromL);
      expect((last - fromL) / b.span).toBeGreaterThanOrEqual(bandL);
      const bodies = Array.from({ length: SAMPLES }, (_, k) => {
        const at = fromL + ((last - fromL) * k) / SAMPLES;
        const body = still(b.fx, way.x * at, way.y * at);
        return { body, stood: { ...body.pos } };
      });
      const log = ride(b, whole(b), () => { for (const q of bodies) q.body.pos = { ...q.stood }; });
      // `wholeOnes` of the rings that begin inside the ride grow whole inside it. A ring the ride's end cuts
      // may have hit a body or not yet.
      const starts = begun(b, log.ticks);
      const wholeOnes = starts.filter((from) => from + b.span - 1 < log.ticks).length;
      expect(wholeOnes).toBe(WATCH * KINDS.length);
      for (const [k, q] of bodies.entries()) {
        const hits = landed(b, q.body.id);
        expect(hits.length, `the body on radius ${k} of ${SAMPLES}`).toBeGreaterThanOrEqual(wholeOnes);
        expect(hits.length, `the body on radius ${k} of ${SAMPLES}`).toBeLessThanOrEqual(starts.length);
        // Hit i is ring i's: on a tick of that ring's growth. Every ring grows alike, so the order holds.
        for (const [i, at] of hits.entries()) {
          expect(at, `the body on radius ${k} of ${SAMPLES}, the ring that grows from tick ${starts[i]!}`).toBeGreaterThanOrEqual(starts[i]!);
          expect(at, `the body on radius ${k} of ${SAMPLES}, the ring that grows from tick ${starts[i]!}`).toBeLessThan(starts[i]! + b.span);
        }
      }
    });
  }

  for (const [name, make] of [['the row\'s own Area', (): Bed => plain()], ['an Area laid to `w_pyre_radius_cap_L`', (): Bed => toCap(plain())]] as const) {
    it(`(7) the row's own rate, ${name}: on every tick of the growth the listed band is \`w_pyre_ring_band_L\` thick or reaches the centre`, () => {
      const b = make();
      const rings = ride(b, b.delay + b.span).shapes.filter((s) => !s.tell).sort(order);
      expect(rings.length).toBe(KINDS.length);
      for (const s of rings) {
        expect(s.outer.length).toBe(b.span);
        expect(s.inner.length).toBe(b.span);
        for (const [i, outer] of s.outer.entries()) expect(s.inner[i]!).toBeCloseTo(Math.max(0, outer - bandL), DIGITS);
        // The last radius the bed asks for is the one the ring ends on.
        expect(s.outer.at(-1)!).toBeCloseTo(lastOf(b.fx), DIGITS);
      }
    });
  }
});
