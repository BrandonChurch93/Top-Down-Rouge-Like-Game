// THE CLAUSES OF THE PLAN'S LINES OF WEAPON 7 (src/sim/weapons/pyre_nova.ts), EACH HELD HERE BY A TEST OF ITS
// OWN. Tests alone: no line of src is changed. Found by changing pyre_nova.ts a line at a time and running the
// tests that name the weapon or ride every weapon: where a changed line stayed green, its clause had no test
// seen, and has one here. The other clauses of the same lines stand beside them, so the lines are whole in one
// file. The plan by file and line (the words stand in the plan):
//   game-plan/BALANCE-weapons.md l.130 (the timing table, the row `pyre`: `w_pyre_windup_s`, `w_pyre_hit_s`,
//     `w_pyre_anim_s`, the column of the notes, the last column).
//   l.426; l.430 to l.435 (the rows: `w_pyre_damage`, `w_pyre_cooldown_s`, `w_pyre_radius_L`, `w_pyre_push_L`,
//     `w_pyre_rings`); l.437 `w_pyre_ring_band_L`; l.438 `w_pyre_radius_cap_L`; l.439; l.440; l.448; l.450; l.452.
//   l.74 (an attack on every cooldown with no body near); l.79 `weapon_anim_scale_rule`.
//   game-plan/BALANCE-build.md l.35 (the period), l.36 (Area; the hold of a radial attack round the knight),
//     l.81 (a status's basis), l.86 (`status_burn_s`, one stack), l.100 to l.106 (the column Push), l.112.
//   game-plan/SOUND.md l.291 (W017), l.292 (W018).
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of pyre_nova.ts, none of them
// the plan's own words): the outer edge grows by equal steps and stands one step past `w_pyre_ring_from_L` on
// the first tick and on the last radius on the last tick (pyre_nova.ts l.18 to l.25); the tell (pyre_nova.ts
// l.52 to l.60); the first attack starts on the first tick (frame.ts, cycle); the facts of contract 2 on a hit;
// a prop in the band is given to the field on every tick it is in the band.
//
// WHERE THE BAND IS, one test holds the shape the weapon shows to the plan's numbers; the tests of who is hit
// reckon the band from the same numbers.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). Two
// tests lay the window at 1.00x by hand (state.view.base, read by shapes.ts, radial) and say so: they are about
// the hold of BALANCE-build.md l.36 and the cap of l.438. Every loop is a count of ticks, rows or rings. No
// number of the game is typed: every time, length and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Vec } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'pyre_nova';
const rows = checkRows(ID);
const band = settingNumber('w_pyre_ring_band_L');
const cap = settingNumber('w_pyre_radius_cap_L');
/** l.130, the notes' column: the radius the ring grows from, and the second ring's time after the first. */
const fromL = proseNumber('w_pyre_ring_from_L');
const secondS = proseNumber('w_pyre_second_ring_after_s');

/** The test's own nudge either side of a limit, a share of a step or a length. No number of the game. */
const HAIR = 1 / 16;
/** The attacks a ride is watched for. The test's own count. */
const WATCH = 3;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** The ticks a ride is watched past an attack's reckoned end. The test's own. */
const SPARE = 2;
/** Where still bodies stand, shares of the last radius. The test's own. */
const SHARES = [1 / 4, 1 / 2, 3 / 4];
const HALF = 1 / 2;
/** A place out of every ring's reach, in last radii. The test's own. */
const FAR = 4;
/** How far the knight rides while one ring is told and grows, a share of the last radius. The test's own. */
const SHIFT = 1 / 2;
/** The four ways bodies are laid from the knight: units, no number of the game. */
const WAYS: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];

type Relic = 'relic_quiver' | 'relic_fletching' | 'relic_reliquary';
interface Build { name: string; most: Most[]; relics: Relic[] }
const NONE: Build = { name: 'no gain of the build', most: [], relics: [] };
const SPEED: Build = { name: 'the most Attack speed a build holds', most: ['speed'], relics: [] };
const AREA: Build = { name: 'the most Area a build holds', most: ['area'], relics: [] };
const DAMAGE: Build = { name: 'the most Damage a build holds', most: ['damage'], relics: [] };
const QUIVER: Build = { name: 'the Quiver at its last rank', most: [], relics: ['relic_quiver'] };
const FLETCHING: Build = { name: 'Fletching at its last rank', most: [], relics: ['relic_fletching'] };
const RELIQUARY: Build = { name: 'the Reliquary at its last rank', most: [], relics: ['relic_reliquary'] };

interface Bed {
  fx: WeaponFixture;
  /** The ticks from one attack's start to the next (BALANCE-build.md l.35). */
  gap: number;
  /** The ticks of the wind-up, of the growth, and from one ring's clock to the next ring's (l.130, l.79). */
  wind: number;
  span: number;
  after: number;
  /** The rings of one attack (l.430 to l.435). */
  count: number;
  /** The ring's last radius under the build (l.430 to l.435, l.438; BALANCE-build.md l.36), and the radius it grows from. */
  last: number;
  start: number;
  /** The outer edge's growth of one tick. */
  step: number;
  /** The hit of the build and the row's push. */
  damage: number;
  push: number;
  /** The bodies the test laid, for the pushes asked of them. */
  bodies: Enemy[];
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_pyre_cooldown_s', r) / d.attackRateMult);
  const anim = settingNumber('w_pyre_anim_s');
  const scale = period < anim ? period / anim : 1;
  const base = rowSetting('w_pyre_radius_L', r);
  const window = fx.state.view.base;
  // BALANCE-build.md l.36: the Area's length, held to the larger of the row's radius and the window's share.
  const hold = Math.max(base, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  const last = Math.min(base * d.areaMult, hold, cap);
  const start = Math.min(fromL, last);
  const span = fx.ctx.ticks(settingNumber('w_pyre_hit_s') * scale);
  return {
    fx,
    gap: fx.ctx.ticks(period),
    wind: fx.ctx.ticks(settingNumber('w_pyre_windup_s') * scale),
    span,
    after: fx.ctx.ticks(secondS * scale),
    count: r.form === 'evolved' ? settingNumber('w_pyre_rings_evolved') : 1,
    last, start, step: (last - start) / span,
    damage: rowSetting('w_pyre_damage', r) * d.damageMult,
    push: rowSetting('w_pyre_push_L', r),
    bodies: [],
  };
}

/** A fixture under a build: the forge's ranks and the relics of most_build.ts, and the relics named here laid the same way. */
function built(r: CheckRow, build: Build, fx = builtMost(ID, r, ...build.most)): WeaponFixture {
  if (build.relics.length > 0) {
    // As most_build.ts lays a relic: at the last rank (rank_cap), the build made again by the game's own rebuild.
    for (const item of build.relics) fx.state.build.relics.push({ item, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    fx.state.build.mutation = {};
  }
  return fx;
}

const bed = (r: CheckRow, build: Build = NONE): Bed => laid(built(r, build), r);

/** The band on tick `into` of a ring's growth (0 the first), as built: pyre_nova.ts l.18 to l.25. */
const outerAt = (b: Bed, into: number): number => b.start + (b.last - b.start) * (into + 1) / b.span;
const innerAt = (b: Bed, into: number): number => Math.max(0, outerAt(b, into) - band);

/** The ticks of a ring's growth on which the band covers a point `at` L from the knight (a body with no size). */
function covers(b: Bed, at: number): number[] {
  const out: number[] = [];
  for (let into = 0; into < b.span; into++) {
    // THE PREMISE of every test that lays a body: it stands a clear way off both edges of every tick.
    for (const edge of [outerAt(b, into), innerAt(b, into)]) {
      if (Math.abs(edge - at) < b.step * HAIR * HAIR) throw new Error(`the test's body at ${at} L stands on an edge of tick ${into}`);
    }
    if (innerAt(b, into) <= at && at <= outerAt(b, into)) out.push(into);
  }
  return out;
}

/**
 * A place for a still body near `at` L from the knight that stands clear of both edges of every tick (and so
 * does the place each of `shifts` farther out): the first of `at` and the hairs of a step past it that does.
 */
function clearAt(b: Bed, at: number, shifts: number[] = [0]): number {
  const room = b.step * HAIR * HALF;
  const clear = (x: number): boolean => {
    for (let into = 0; into < b.span; into++) if (Math.abs(outerAt(b, into) - x) < room || Math.abs(innerAt(b, into) - x) < room) return false;
    return true;
  };
  for (let j = 0; j * HAIR <= 1; j++) {
    const x = at + j * b.step * HAIR;
    if (shifts.every((shift) => clear(x + shift))) return x;
  }
  throw new Error(`no clear place within a step of ${at} L`);
}

/** The tick the clock of ring `ring` of attack `attack` starts, and the first tick it is grown on. */
const clockOf = (b: Bed, attack: number, ring: number): number => attack * b.gap + ring * b.after;
const liveOf = (b: Bed, attack: number, ring: number): number => clockOf(b, attack, ring) + b.wind;
/** Every ring of the first `attacks` attacks, in the order of their clocks. */
function ringsOf(b: Bed, attacks: number): { attack: number; ring: number }[] {
  const out: { attack: number; ring: number }[] = [];
  for (let attack = 0; attack < attacks; attack++) for (let ring = 0; ring < b.count; ring++) out.push({ attack, ring });
  return out;
}
/** The ticks on which a still body `at` L from a still knight is due a hit in the first `attacks` attacks: once a ring. */
const dueAt = (b: Bed, at: number, attacks = 1, firstRing = 0): number[] =>
  ringsOf(b, attacks).filter((x) => x.ring >= firstRing && covers(b, at).length > 0).map((x) => liveOf(b, x.attack, x.ring) + covers(b, at)[0]!);

/** The ticks of one attack from its start to past its last ring's end. */
const whole = (b: Bed): number => (b.count - 1) * b.after + b.wind + b.span + SPARE;

/** A still body `at` L from the knight along a way. */
function foe(b: Bed, way: Vec, at: number, form: Enemy['form'] = 'regular'): Enemy {
  const e = still(b.fx, way.x * at, way.y * at, form);
  b.bodies.push(e);
  return e;
}

interface Shown { id: number; x: number; y: number; inner: number; outer: number; from: number; until: number; phase: string }
interface Told { id: number; x: number; y: number; r: number; from: number; until: number; phase: string }
interface Said { beat: string; pos: Vec }
interface Pushed { id: number; x: number; y: number }
interface Tick { n: number; at: Vec; rings: Shown[]; tells: Told[]; said: Said[]; pushed: Pushed[] }

/**
 * Rides `ticks` ticks, `each(n)` before tick n's fire: of every tick the knight's place, the rings and the
 * circles the weapon shows, the beats it said, and the pushes asked on that tick of the bodies the test laid
 * (the contract's SharedStatus.push: left on the body for its owner).
 */
function ride(b: Bed, ticks: number, each?: (n: number) => void): Tick[] {
  const out: Tick[] = [];
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    each?.(n);
    const at = { x: b.fx.state.rider.pos.x, y: b.fx.state.rider.pos.y };
    run(b.fx, 1);
    const tick: Tick = { n, at, rings: [], tells: [], said: [], pushed: [] };
    for (const s of b.fx.state.shapes) {
      if (s.weapon !== ID) continue;
      if (s.shape.kind === 'ring') tick.rings.push({ id: s.id, x: s.shape.x, y: s.shape.y, inner: s.shape.rInner, outer: s.shape.rOuter, from: s.from, until: s.until, phase: s.phase });
      if (s.shape.kind === 'circle') tick.tells.push({ id: s.id, x: s.shape.x, y: s.shape.y, r: s.shape.r, from: s.from, until: s.until, phase: s.phase });
    }
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) tick.said.push({ beat: e.beat, pos: e.pos });
    for (const e of b.bodies) {
      const asked = e.status['push'] as { x: number; y: number; tick: number } | undefined;
      if (asked && asked.tick === n) tick.pushed.push({ id: e.id, x: asked.x, y: asked.y });
    }
    out.push(tick);
  }
  return out;
}

const apart = (p: Vec, q: Vec): number => Math.hypot(p.x - q.x, p.y - q.y);
/** The hits of the weapon itself on a body (no tick of a status). */
const hitsOn = (b: Bed, e: Enemy) => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status');
const ticksOn = (b: Bed, e: Enemy): number[] => hitsOn(b, e).map((h) => h.tick);
const burnOf = (e: Enemy) => e.status['burn'] as { shots: { until: number; basis: number }[] } | undefined;
/** The span of a shape as a word, for a list that is compared whole. */
const life = (s: { from: number; until: number }): string => `${s.from} to ${s.until}`;

describe('pyre_nova.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  for (const r of rows) {
    for (const build of [NONE, SPEED, AREA]) {
      it(`${r.label}, ${build.name}: one attack ends before the next starts; the band is wider than two steps; the last radius is past the start and the band; the period is not under \`w_pyre_anim_s\`, so l.79 \`weapon_anim_scale_rule\` scales no time of this row`, () => {
        const b = bed(r, build);
        const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_pyre_cooldown_s', r) / b.fx.state.build.derived.attackRateMult);
        expect(period).toBeGreaterThanOrEqual(settingNumber('w_pyre_anim_s'));
        expect(b.gap).toBeGreaterThan(whole(b));
        expect(b.step).toBeGreaterThan(0);
        expect(b.step + b.step).toBeLessThan(band);
        expect(b.last).toBeGreaterThan(fromL + band);
        expect(innerAt(b, 0)).toBeGreaterThan(0);
        expect(b.push).toBeGreaterThan(0);
        expect(b.push).toBeLessThanOrEqual(settingNumber('control_push_cap_L'));
        if (b.count > 1) {
          expect(b.after).toBeGreaterThan(0);
          expect(b.after).toBeLessThan(b.wind + b.span);
        }
      });
    }
  }

  it('the most Attack speed, the most Area, the most Damage, the Quiver, Fletching and the Reliquary each give a build more than none', () => {
    const r = rows[0]!;
    const none = bed(r);
    const derived = (build: Build) => bed(r, build).fx.state.build.derived;
    expect(bed(r, SPEED).gap).toBeLessThan(none.gap);
    expect(bed(r, AREA).last * (1 - HAIR)).toBeGreaterThan(none.last);
    expect(bed(r, DAMAGE).damage).toBeGreaterThan(none.damage);
    expect(derived(QUIVER).extraCount).toBeGreaterThan(derived(NONE).extraCount);
    expect(derived(FLETCHING).flightSpeedMult).toBeGreaterThan(derived(NONE).flightSpeedMult);
    expect(derived(FLETCHING).extraPierce).toBeGreaterThan(derived(NONE).extraPierce);
    expect(derived(RELIQUARY).durationMult).toBeGreaterThan(derived(NONE).durationMult);
  });
});

for (const r of rows) {
  describe(`pyre_nova.ts, ${r.label}: the times and the shape (BALANCE-weapons.md l.130, l.437, l.438, l.440, l.450, l.74; BALANCE-build.md l.35, l.36; SOUND.md l.291)`, () => {
    for (const build of [NONE, SPEED]) {
      it(`l.130 \`w_pyre_windup_s\`, \`w_pyre_hit_s\`; l.450 and l.74, an attack on every period with 0 bodies on the field; ${build.name}: on every tick of ${WATCH} periods the rings shown are those due, each from its wind-up's end for its growth's ticks`, () => {
        const b = bed(r, build);
        const log = ride(b, WATCH * b.gap);
        const all = ringsOf(b, WATCH);
        for (const t of log) {
          const due = all.map((x) => liveOf(b, x.attack, x.ring)).filter((from) => from <= t.n && t.n < from + b.span);
          expect(t.rings.map(life).sort(), `tick ${t.n}`).toEqual(due.map((from) => life({ from, until: from + b.span - 1 })).sort());
        }
        expect(new Set(log.flatMap((t) => t.rings.map((s) => s.id))).size).toBe(all.length);
      });

      it(`l.450, l.74 and SOUND.md l.291, ${build.name}: the beat fire is said ${WATCH} times in ${WATCH} periods, on each period's first tick, at the knight's place`, () => {
        const b = bed(r, build);
        const log = ride(b, WATCH * b.gap);
        const fires = log.filter((t) => t.said.some((s) => s.beat === 'fire'));
        expect(fires.map((t) => t.n)).toEqual(Array.from({ length: WATCH }, (_, n) => n * b.gap));
        for (const t of fires) {
          expect(t.said.filter((s) => s.beat === 'fire').length).toBe(1);
          expect(apart(t.said.find((s) => s.beat === 'fire')!.pos, t.at)).toBeCloseTo(0, DIGITS);
        }
      });
    }

    for (const build of [NONE, SPEED, AREA]) {
      it(`l.130, the notes' column, l.437 and l.438, ${build.name}: on every tick a ring is shown its two edges are \`w_pyre_ring_band_L\` apart, the outer edge has grown one equal step, stands one step past \`w_pyre_ring_from_L\` on the first tick (as built) and on the last radius on the last tick; its centre is the knight's place`, () => {
        const b = bed(r, build);
        const log = ride(b, whole(b));
        let seen = 0;
        for (const t of log) {
          for (const s of t.rings) {
            const into = t.n - s.from;
            seen++;
            expect(s.outer, `tick ${t.n}`).toBeCloseTo(outerAt(b, into), DIGITS);
            expect(s.outer - s.inner, `tick ${t.n}`).toBeCloseTo(band, DIGITS);
            expect(apart(s, t.at), `tick ${t.n}`).toBeCloseTo(0, DIGITS);
            if (into === 0) expect(s.outer - b.step).toBeCloseTo(fromL, DIGITS);
            if (t.n === s.until) expect(s.outer).toBeCloseTo(b.last, DIGITS);
          }
        }
        expect(seen).toBe(b.count * b.span);
        // l.438 and BALANCE-build.md l.36: the last radius under the build, never past the cap.
        expect(b.last).toBeLessThanOrEqual(cap);
        expect(b.last).toBeGreaterThanOrEqual(rowSetting('w_pyre_radius_L', r));
      });

      it(`the tell (as built: pyre_nova.ts l.52 to l.60), ${build.name}: on every tick of a ring's wind-up one circle of the last radius is shown round the knight, phase tell, from the ring's clock to the tick before it grows; 0 circles on every other tick`, () => {
        const b = bed(r, build);
        const log = ride(b, whole(b));
        const all = ringsOf(b, 1);
        for (const t of log) {
          const due = all.map((x) => clockOf(b, x.attack, x.ring)).filter((from) => from <= t.n && t.n < from + b.wind);
          expect(t.tells.map(life).sort(), `tick ${t.n}`).toEqual(due.map((from) => life({ from, until: from + b.wind - 1 })).sort());
          for (const s of t.tells) {
            expect(s.r).toBeCloseTo(b.last, DIGITS);
            expect(s.phase).toBe('tell');
            expect(apart(s, t.at)).toBeCloseTo(0, DIGITS);
          }
        }
        expect(new Set(log.flatMap((t) => t.tells.map((s) => s.id))).size).toBe(all.length);
      });
    }

    it(`l.440, the most Attack speed a build holds: the most rings shown on one tick of ${WATCH} periods is the row's count of rings`, () => {
      const b = bed(r, SPEED);
      const log = ride(b, WATCH * b.gap);
      expect(Math.max(...log.map((t) => t.rings.length))).toBe(b.count);
    });

    it(`the weapon's own list of its rings (as built: pyre_nova.ts l.14, l.79), the most Attack speed a build holds: over ${WATCH} periods the list holds at most the row's count of rings, and 0 rings after the last tick of each attack's last ring`, () => {
      const b = bed(r, SPEED);
      const ends = Array.from({ length: WATCH }, (_, attack) => liveOf(b, attack, b.count - 1) + b.span - 1);
      const held: number[] = [];
      const after: number[] = [];
      for (let i = 0; i < WATCH * b.gap; i++) {
        const n = b.fx.state.clock.tick;
        run(b.fx, 1);
        const size = (b.fx.slot.own['rings'] as unknown[]).length;
        held.push(size);
        if (ends.includes(n)) after.push(size);
      }
      expect(Math.max(...held)).toBe(b.count);
      expect(after).toEqual(ends.map(() => 0));
    });

    it(`l.438 \`w_pyre_radius_cap_L\`, with Area at \`area_mult_cap\` and the window at 1.00x laid wide by hand: the ring's last tick stands on ${rowSetting('w_pyre_radius_L', r) * settingNumber('area_mult_cap') > cap ? 'the cap, under the Area\'s length' : 'the Area\'s length (on this row it does not reach the cap)'}; a body one hair of a step inside it is hit on that tick, a body one hair past it 0 times`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const most = settingNumber('area_mult_cap');
      const base = rowSetting('w_pyre_radius_L', r);
      const reach = Math.min(base * most, cap);
      fx.state.build.derived.areaMult = most;
      // THE WINDOW AT 1.00x LAID BY HAND (shapes.ts, radial, reads state.view.base): wide enough that the hold of
      // BALANCE-build.md l.36 does not bite before the weapon's own cap.
      const side = (base * most * (1 + HAIR)) / settingNumber('area_local_short_side_share');
      fx.state.view.base = { ...fx.state.view.base, w: side, h: side };
      const b = laid(fx, r);
      expect(b.last).toBeCloseTo(reach, DIGITS);
      const inside = foe(b, WAYS[0]!, reach - b.step * HAIR);
      const past = foe(b, WAYS[1]!, reach + b.step * HAIR);
      const log = ride(b, whole(b));
      for (const t of log) for (const s of t.rings) if (t.n === s.until) expect(s.outer).toBeCloseTo(reach, DIGITS);
      expect(ticksOn(b, inside)).toEqual(ringsOf(b, 1).map((x) => liveOf(b, x.attack, x.ring) + b.span - 1));
      expect(ticksOn(b, past)).toEqual([]);
    });

    it('BALANCE-build.md l.36, the hold of a radial attack round the knight, with the most Area a build holds and the window at 1.00x laid narrow by hand: the ring\'s last tick stands on the hold, under the Area\'s length and under the cap', () => {
      const fx = built(r, AREA);
      const base = rowSetting('w_pyre_radius_L', r);
      const held = base * (1 + HAIR);
      expect(held).toBeLessThan(base * fx.state.build.derived.areaMult);
      expect(held).toBeLessThan(cap);
      // THE WINDOW AT 1.00x LAID BY HAND (shapes.ts, radial, reads state.view.base): its short side gives the hold.
      const side = held / settingNumber('area_local_short_side_share');
      fx.state.view.base = { ...fx.state.view.base, w: side * (1 + HAIR), h: side };
      const b = laid(fx, r);
      expect(b.last).toBeCloseTo(held, DIGITS);
      const inside = foe(b, WAYS[0]!, held - b.step * HAIR);
      const past = foe(b, WAYS[1]!, held + b.step * HAIR);
      const log = ride(b, whole(b));
      for (const t of log) for (const s of t.rings) if (t.n === s.until) expect(s.outer).toBeCloseTo(held, DIGITS);
      expect(ticksOn(b, inside)).toEqual(ringsOf(b, 1).map((x) => liveOf(b, x.attack, x.ring) + b.span - 1));
      expect(ticksOn(b, past)).toEqual([]);
    });
  });

  describe(`pyre_nova.ts, ${r.label}: who is hit (BALANCE-weapons.md l.130, l.437, l.438, l.450)`, () => {
    for (const build of [NONE, AREA]) {
      it(`l.130, the notes' column, once per ring, ${build.name}: a still body at each of ${SHARES.length} shares of the last radius takes one hit of each ring of ${WATCH} attacks and 0 more, each on the first tick the band covers it, each of the row's damage by the build's gain of Damage alone`, () => {
        const b = bed(r, build);
        const bodies = SHARES.map((share, i) => ({ at: clearAt(b, b.last * share), e: foe(b, WAYS[i % WAYS.length]!, clearAt(b, b.last * share)) }));
        ride(b, WATCH * b.gap);
        for (const body of bodies) {
          expect(covers(b, body.at).length).toBeGreaterThan(1);
          expect(ticksOn(b, body.e), `at ${body.at} L`).toEqual(dueAt(b, body.at, WATCH));
          expect(ticksOn(b, body.e).length).toBe(WATCH * b.count);
          for (const h of hitsOn(b, body.e)) expect(h.amount).toBeCloseTo(b.damage, DIGITS);
        }
      });

      it(`l.130, the notes' column, and l.438, the four edges, ${build.name}: a body a hair of a step inside the last radius is hit on a ring's last tick; a hair past it 0 times; a hair outside the first tick's inner edge on the first tick; a hair inside that edge 0 times`, () => {
        const b = bed(r, build);
        const last = foe(b, WAYS[0]!, b.last - b.step * HAIR);
        const past = foe(b, WAYS[1]!, b.last + b.step * HAIR);
        const first = foe(b, WAYS[2]!, innerAt(b, 0) + b.step * HAIR);
        const core = foe(b, WAYS[3]!, innerAt(b, 0) * (1 - HAIR));
        ride(b, whole(b));
        const lives = ringsOf(b, 1).map((x) => liveOf(b, x.attack, x.ring));
        expect(ticksOn(b, last)).toEqual(lives.map((from) => from + b.span - 1));
        expect(ticksOn(b, past)).toEqual([]);
        expect(ticksOn(b, first)).toEqual(lives);
        expect(ticksOn(b, core)).toEqual([]);
      });
    }

    it('l.437, the band: a body that comes to stand a hair of a step behind the inner edge on a tick of the first ring\'s growth takes 0 hits of that ring; one that comes to stand a hair inside the band on that tick is hit on that tick', () => {
      const into = Math.floor(bed(r).span * HALF);
      const hitsOf = (place: (b: Bed) => number) => {
        const b = bed(r);
        const body = foe(b, WAYS[0]!, b.last * FAR);
        const at = place(b);
        ride(b, whole(b), (n) => {
          if (n === liveOf(b, 0, 0) + into) body.pos.x = b.fx.state.rider.pos.x + at;
        });
        return { b, at, ticks: ticksOn(b, body) };
      };
      const behind = hitsOf((b) => innerAt(b, into) - b.step * HAIR);
      // The first ring has passed it; each later ring of the attack is still to come and is due.
      const later = dueAt(behind.b, behind.at, 1, 1);
      expect(later.length).toBe(behind.b.count - 1);
      for (const tick of later) expect(tick).toBeGreaterThan(liveOf(behind.b, 0, 0) + into);
      expect(behind.ticks).toEqual(later);
      const within = hitsOf((b) => innerAt(b, into) + b.step * HAIR);
      expect(within.ticks[0]).toBe(liveOf(within.b, 0, 0) + into);
      expect(within.ticks.length).toBe(within.b.count);
    });

    it('a body\'s own size counts (as built: frame.ts, inRing): a body of a size, its centre less than its size past the last radius, is hit on a ring\'s last tick; its centre more than its size past it, 0 times', () => {
      const b = bed(r);
      // The test's own size of a body: a share of the band.
      const size = band * HAIR;
      expect(size * HAIR).toBeLessThan(b.step);
      const touching = foe(b, WAYS[0]!, b.last + size * (1 - HAIR));
      const clear = foe(b, WAYS[1]!, b.last + size * (1 + HAIR));
      touching.hurtRadius = size;
      clear.hurtRadius = size;
      ride(b, whole(b));
      expect(ticksOn(b, touching)).toEqual(ringsOf(b, 1).map((x) => liveOf(b, x.attack, x.ring) + b.span - 1));
      expect(ticksOn(b, clear)).toEqual([]);
    });
  });

  describe(`pyre_nova.ts, ${r.label}: the centre (BALANCE-weapons.md l.130, the last column)`, () => {
    it('the knight rides on through the first ring\'s wind-up and growth: on every tick every circle and ring shown is centred on his place of that tick; a body is hit on the first tick a ring shown covers it and at no other; a body in reach only from the attack\'s first place takes 0 hits; a push is asked away from his place of the hit\'s tick; every beat is said at his place of its tick', () => {
      const b = bed(r);
      const ticks = b.wind + b.span;
      const stride = (b.last * SHIFT) / ticks;
      const ahead = foe(b, WAYS[0]!, b.last * (1 + HALF * HALF));
      const behind = foe(b, WAYS[2]!, b.last - b.step * HAIR);
      const side = foe(b, WAYS[1]!, b.last * HALF);
      expect(covers(b, b.last - b.step * HAIR).length).toBeGreaterThan(0);
      const log = ride(b, whole(b), (n) => {
        if (n > 0 && n < ticks) b.fx.state.rider.pos.x += stride;
      });
      expect(apart(log.at(-1)!.at, log[0]!.at)).toBeCloseTo(stride * (ticks - 1), DIGITS);
      for (const t of log) for (const s of [...t.rings, ...t.tells]) expect(apart(s, t.at), `tick ${t.n}`).toBeCloseTo(0, DIGITS);
      for (const t of log) for (const s of t.said) expect(apart(s.pos, t.at), `tick ${t.n}, ${s.beat}`).toBeCloseTo(0, DIGITS);
      // A beat of a ring after the first is said while he rides: off the place the attack started on.
      for (const t of log) if (t.said.some((s) => s.beat === 'second')) expect(apart(t.at, log[0]!.at)).toBeGreaterThan(0);
      for (const e of [ahead, behind, side]) {
        // By each ring shown, the first tick it covers the body from the knight's place of that tick.
        const due = new Map<number, number>();
        for (const t of log) {
          for (const s of t.rings) {
            const d = apart(e.pos, t.at);
            if (!due.has(s.id) && s.inner <= d && d <= s.outer) due.set(s.id, t.n);
          }
        }
        expect(ticksOn(b, e)).toEqual([...due.values()].sort((p, q) => p - q));
      }
      expect(ticksOn(b, ahead).length).toBeGreaterThan(0);
      expect(ticksOn(b, side).length).toBeGreaterThan(0);
      expect(ticksOn(b, behind)).toEqual([]);
      for (const e of [ahead, side]) {
        const pushes = log.filter((t) => t.pushed.some((p) => p.id === e.id));
        expect(pushes.map((t) => t.n)).toEqual(ticksOn(b, e));
        for (const t of pushes) {
          const asked = t.pushed.find((p) => p.id === e.id)!;
          const d = apart(e.pos, t.at);
          expect(asked.x).toBeCloseTo(((e.pos.x - t.at.x) / d) * b.push, DIGITS);
          expect(asked.y).toBeCloseTo(((e.pos.y - t.at.y) / d) * b.push, DIGITS);
        }
      }
    });
  });

  describe(`pyre_nova.ts, ${r.label}: the push (BALANCE-weapons.md l.439, l.450; BALANCE-build.md l.100 to l.106, l.112)`, () => {
    for (const build of [NONE, AREA, DAMAGE]) {
      it(`l.439, ${build.name}: of a body on each of ${WAYS.length} ways every ring's hit asks one push on the hit's tick, \`w_pyre_push_L\` long, along the way from the knight to the body`, () => {
        const b = bed(r, build);
        const at = clearAt(b, b.last * HALF);
        const bodies = WAYS.map((way) => ({ way, e: foe(b, way, at) }));
        const log = ride(b, whole(b));
        for (const body of bodies) {
          const pushes = log.filter((t) => t.pushed.some((p) => p.id === body.e.id));
          expect(pushes.map((t) => t.n)).toEqual(dueAt(b, at));
          expect(pushes.length).toBe(b.count);
          for (const t of pushes) {
            const asked = t.pushed.find((p) => p.id === body.e.id)!;
            expect(asked.x).toBeCloseTo(body.way.x * b.push, DIGITS);
            expect(asked.y).toBeCloseTo(body.way.y * b.push, DIGITS);
          }
        }
      });
    }

    it('l.450, Big targets, and BALANCE-build.md l.103 to l.106: a giant, a boss and a lord each take every ring\'s hit in full and 0 pushes; an elite takes the hit and a push of `elite_push_root_share` of the row\'s', () => {
      const b = bed(r);
      const at = clearAt(b, b.last * HALF);
      const giant = foe(b, WAYS[0]!, at, 'giant');
      const boss = foe(b, WAYS[1]!, at, 'boss');
      // A lord: form boss with the class Lord (src/sim/contract/types.ts l.678).
      const lord = foe(b, WAYS[2]!, at, 'boss');
      lord.hpClass = 'Lord';
      const elite = foe(b, WAYS[3]!, at, 'elite');
      const log = ride(b, whole(b));
      for (const e of [giant, boss, lord, elite]) expect(hitsOn(b, e).map((h) => h.amount.toFixed(DIGITS))).toEqual(dueAt(b, at).map(() => b.damage.toFixed(DIGITS)));
      for (const e of [giant, boss, lord]) {
        expect(log.filter((t) => t.pushed.some((p) => p.id === e.id)).length).toBe(0);
        expect(e.status['push']).toBeUndefined();
      }
      const pushes = log.flatMap((t) => t.pushed.filter((p) => p.id === elite.id));
      expect(pushes.length).toBe(b.count);
      for (const p of pushes) expect(Math.hypot(p.x, p.y)).toBeCloseTo(b.push * settingNumber('elite_push_root_share'), DIGITS);
    });
  });

  describe(`pyre_nova.ts, ${r.label}: the hit (BALANCE-weapons.md l.430 to l.435, l.450)`, () => {
    it('l.450, Damage, and the facts of contract 2 (as built: src/sim/contract/modules.ts, EnemyHit): with the most Damage a build holds every hit is the row\'s damage by the build\'s gain, an area hit, from the knight\'s place, with no pierce said', () => {
      const b = bed(r, DAMAGE);
      const at = clearAt(b, b.last * HALF);
      const bodies = WAYS.map((way) => foe(b, way, at));
      const log = ride(b, whole(b));
      expect(b.damage).toBeGreaterThan(rowSetting('w_pyre_damage', r));
      for (const e of bodies) {
        const hits = hitsOn(b, e);
        expect(hits.length).toBe(b.count);
        for (const h of hits) {
          expect(h.amount).toBeCloseTo(b.damage, DIGITS);
          expect(h.kind).toBe('area');
          expect(apart(h.from!, log[0]!.at)).toBeCloseTo(0, DIGITS);
          expect(h.pierces).toBeUndefined();
          expect(h.crit).toBe(false);
        }
      }
    });

    it('l.450, Critical hits: with the build\'s crit chance at the whole every hit of every ring on every body is a crit, the same hit of a ride with none by `crit_damage_mult`', () => {
      const hitsAt = (critChancePct: number) => {
        const b = bed(r);
        b.fx.state.build.derived.critChancePct = critChancePct;
        for (const way of WAYS) foe(b, way, clearAt(b, b.last * HALF));
        ride(b, whole(b));
        return b.fx.hits.filter((h) => h.kind !== 'status');
      };
      const plain = hitsAt(0);
      const crit = hitsAt(PERCENT);
      expect(plain.length).toBe(WAYS.length * bed(r).count);
      expect(crit.length).toBe(plain.length);
      expect(settingNumber('crit_damage_mult')).toBeGreaterThan(1);
      crit.forEach((h, i) => {
        const twin = plain[i]!;
        expect([h.enemyId, h.tick, h.kind, h.crit, twin.crit]).toEqual([twin.enemyId, twin.tick, twin.kind, true, false]);
        expect(h.amount).toBeCloseTo(twin.amount * settingNumber('crit_damage_mult'), DIGITS);
      });
    });

    it(`l.450, Critical hits per foe: with the build's crit chance at half the whole, among the hits of ${WATCH} attacks on ${WAYS.length} bodies at one distance there is a tick on which one body's hit is a crit and another's is not; each crit is the plain hit by \`crit_damage_mult\``, () => {
      const b = bed(r);
      b.fx.state.build.derived.critChancePct = PERCENT * HALF;
      const bodies = WAYS.map((way) => foe(b, way, clearAt(b, b.last * HALF)));
      ride(b, (WATCH - 1) * b.gap + whole(b));
      const hits = bodies.flatMap((e) => hitsOn(b, e));
      expect(hits.length).toBe(WATCH * b.count * WAYS.length);
      const ticks = [...new Set(hits.map((h) => h.tick))];
      expect(ticks.length).toBe(WATCH * b.count);
      const mixed = ticks.filter((t) => new Set(hits.filter((h) => h.tick === t).map((h) => h.crit)).size > 1);
      expect(mixed.length).toBeGreaterThan(0);
      for (const h of hits) expect(h.amount).toBeCloseTo(b.damage * (h.crit ? settingNumber('crit_damage_mult') : 1), DIGITS);
    });

    for (const build of [QUIVER, FLETCHING, RELIQUARY]) {
      it(`l.450, the four stats named as doing nothing, ${build.name}: the rings, the circles, the beats, the pushes and the hits of ${WATCH} attacks are those of a build without it, tick for tick`, () => {
        const seen = (with_: Build) => {
          const b = bed(r, with_);
          SHARES.forEach((share, i) => foe(b, WAYS[i % WAYS.length]!, clearAt(b, b.last * share)));
          const log = ride(b, WATCH * b.gap);
          return {
            log: log.map((t) => ({ ...t, rings: t.rings.map((s) => ({ ...s, id: 0 })), tells: t.tells.map((s) => ({ ...s, id: 0 })) })),
            hits: b.fx.hits.map((h) => [h.tick, h.enemyId, h.kind, h.amount]),
          };
        };
        const none = seen(NONE);
        expect(none.hits.length).toBeGreaterThan(0);
        expect(seen(build)).toEqual(none);
      });
    }
  });

  describe(`pyre_nova.ts, ${r.label}: the rings of one attack and Burn (BALANCE-weapons.md l.130, l.426, l.430 to l.435, l.448; BALANCE-build.md l.81, l.86; SOUND.md l.292)`, () => {
    for (const build of [NONE, SPEED]) {
      it(`l.130, the notes' column, and SOUND.md l.292, ${build.name}: the beat second is said once for each ring after the first, on the tick that ring's clock starts, at the knight's place; a row of one ring says it 0 times`, () => {
        const b = bed(r, build);
        const log = ride(b, WATCH * b.gap);
        const seconds = log.filter((t) => t.said.some((s) => s.beat === 'second'));
        expect(seconds.map((t) => t.n)).toEqual(ringsOf(b, WATCH).filter((x) => x.ring > 0).map((x) => clockOf(b, x.attack, x.ring)));
        expect(seconds.length).toBe(WATCH * (b.count - 1));
        for (const t of seconds) {
          expect(t.said.filter((s) => s.beat === 'second').length).toBe(1);
          expect(apart(t.said.find((s) => s.beat === 'second')!.pos, t.at)).toBeCloseTo(0, DIGITS);
        }
      });
    }

    it('l.426 and l.448, Burn, and BALANCE-build.md l.86: a ring after the first lays one stack for `status_burn_s` from its hit\'s tick; the first ring lays none and renews none; a row of one ring lays none', () => {
      const b = bed(r);
      const at = clearAt(b, b.last * HALF);
      const body = foe(b, WAYS[0]!, at);
      const burnS = b.fx.ctx.ticks(settingNumber('status_burn_s'));
      const firsts = dueAt(b, at, WATCH).filter((_, i) => i % b.count === 0);
      const laters = dueAt(b, at, WATCH).filter((_, i) => i % b.count > 0);
      const untils: number[] = [];
      for (let n = 0; n < WATCH * b.gap; n++) {
        ride(b, 1);
        const burn = burnOf(body);
        if (n < (laters[0] ?? WATCH * b.gap)) expect(burn, `tick ${n}`).toBeUndefined();
        if (!burn) continue;
        expect(burn.shots.length, `tick ${n}`).toBe(1);
        if (untils.at(-1) !== burn.shots[0]!.until) untils.push(burn.shots[0]!.until);
      }
      expect(ticksOn(b, body).length).toBe(WATCH * b.count);
      expect(firsts.length).toBe(WATCH);
      expect(untils).toEqual(laters.map((tick) => tick + burnS));
    });

    if (r.form === 'evolved') {
      it('BALANCE-build.md l.81: with the most Damage a build holds the stack\'s basis is the build\'s hit, not the row\'s number', () => {
        const b = bed(r, DAMAGE);
        const body = foe(b, WAYS[0]!, clearAt(b, b.last * HALF));
        ride(b, whole(b));
        expect(b.count).toBeGreaterThan(1);
        expect(b.damage).toBeGreaterThan(rowSetting('w_pyre_damage', r));
        expect(burnOf(body)!.shots.length).toBe(1);
        expect(burnOf(body)!.shots[0]!.basis).toBeCloseTo(b.damage, DIGITS);
      });

      it('l.452, the evolved play change: a body at half the last radius, moved by each push asked of it as its owner would move it, is hit by each ring where it stands by then, and ends one push for each ring farther from the knight', () => {
        const b = bed(r);
        const at = clearAt(b, b.last * HALF, ringsOf(b, 1).map((x) => x.ring * b.push));
        expect(b.count).toBeGreaterThan(1);
        expect(at + (b.count - 1) * b.push).toBeLessThan(b.last - b.step);
        const body = foe(b, WAYS[0]!, at);
        const places: number[] = [];
        for (let n = 0; n < whole(b); n++) {
          const [t] = ride(b, 1);
          for (const p of t!.pushed) {
            places.push(apart(body.pos, t!.at));
            body.pos.x += p.x;
            body.pos.y += p.y;
            delete body.status['push'];
          }
        }
        const rings = ringsOf(b, 1);
        expect(places.length).toBe(b.count);
        rings.forEach((x, i) => expect(places[i]).toBeCloseTo(at + x.ring * b.push, DIGITS));
        expect(ticksOn(b, body)).toEqual(rings.map((x) => liveOf(b, x.attack, x.ring) + covers(b, at + x.ring * b.push)[0]!));
        expect(apart(body.pos, b.fx.state.rider.pos)).toBeCloseTo(at + b.count * b.push, DIGITS);
      });
    }
  });

  describe(`pyre_nova.ts, ${r.label}: props (as built: pyre_nova.ts l.67; frame.ts, strikeProps)`, () => {
    it('a breakable prop is given to the field on every tick the band of a ring covers it and on no other; a prop a hair of a step past the last radius 0 times', () => {
      const given: { id: number; tick: number }[] = [];
      const field: FieldModule = {
        ...stubField,
        hitProp(state, _ctx, id) {
          given.push({ id, tick: state.clock.tick });
          return true;
        },
      };
      const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field } }), r);
      const prop = (way: Vec, at: number): number => {
        const id = b.fx.state.nextId.prop++;
        const from = b.fx.state.rider.pos;
        b.fx.state.field.props.push({ id, pos: { x: from.x + way.x * at, y: from.y + way.y * at }, kind: 'standard', hp: 1, radius: 0 });
        return id;
      };
      const at = clearAt(b, b.last * HALF);
      const on = prop(WAYS[0]!, at);
      const past = prop(WAYS[1]!, b.last + b.step * HAIR);
      ride(b, whole(b));
      const due = ringsOf(b, 1).flatMap((x) => covers(b, at).map((into) => liveOf(b, x.attack, x.ring) + into)).sort((p, q) => p - q);
      expect(covers(b, at).length).toBeGreaterThan(1);
      expect(given.filter((g) => g.id === on).map((g) => g.tick).sort((p, q) => p - q)).toEqual(due);
      expect(given.filter((g) => g.id === past).length).toBe(0);
    });
  });
}
