// game-plan/BALANCE-weapons.md l.79 (`weapon_anim_scale_rule`: "the attack animation (wind-up, hit span, end)
// keeps its authored length unless the period is shorter than the end time; then every timing of that attack
// is multiplied by period divided by the end time") ON src/sim/weapons/pyre_nova.ts, UNDER A RATE LAID BY HAND
// (the keeper's row O2410).
//
// WHY THE RATE IS LAID: no build of the data brings the period of pyre_nova.ts under `w_pyre_anim_s`
// (pyre_nova_clauses.test.ts holds that as a premise of its own beds), so l.79 scales no time of a build on
// this weapon. PICK of this file (as `fast` of rime_glaive_clauses.test.ts and PICK F2 of
// frost_horn_clauses.test.ts): the bed lays `attackRateMult` past every build, the row's cooldown over
// `cooldown_min_s`, so that the period is `cooldown_min_s` (BALANCE-build.md l.35), and says so. To undo:
// delete this file.
//
// THE RULE HELD HERE, a clause a test, on every row:
//   (1) the premise: under the laid rate the period is under `w_pyre_anim_s` and the wind-up and the growth
//       are each shorter in ticks than the row's own;
//   (2) the beat `fire` is said a period apart;
//   (3) each ring's tell is listed from the tick its clock starts for ticks(`w_pyre_windup_s` x period /
//       `w_pyre_anim_s`), on those ticks and no other;
//   (4) each ring is listed from the tick after its tell's last for ticks(`w_pyre_hit_s` x period /
//       `w_pyre_anim_s`), on those ticks and no other; its outer edge grows on every tick and ends on the
//       radius it ends on at the row's own rate;
//   (5) a ring after the first: the beat `second` is said ticks(the second ring's time x period /
//       `w_pyre_anim_s`) after the attack's start, and that ring's clock starts on that tick;
//   (6) a body of no size held on the radius the ring grows from is hit once by each ring, on the first tick
//       of that ring's growth, and on no other tick;
//   (7) bodies of no size held on SAMPLES radii from that radius toward the last are each hit once by each
//       ring, on a tick of that ring's growth, at the row's own Area and at an Area laid to the weapon's cap;
//   (8) the premise of (6) and (7) at the row's own rate: on every tick of the growth the listed band is
//       `w_pyre_ring_band_L` thick (or reaches the centre), at the row's own Area and at the cap.
// WHY (6) AND (7): under the laid rate the outer edge steps further in a tick than `w_pyre_ring_band_L`; a
// band laid outer minus `w_pyre_ring_band_L` on each tick then leaves ground between two ticks' bands that no
// tick holds. l.130 ("The ring grows from 0.5 L to its last radius") and l.424 leave no ground out. A body of
// no size is the hardest case: `still` of helper.ts gives the body no size.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks, attacks or rings. No number of the game is typed: every time and length is
// read from the data.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'pyre_nova';
const rows = checkRows(ID);
/** l.130, the notes' column: the second ring's time after the first. */
const secondS = proseNumber('w_pyre_second_ring_after_s');
/** The attacks a ride is watched for. The test's own count. */
const WATCH = 3;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** The radii bodies are held on in (7). The test's own count. */
const SAMPLES = 12;
/** l.130: the radius the ring grows from; l.438: the weapon's cap; the band. */
const fromL = proseNumber('w_pyre_ring_from_L');
const capL = settingNumber('w_pyre_radius_cap_L');
const bandL = settingNumber('w_pyre_ring_band_L');

interface Bed {
  fx: WeaponFixture;
  /** The period, the wind-up, the growth and the second ring's time, in ticks, as l.79 scales them. */
  gap: number; wind: number; span: number; after: number;
  /** The rings of one attack. */
  count: number;
  /** The scale of l.79: period / end time, or 1. */
  scale: number;
}

/** The times the plan gives a fixture, read from the data and the fixture's rate, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_pyre_cooldown_s', r) / fx.state.build.derived.attackRateMult);
  const anim = settingNumber('w_pyre_anim_s');
  const scale = period < anim ? period / anim : 1;
  return {
    fx, scale,
    gap: fx.ctx.ticks(period),
    wind: fx.ctx.ticks(settingNumber('w_pyre_windup_s') * scale),
    span: fx.ctx.ticks(settingNumber('w_pyre_hit_s') * scale),
    after: fx.ctx.ticks(secondS * scale),
    count: r.form === 'evolved' ? settingNumber('w_pyre_rings_evolved') : 1,
  };
}

/** The last radius of a fixture (BALANCE-build.md l.36; l.438), read from the data and the fixture's build. */
function lastOf(fx: WeaponFixture, r: CheckRow): number {
  const base = rowSetting('w_pyre_radius_L', r);
  const window = fx.state.view.base;
  const hold = Math.max(base, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  return Math.min(base * fx.state.build.derived.areaMult, hold, capL);
}

/** Lays the Area by hand so that the row's radius times it is the weapon's cap. */
function toCap(b: Bed, r: CheckRow): Bed {
  b.fx.state.build.derived.areaMult = capL / rowSetting('w_pyre_radius_L', r);
  return b;
}

/** The hits of a body that are no status's (as `hitsOn` of pyre_nova_clauses.test.ts). */
const landed = (b: Bed, id: number): number[] => b.fx.hits.filter((h) => h.enemyId === id && h.kind !== 'status').map((h) => h.tick);

/** The bed of a row at its own rate. */
const plain = (r: CheckRow): Bed => laid(weaponFixture(ID, r.rank, r.form), r);

/** The bed of a row with the rate laid by hand past every build: the period is `cooldown_min_s` (the PICK above). */
function fast(r: CheckRow): Bed {
  const fx = weaponFixture(ID, r.rank, r.form);
  fx.state.build.derived.attackRateMult = rowSetting('w_pyre_cooldown_s', r) / settingNumber('cooldown_min_s');
  return laid(fx, r);
}

interface Shape { id: string; tell: boolean; from: number; until: number; ticks: number[]; outer: number[]; inner: number[] }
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
      const seen = byId.get(id) ?? { id, tell: s.phase === 'tell', from: s.from, until: s.until, ticks: [], outer: [], inner: [] };
      // A shape keeps its start, its end and its phase for its whole life.
      expect([s.from, s.until, s.phase === 'tell']).toEqual([seen.from, seen.until, seen.tell]);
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

/** The tick the clock of ring `no` of attack `j` starts. */
const clockOf = (b: Bed, j: number, no: number): number => j * b.gap + b.fx.ctx.ticks(no * secondS * b.scale);

/** The ride's length: WATCH attacks and the whole of the last one's rings. */
const whole = (b: Bed): number => (WATCH - 1) * b.gap + clockOf(b, 0, b.count - 1) + b.wind + b.span + 1;

/** The attacks that start inside a ride. */
const attacks = (b: Bed, ticks: number): number[] => Array.from({ length: Math.floor((ticks - 1) / b.gap) + 1 }, (_, j) => j);

for (const r of rows) {
  describe(`pyre_nova.ts, ${r.label}: BALANCE-weapons.md l.79 \`weapon_anim_scale_rule\` under a rate laid by hand`, () => {
    it('(1) the premise: under the laid rate the period is `cooldown_min_s`, under `w_pyre_anim_s`; the wind-up and the growth are each shorter in ticks than at the row\'s own rate, and neither is 0', () => {
      const b = fast(r);
      const own = plain(r);
      expect(own.scale).toBe(1);
      expect(b.scale).toBeLessThan(1);
      expect(b.gap).toBe(b.fx.ctx.ticks(settingNumber('cooldown_min_s')));
      expect(b.gap).toBeLessThan(b.fx.ctx.ticks(settingNumber('w_pyre_anim_s')));
      expect(b.wind).toBeLessThan(own.wind);
      expect(b.span).toBeLessThan(own.span);
      expect(Math.min(b.wind, b.span)).toBeGreaterThan(0);
    });

    it(`(2) over ${WATCH} attacks the beat \`fire\` is said a period apart, from the first tick`, () => {
      const b = fast(r);
      const log = ride(b, whole(b));
      expect(log.said['fire'] ?? []).toEqual(attacks(b, log.ticks).map((j) => j * b.gap));
    });

    it('(3) each ring\'s tell is listed from the tick its clock starts for the scaled wind-up, on those ticks and no other', () => {
      const b = fast(r);
      const log = ride(b, whole(b));
      const asked = attacks(b, log.ticks).flatMap((j) => Array.from({ length: b.count }, (_, no) => clockOf(b, j, no)))
        .filter((at) => at < log.ticks)
        .map((at) => ({ from: at, until: at + b.wind - 1, ticks: span(at, at + b.wind - 1, log.ticks) }));
      const tells = log.shapes.filter((s) => s.tell).map((s) => ({ from: s.from, until: s.until, ticks: s.ticks }));
      const order = (p: { from: number }, q: { from: number }) => p.from - q.from;
      expect(tells.sort(order)).toEqual(asked.sort(order));
      expect(asked.length).toBeGreaterThanOrEqual(WATCH * b.count);
    });

    it('(4) each ring is listed from the tick after its tell\'s last for the scaled growth, on those ticks and no other; its outer edge grows on every tick and ends on the radius it ends on at the row\'s own rate', () => {
      const b = fast(r);
      const log = ride(b, whole(b));
      const asked = attacks(b, log.ticks).flatMap((j) => Array.from({ length: b.count }, (_, no) => clockOf(b, j, no) + b.wind))
        .filter((from) => from < log.ticks)
        .map((from) => ({ from, until: from + b.span - 1, ticks: span(from, from + b.span - 1, log.ticks) }));
      const rings = log.shapes.filter((s) => !s.tell);
      const order = (p: { from: number }, q: { from: number }) => p.from - q.from;
      expect(rings.map((s) => ({ from: s.from, until: s.until, ticks: s.ticks })).sort(order)).toEqual(asked.sort(order));
      // The radius a ring ends on at the row's own rate, on the same bed.
      const own = plain(r);
      const ownFirst = ride(own, own.wind + own.span).shapes.filter((s) => !s.tell).sort(order)[0]!;
      expect(ownFirst.outer.length).toBe(own.span);
      const last = ownFirst.outer.at(-1)!;
      const full = rings.filter((s) => s.ticks.length === b.span);
      expect(full.length).toBeGreaterThanOrEqual(WATCH * b.count);
      for (const s of full) {
        expect(s.outer.length).toBe(b.span);
        for (let i = 1; i < s.outer.length; i++) expect(s.outer[i]!).toBeGreaterThan(s.outer[i - 1]!);
        expect(s.outer.at(-1)!).toBeCloseTo(last, DIGITS);
      }
    });

    it('(5) a ring after the first: the beat `second` is said the scaled time after the attack\'s start, the tick that ring\'s tell starts; a row of one ring says none', () => {
      const b = fast(r);
      const log = ride(b, whole(b));
      const asked = attacks(b, log.ticks).flatMap((j) => Array.from({ length: b.count - 1 }, (_, i) => clockOf(b, j, i + 1))).filter((at) => at < log.ticks);
      expect((log.said['second'] ?? []).slice().sort((p, q) => p - q)).toEqual(asked.sort((p, q) => p - q));
      if (b.count > 1) {
        // The premise: the scaled time is shorter than the plan's own and not 0.
        expect(b.after).toBeLessThan(b.fx.ctx.ticks(secondS));
        expect(b.after).toBeGreaterThan(0);
        const starts = log.shapes.filter((s) => s.tell).map((s) => s.from);
        for (const at of asked) expect(starts).toContain(at);
      }
    });

    it('(6) a body of no size, held by the test on the radius the ring grows from, is hit once by each ring, on the first tick of that ring\'s growth, and on no other tick', () => {
      const b = fast(r);
      const way = forward(b.fx);
      const body = still(b.fx, way.x * fromL, way.y * fromL);
      expect(body.hurtRadius).toBe(0);
      const stood = { ...body.pos };
      // The ring pushes the body it hits (l.439): the test lays it back where it stood before every tick.
      const log = ride(b, whole(b), () => { body.pos = { ...stood }; });
      // The first tick of the growth of every ring that begins to grow inside the ride.
      const grown = attacks(b, log.ticks).flatMap((j) => Array.from({ length: b.count }, (_, no) => clockOf(b, j, no) + b.wind))
        .filter((from) => from < log.ticks).sort((p, q) => p - q);
      expect(landed(b, body.id)).toEqual(grown);
      expect(grown.length).toBeGreaterThanOrEqual(WATCH * b.count);
    });

    for (const [name, make] of [['the row\'s own Area', (): Bed => fast(r)], ['an Area laid to `w_pyre_radius_cap_L`', (): Bed => toCap(fast(r), r)]] as const) {
      it(`(7) ${name}: bodies of no size held on ${SAMPLES} radii from the radius the ring grows from toward the last are each hit once by each ring, on a tick of that ring's growth`, () => {
        const b = make();
        const way = forward(b.fx);
        const last = lastOf(b.fx, r);
        // The premise: the ring has ground to grow over, and steps further in a tick than its band is thick.
        expect(last).toBeGreaterThan(fromL);
        expect((last - fromL) / b.span).toBeGreaterThanOrEqual(bandL);
        const bodies = Array.from({ length: SAMPLES }, (_, k) => {
          const at = fromL + ((last - fromL) * k) / SAMPLES;
          const body = still(b.fx, way.x * at, way.y * at);
          return { body, stood: { ...body.pos } };
        });
        const log = ride(b, whole(b), () => { for (const q of bodies) q.body.pos = { ...q.stood }; });
        // The first tick of the growth of every ring that begins to grow inside the ride, in order; `whole` of
        // them grow whole inside it. A ring the ride's end cuts may have hit a body or not yet.
        const begun = attacks(b, log.ticks).flatMap((j) => Array.from({ length: b.count }, (_, no) => clockOf(b, j, no) + b.wind))
          .filter((from) => from < log.ticks).sort((p, q) => p - q);
        const wholeOnes = begun.filter((from) => from + b.span - 1 < log.ticks).length;
        expect(wholeOnes).toBe(WATCH * b.count);
        for (const [k, q] of bodies.entries()) {
          const hits = landed(b, q.body.id);
          expect(hits.length, `the body on radius ${k} of ${SAMPLES}`).toBeGreaterThanOrEqual(wholeOnes);
          expect(hits.length, `the body on radius ${k} of ${SAMPLES}`).toBeLessThanOrEqual(begun.length);
          // Hit i is ring i's: on a tick of that ring's growth. Every ring grows alike, so the order holds.
          for (const [i, at] of hits.entries()) {
            expect(at, `the body on radius ${k} of ${SAMPLES}, the ring that grows from tick ${begun[i]!}`).toBeGreaterThanOrEqual(begun[i]!);
            expect(at, `the body on radius ${k} of ${SAMPLES}, the ring that grows from tick ${begun[i]!}`).toBeLessThan(begun[i]! + b.span);
          }
        }
      });
    }

    for (const [name, make] of [['the row\'s own Area', (): Bed => plain(r)], ['an Area laid to `w_pyre_radius_cap_L`', (): Bed => toCap(plain(r), r)]] as const) {
      it(`(8) the row's own rate, ${name}: on every tick of the growth the listed band is \`w_pyre_ring_band_L\` thick or reaches the centre`, () => {
        const b = make();
        const rings = ride(b, b.wind + b.span).shapes.filter((s) => !s.tell).sort((p, q) => p.from - q.from);
        const first = rings[0]!;
        expect(first.outer.length).toBe(b.span);
        expect(first.inner.length).toBe(b.span);
        for (const [i, outer] of first.outer.entries()) expect(first.inner[i]!).toBeCloseTo(Math.max(0, outer - bandL), DIGITS);
        // The last radius the bed asks for is the one the ring ends on.
        expect(first.outer.at(-1)!).toBeCloseTo(lastOf(b.fx, r), DIGITS);
      });
    }
  });
}
