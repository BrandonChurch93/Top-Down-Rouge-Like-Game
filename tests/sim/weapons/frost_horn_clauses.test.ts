// THE CLAUSES OF THE PLAN'S LINES OF WEAPON 8 (src/sim/weapons/frost_horn.ts), EACH HELD HERE BY A TEST OF ITS
// OWN. Tests alone: no line of src is changed. Found by changing frost_horn.ts a line at a time and running the
// tests that name the weapon or ride every weapon: where a changed line stayed green, its clause had no test
// seen, and has one here. The other clauses of the same lines stand beside them, so the lines are whole in one
// file. The plan by file and line (the words stand in the plan):
//   game-plan/BALANCE-weapons.md l.131 (the timing table, the row `horn`: `w_horn_windup_s`, `w_horn_hit_s`,
//     `w_horn_anim_s`, the column of the notes, the last column).
//   l.475 to l.480 (the rows: `w_horn_damage`, `w_horn_cooldown_s`, `w_horn_length_L`, `w_horn_angle_deg`,
//     `w_horn_chill_stacks`, `w_horn_freeze`); l.482; l.483; l.484; l.494; l.496.
//   l.74 (an attack on every cooldown with no body near); l.79 `weapon_anim_scale_rule`.
//   game-plan/BALANCE-build.md l.35 (the period), l.36 (Area; the hold of a radial attack round the knight),
//     l.87 (`status_chill_s`, `status_chill_stacks_to_freeze`, `status_freeze_s`), l.98 to l.106 (the column
//     Chill / Freeze).
//   game-plan/SOUND.md l.293 (W019), l.294 (W020).
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of frost_horn.ts, none of them
// the plan's own words): the tell (frost_horn.ts, the one `show` of the phase tell); the first attack starts on
// the first tick (frame.ts, cycle); the facts of contract 2 on a hit; a body's own size (frame.ts, inSector); a
// prop in the cone is given to the field on every tick of the hit span (frost_horn.ts, strikeProps).
//
// RULED, and no longer as built: the cone lies on the knight's place of each tick and on the way he had on the
// first tick of the attack's tell (kit/addenda/051-at-a-let-go-his-picture-goes-back-whole-and-a-tell-is-the-
// firing.md l.29, rule 5, and l.31, rule 7; the lead's el69 of Dec 12, 2026, 11:05 PM MT, (2), the keeper's row
// O3387). Before el69 the one clause of the last column of l.131 held the cone on his facing of each tick, by
// the lead's ruling of Dec 7 that el69 (3) withdraws for this weapon; it is turned here with the cure.
//
// The hard bodies of l.483 (LR67) and the time after a thaw are held by tests/sim/weapons/frost_horn.test.ts
// and are not said again here.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). One
// test lays the window at 1.00x by hand (state.view.base, read by shapes.ts, radial) and says so: it is about
// the hold of BALANCE-build.md l.36. One block lays a rate by hand past every build (the period at
// `cooldown_min_s`) and says so: it is about l.79, which no build of the data reaches on this weapon. Every
// loop is a count of ticks, rows or attacks. No number of the game is typed: every time, length, angle and
// count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingFlag, settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Vec } from '../../../src/sim/contract/index';
import { DEG, PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, ridden, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'frost_horn';
const rows = checkRows(ID);
const toFreeze = settingNumber('status_chill_stacks_to_freeze');

/** The test's own nudge either side of a limit, a share of a length or an angle. No number of the game. */
const HAIR = 1 / 16;
/** The attacks a ride is watched for. The test's own count. */
const WATCH = 3;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** The ticks a ride is watched past an attack's reckoned end. The test's own. */
const SPARE = 2;
/** Where still bodies stand, shares of the cone's length. The test's own. */
const SHARES = [1 / 4, 1 / 2, 3 / 4];
const HALF = 1 / 2;
/** A place out of every cone's reach, in lengths. The test's own. */
const FAR = 4;
/** How far the knight rides while one cone is told and live, a share of the length. The test's own. */
const SHIFT = 1 / 2;
/** The bodies of a front across the cone. The test's own count. */
const FRONT = 5;
/** The four ways the knight is turned: units, no number of the game. */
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
  /** The ticks of the wind-up and of the hit span (l.131, l.79). */
  wind: number;
  span: number;
  /** The cone's length under the build (l.475 to l.480; BALANCE-build.md l.36) and half its angle, in radians. */
  last: number;
  half: number;
  /** The angle of the knight's way forward when the bed was laid. */
  face: number;
  /** The hit of the build, the row's Chill stacks, and whether the row Freezes outright. */
  damage: number;
  stacks: number;
  outright: boolean;
  /** The bodies the test laid. */
  bodies: Enemy[];
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_horn_cooldown_s', r) / d.attackRateMult);
  const anim = settingNumber('w_horn_anim_s');
  const scale = period < anim ? period / anim : 1;
  const length = rowSetting('w_horn_length_L', r);
  const window = fx.state.view.base;
  // BALANCE-build.md l.36: the Area's length, held to the larger of the row's length and the window's share.
  const hold = Math.max(length, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  const windS = settingNumber('w_horn_windup_s') * scale;
  const wind = fx.ctx.ticks(windS);
  const way = forward(fx);
  return {
    fx,
    gap: fx.ctx.ticks(period),
    wind,
    span: fx.ctx.ticks(windS + settingNumber('w_horn_hit_s') * scale) - wind,
    last: Math.min(length * d.areaMult, hold),
    half: (rowSetting('w_horn_angle_deg', r) * DEG) / 2,
    face: Math.atan2(way.y, way.x),
    damage: rowSetting('w_horn_damage', r) * d.damageMult,
    stacks: rowSetting('w_horn_chill_stacks', r),
    outright: r.form === 'evolved' && settingFlag('w_horn_freeze_evolved'),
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

/** The tick attack `attack` starts (0 the first), and the first tick of its hit span. */
const clockOf = (b: Bed, attack: number): number => attack * b.gap;
const liveOf = (b: Bed, attack: number): number => clockOf(b, attack) + b.wind;
/** The first ticks of the hit spans of the first `attacks` attacks. */
const livesOf = (b: Bed, attacks: number): number[] => Array.from({ length: attacks }, (_, attack) => liveOf(b, attack));
/** The ticks of one attack from its start to past its hit span's end. */
const whole = (b: Bed): number => b.wind + b.span + SPARE;

/** A still body `at` L from the knight, `turn` radians to the left of his way forward as the bed was laid. */
function foe(b: Bed, turn: number, at: number, form: Enemy['form'] = 'regular'): Enemy {
  const e = still(b.fx, Math.cos(b.face + turn) * at, Math.sin(b.face + turn) * at, form);
  b.bodies.push(e);
  return e;
}

interface Cone { id: number; x: number; y: number; inner: number; r: number; dir: number; half: number; from: number; until: number; phase: string }
interface Said { beat: string; pos: Vec }
interface Tick { n: number; at: Vec; cones: Cone[]; tells: Cone[]; said: Said[] }

/**
 * Rides `ticks` ticks, `each(n)` before tick n's fire: of every tick the knight's place, the cones the weapon
 * shows (those of the phase tell apart) and the beats it said.
 */
function ride(b: Bed, ticks: number, each?: (n: number) => void): Tick[] {
  const out: Tick[] = [];
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    each?.(n);
    const at = { x: b.fx.state.rider.pos.x, y: b.fx.state.rider.pos.y };
    run(b.fx, 1);
    const tick: Tick = { n, at, cones: [], tells: [], said: [] };
    for (const s of b.fx.state.shapes) {
      if (s.weapon !== ID || s.shape.kind !== 'sector') continue;
      const cone: Cone = { id: s.id, x: s.shape.x, y: s.shape.y, inner: s.shape.rInner, r: s.shape.rOuter, dir: s.shape.dir, half: s.shape.halfAngle, from: s.from, until: s.until, phase: s.phase };
      (s.phase === 'tell' ? tick.tells : tick.cones).push(cone);
    }
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) tick.said.push({ beat: e.beat, pos: e.pos });
    out.push(tick);
  }
  return out;
}

const apart = (p: Vec, q: Vec): number => Math.hypot(p.x - q.x, p.y - q.y);
/** The hits a body took of the weapon, and their ticks. */
const hitsOn = (b: Bed, e: Enemy) => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status');
const ticksOn = (b: Bed, e: Enemy): number[] => hitsOn(b, e).map((h) => h.tick);
/** The last ticks of a body's Chill stacks, and whether it stands frozen on a tick. */
const chillOf = (e: Enemy): number[] => (e.status['chill'] as number[] | undefined) ?? [];
const life = (s: { from: number; until: number }): string => `${s.from} to ${s.until}`;
/** That a cone shown lies along a way of length 1. */
function along(s: Cone, way: Vec, note: string): void {
  expect(Math.cos(s.dir), note).toBeCloseTo(way.x, DIGITS);
  expect(Math.sin(s.dir), note).toBeCloseTo(way.y, DIGITS);
}

describe('frost_horn.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  for (const r of rows) {
    for (const build of [NONE, SPEED, AREA]) {
      it(`${r.label}, ${build.name}: one attack ends before the next starts; the wind-up and the hit span are each more than 2 ticks; the cone is narrower than a half turn; the period is not under \`w_horn_anim_s\`, so l.79 \`weapon_anim_scale_rule\` scales no time of this row`, () => {
        const b = bed(r, build);
        const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_horn_cooldown_s', r) / b.fx.state.build.derived.attackRateMult);
        expect(period).toBeGreaterThanOrEqual(settingNumber('w_horn_anim_s'));
        expect(b.gap).toBeGreaterThan(whole(b));
        expect(b.wind).toBeGreaterThan(SPARE);
        expect(b.span).toBeGreaterThan(SPARE);
        expect(b.half).toBeGreaterThan(0);
        expect(b.half * (1 + HAIR)).toBeLessThan(Math.PI / (1 + 1));
        expect(b.last).toBeGreaterThan(0);
        expect(b.damage).toBeGreaterThan(0);
      });
    }
  }

  it('the rows of l.475 to l.480 in the data: a row that Freezes outright lays 0 stacks, every other row at least 1 and fewer than `status_chill_stacks_to_freeze`', () => {
    for (const r of rows) {
      const b = bed(r);
      if (b.outright) expect(b.stacks).toBe(0);
      else {
        expect(b.stacks).toBeGreaterThan(0);
        expect(b.stacks).toBeLessThan(toFreeze);
      }
    }
    expect(rows.filter((r) => bed(r).outright).map((r) => r.form)).toEqual(['evolved']);
  });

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

describe('frost_horn.ts: BALANCE-weapons.md l.79 `weapon_anim_scale_rule`, with a rate laid on the bed by hand past every build, so that the period is `cooldown_min_s` (BALANCE-build.md l.35) and under `w_horn_anim_s`', () => {
  /** The bed of a row with the rate laid: the row's cooldown over `cooldown_min_s`. No build of the game holds it. */
  const fast = (r: CheckRow): Bed => {
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.attackRateMult = rowSetting('w_horn_cooldown_s', r) / settingNumber('cooldown_min_s');
    return laid(fx, r);
  };
  for (const r of rows) {
    it(`${r.label}: the premise: the period is under \`w_horn_anim_s\`; the wind-up and the hit span are each fewer ticks than the row's unscaled ones and each more than 1; the attack ends at least a tick before the next starts`, () => {
      const b = fast(r);
      const slow = bed(r);
      expect(settingNumber('cooldown_min_s')).toBeLessThan(settingNumber('w_horn_anim_s'));
      expect(b.gap).toBe(b.fx.ctx.ticks(settingNumber('cooldown_min_s')));
      expect(b.wind).toBeLessThan(slow.wind);
      expect(b.span).toBeLessThan(slow.span);
      expect(b.wind).toBeGreaterThan(1);
      expect(b.span).toBeGreaterThan(1);
      expect(b.gap).toBeGreaterThan(b.wind + b.span);
    });

    it(`${r.label}: over ${WATCH} periods the beat fire is said on each period's first tick; the tell stands for the scaled wind-up's ticks and the live cone for the scaled hit span's ticks, each said with that life, ${WATCH} ids of each; a body in the cone is hit once an attack on the first tick of its scaled hit span`, () => {
      const b = fast(r);
      const e = foe(b, 0, b.last * HALF);
      const log = ride(b, WATCH * b.gap);
      expect(log.filter((t) => t.said.length > 0).map((t) => t.n)).toEqual(Array.from({ length: WATCH }, (_, n) => clockOf(b, n)));
      for (const t of log) {
        const told = Array.from({ length: WATCH }, (_, attack) => clockOf(b, attack)).filter((from) => from <= t.n && t.n < from + b.wind);
        const due = livesOf(b, WATCH).filter((from) => from <= t.n && t.n < from + b.span);
        expect(t.tells.map(life), `tick ${t.n}, the tell`).toEqual(told.map((from) => life({ from, until: from + b.wind - 1 })));
        expect(t.cones.map(life), `tick ${t.n}, the live cone`).toEqual(due.map((from) => life({ from, until: from + b.span - 1 })));
      }
      expect(new Set(log.flatMap((t) => t.tells.map((s) => s.id))).size).toBe(WATCH);
      expect(new Set(log.flatMap((t) => t.cones.map((s) => s.id))).size).toBe(WATCH);
      expect(ticksOn(b, e)).toEqual(livesOf(b, WATCH));
    });
  }
});

for (const r of rows) {
  describe(`frost_horn.ts, ${r.label}: the times and the shape (BALANCE-weapons.md l.131, l.484, l.494, l.74; BALANCE-build.md l.35, l.36; SOUND.md l.293, l.294)`, () => {
    for (const build of [NONE, SPEED]) {
      it(`l.131 \`w_horn_windup_s\`, \`w_horn_hit_s\`; l.494 and l.74, an attack on every period with 0 bodies on the field; ${build.name}: on every tick of ${WATCH} periods the live cone shown is the one due, from its wind-up's end for its hit span's ticks`, () => {
        const b = bed(r, build);
        const log = ride(b, WATCH * b.gap);
        for (const t of log) {
          const due = livesOf(b, WATCH).filter((from) => from <= t.n && t.n < from + b.span);
          expect(t.cones.map(life), `tick ${t.n}`).toEqual(due.map((from) => life({ from, until: from + b.span - 1 })));
          for (const s of t.cones) expect(s.phase).toBe('live');
        }
        expect(new Set(log.flatMap((t) => t.cones.map((s) => s.id))).size).toBe(WATCH);
      });

      it(`l.494, l.74 and SOUND.md ${r.form === 'evolved' ? 'l.294' : 'l.293'}, ${build.name}: the beat fire is said ${WATCH} times in ${WATCH} periods, on each period's first tick, at the knight's place`, () => {
        const b = bed(r, build);
        const log = ride(b, WATCH * b.gap);
        const fires = log.filter((t) => t.said.length > 0);
        expect(fires.map((t) => t.n)).toEqual(Array.from({ length: WATCH }, (_, n) => clockOf(b, n)));
        for (const t of fires) {
          expect(t.said.map((s) => s.beat)).toEqual(['fire']);
          expect(apart(t.said[0]!.pos, t.at)).toBeCloseTo(0, DIGITS);
        }
      });

      it(`the tell (as built: frost_horn.ts l.47 to l.56), ${build.name}: on every tick of the wind-up one cone of the phase tell is shown, of the length, the angle, the place and the facing of the cone to come, from the attack's start to the tick before the hit span; 0 on every other tick; its id is not the live cone's`, () => {
        const b = bed(r, build);
        const log = ride(b, WATCH * b.gap);
        const starts = Array.from({ length: WATCH }, (_, attack) => clockOf(b, attack));
        for (const t of log) {
          const due = starts.filter((from) => from <= t.n && t.n < from + b.wind);
          expect(t.tells.map(life), `tick ${t.n}`).toEqual(due.map((from) => life({ from, until: from + b.wind - 1 })));
          for (const s of t.tells) {
            expect(s.r).toBeCloseTo(b.last, DIGITS);
            expect(s.inner).toBe(0);
            expect(s.half).toBeCloseTo(b.half, DIGITS);
            expect(apart(s, t.at)).toBeCloseTo(0, DIGITS);
            along(s, forward(b.fx), `tick ${t.n}`);
          }
        }
        const tells = new Set(log.flatMap((t) => t.tells.map((s) => s.id)));
        const lives = new Set(log.flatMap((t) => t.cones.map((s) => s.id)));
        expect(tells.size).toBe(WATCH);
        expect([...tells].filter((id) => lives.has(id))).toEqual([]);
      });
    }

    for (const build of [NONE, AREA]) {
      it(`l.131, the notes' column, l.475 to l.480 and l.494 (Area: the length, not the angle), ${build.name}: every live cone shown starts at the knight's place, is the build's length long, lies along his way forward, and is half the row's \`w_horn_angle_deg\` wide each side`, () => {
        const b = bed(r, build);
        const log = ride(b, whole(b));
        let seen = 0;
        for (const t of log) {
          for (const s of t.cones) {
            seen++;
            expect(s.inner, `tick ${t.n}`).toBe(0);
            expect(s.r, `tick ${t.n}`).toBeCloseTo(b.last, DIGITS);
            expect(s.half, `tick ${t.n}`).toBeCloseTo((rowSetting('w_horn_angle_deg', r) * DEG) / 2, DIGITS);
            expect(apart(s, t.at), `tick ${t.n}`).toBeCloseTo(0, DIGITS);
            along(s, forward(b.fx), `tick ${t.n}`);
          }
        }
        expect(seen).toBe(b.span);
        const length = rowSetting('w_horn_length_L', r);
        if (build === AREA) expect(b.last).toBeGreaterThan(length * (1 + HAIR));
        else expect(b.last).toBeCloseTo(length, DIGITS);
      });
    }

    it(`l.484, the most Attack speed a build holds: the most cones shown on one tick of ${WATCH} periods, the tell's with the live one's, is 1`, () => {
      const b = bed(r, SPEED);
      const log = ride(b, WATCH * b.gap);
      expect(Math.max(...log.map((t) => t.cones.length + t.tells.length))).toBe(1);
    });

    it('BALANCE-build.md l.36, the hold of a radial attack round the knight, with the most Area a build holds and the window at 1.00x laid narrow by hand: the cone is as long as the hold, under the Area\'s length; a body a hair inside it is hit, a hair past it 0 times', () => {
      const fx = built(r, AREA);
      const length = rowSetting('w_horn_length_L', r);
      const held = length * (1 + HAIR);
      expect(held).toBeLessThan(length * fx.state.build.derived.areaMult);
      // THE WINDOW AT 1.00x LAID BY HAND (shapes.ts, radial, reads state.view.base): its short side gives the hold.
      const side = held / settingNumber('area_local_short_side_share');
      fx.state.view.base = { ...fx.state.view.base, w: side * (1 + HAIR), h: side };
      const b = laid(fx, r);
      expect(b.last).toBeCloseTo(held, DIGITS);
      const inside = foe(b, 0, held * (1 - HAIR * HAIR));
      const past = foe(b, 0, held * (1 + HAIR * HAIR));
      const log = ride(b, whole(b));
      for (const t of log) for (const s of t.cones) expect(s.r).toBeCloseTo(held, DIGITS);
      expect(ticksOn(b, inside)).toEqual([liveOf(b, 0)]);
      expect(ticksOn(b, past)).toEqual([]);
    });
  });

  describe(`frost_horn.ts, ${r.label}: who is hit (BALANCE-weapons.md l.131, l.475 to l.480, l.494)`, () => {
    for (const build of [NONE, SPEED, AREA]) {
      it(`l.131, the notes' column, once per gust, ${build.name}: a still body at each of ${SHARES.length} shares of the length on the way forward, and one at half the half angle on each side, takes one hit of each of ${WATCH} attacks and 0 more, each on the first tick of the hit span, each of the build's damage`, () => {
        const b = bed(r, build);
        const bodies = [
          ...SHARES.map((share) => foe(b, 0, b.last * share)),
          foe(b, b.half * HALF, b.last * HALF),
          foe(b, -b.half * HALF, b.last * HALF),
        ];
        ride(b, WATCH * b.gap);
        for (const e of bodies) {
          expect(ticksOn(b, e)).toEqual(livesOf(b, WATCH));
          for (const h of hitsOn(b, e)) expect(h.amount).toBeCloseTo(b.damage, DIGITS);
        }
        expect(b.fx.hits.filter((h) => h.kind !== 'status').length).toBe(bodies.length * WATCH);
      });
    }

    for (const build of [NONE, AREA]) {
      it(`l.131, the notes' column, and l.475 to l.480, the edges, ${build.name}: a body a hair inside the length is hit and a hair past it 0 times; a body a hair inside each side's edge is hit and a hair outside it 0 times; a body behind the knight and one at each quarter turn 0 times`, () => {
        const b = bed(r, build);
        const inside = [foe(b, 0, b.last * (1 - HAIR * HAIR)), foe(b, b.half * (1 - HAIR), b.last * HALF), foe(b, -b.half * (1 - HAIR), b.last * HALF)];
        const outside = [
          foe(b, 0, b.last * (1 + HAIR * HAIR)), foe(b, b.half * (1 + HAIR), b.last * HALF), foe(b, -b.half * (1 + HAIR), b.last * HALF),
          foe(b, Math.PI, b.last * HALF), foe(b, Math.PI * HALF, b.last * HALF), foe(b, -Math.PI * HALF, b.last * HALF),
        ];
        ride(b, whole(b));
        for (const e of inside) expect(ticksOn(b, e)).toEqual([liveOf(b, 0)]);
        for (const e of outside) expect(ticksOn(b, e)).toEqual([]);
      });
    }

    it('l.131, the notes\' column, the hit span: a body that comes to stand in the cone on a middle tick of the hit span, or on its last tick, is hit on that tick and once more by the next attack; one that comes the tick after the last waits for the next attack\'s first live tick; one that stands in the cone through the wind-up and is gone by the first live tick takes 0 hits', () => {
      const b = bed(r);
      const from = { ...b.fx.state.rider.pos };
      const way = forward(b.fx);
      const inCone: Vec = { x: from.x + way.x * b.last * HALF, y: from.y + way.y * b.last * HALF };
      const away: Vec = { x: from.x - way.x * b.last * FAR, y: from.y - way.y * b.last * FAR };
      const middle = liveOf(b, 0) + Math.floor(b.span * HALF);
      const lastTick = liveOf(b, 0) + b.span - 1;
      expect(middle).toBeGreaterThan(liveOf(b, 0));
      expect(middle).toBeLessThan(lastTick);
      const mid = foe(b, Math.PI, b.last * FAR);
      const late = foe(b, Math.PI, b.last * FAR);
      const after = foe(b, Math.PI, b.last * FAR);
      const gone = foe(b, 0, b.last * HALF);
      ride(b, b.gap + whole(b), (n) => {
        if (n === middle) mid.pos = { ...inCone };
        if (n === lastTick) late.pos = { ...inCone };
        if (n === lastTick + 1) after.pos = { ...inCone };
        if (n === liveOf(b, 0)) gone.pos = { ...away };
      });
      expect(ticksOn(b, mid)).toEqual([middle, liveOf(b, 1)]);
      expect(ticksOn(b, late)).toEqual([lastTick, liveOf(b, 1)]);
      expect(ticksOn(b, after)).toEqual([liveOf(b, 1)]);
      expect(ticksOn(b, gone)).toEqual([]);
    });

    it('a body\'s own size counts (as built: frame.ts, inSector): a body of a size, its centre less than its size past the length or outside a side\'s edge, is hit; its centre more than its size past either, 0 times', () => {
      const b = bed(r);
      // The test's own size of a body: a share of the length.
      const size = b.last * HAIR;
      const at = b.last * HALF;
      // How far past a side's edge, in radians, a centre `at` L out lies `off` L from that edge.
      const past = (off: number): number => b.half + Math.asin(off / at);
      const touching = [foe(b, 0, b.last + size * (1 - HAIR)), foe(b, past(size * (1 - HAIR)), at), foe(b, -past(size * (1 - HAIR)), at)];
      const clear = [foe(b, 0, b.last + size * (1 + HAIR)), foe(b, past(size * (1 + HAIR)), at), foe(b, -past(size * (1 + HAIR)), at)];
      for (const e of [...touching, ...clear]) e.hurtRadius = size;
      ride(b, whole(b));
      for (const e of touching) expect(ticksOn(b, e)).toEqual([liveOf(b, 0)]);
      for (const e of clear) expect(ticksOn(b, e)).toEqual([]);
    });
  });

  describe(`frost_horn.ts, ${r.label}: the facing and the place (BALANCE-weapons.md l.494, Aim; l.131, the last column)`, () => {
    for (const way of WAYS) {
      it(`l.494, Aim: with the knight's way forward (${way.x}, ${way.y}), the tell and the live cone lie along it; a body ahead of him is hit once, one behind him and one at each quarter turn 0 times`, () => {
        const fx = built(r, NONE);
        ridden(fx, way.x, way.y);
        const b = laid(fx, r);
        const ahead = foe(b, 0, b.last * HALF);
        const others = [foe(b, Math.PI, b.last * HALF), foe(b, Math.PI * HALF, b.last * HALF), foe(b, -Math.PI * HALF, b.last * HALF)];
        const log = ride(b, whole(b));
        expect(apart(ahead.pos, { x: log[0]!.at.x + way.x * b.last * HALF, y: log[0]!.at.y + way.y * b.last * HALF })).toBeCloseTo(0, DIGITS);
        for (const t of log) for (const s of [...t.cones, ...t.tells]) along(s, way, `tick ${t.n}`);
        expect(log.flatMap((t) => t.cones).length).toBe(b.span);
        expect(ticksOn(b, ahead)).toEqual([liveOf(b, 0)]);
        for (const e of others) expect(ticksOn(b, e)).toEqual([]);
      });
    }

    it('l.131, the last column, and addendum 051 rules 5 and 7 (el69, row O3387): the knight rides on through the wind-up and the hit span and turns once in each: on every tick the cone shown starts at his place of that tick and lies along the way he had on the first tick of the tell; a body ahead of that first way from his place of the first live tick is hit on that tick; one ahead of his second way from that place and one ahead of his third way from his place of the tick he turns in the hit span take 0 hits', () => {
      const fx = built(r, NONE);
      ridden(fx, WAYS[0]!.x, WAYS[0]!.y);
      const b = laid(fx, r);
      const ticks = b.wind + b.span;
      const stride = (b.last * SHIFT) / ticks;
      const turnA = Math.floor(b.wind * HALF);
      const turnB = b.wind + Math.floor(b.span * HALF);
      expect(turnA).toBeGreaterThan(0);
      expect(turnB).toBeGreaterThan(liveOf(b, 0));
      const from = { ...fx.state.rider.pos };
      // His place before tick n's fire: a stride along the first way on every tick after the first, to the hit span's end.
      const placeAt = (n: number): Vec => ({ x: from.x + WAYS[0]!.x * stride * Math.min(n, ticks - 1), y: from.y + WAYS[0]!.y * stride * Math.min(n, ticks - 1) });
      const wayAt = (n: number): Vec => (n < turnA ? WAYS[0]! : n < turnB ? WAYS[1]! : WAYS[2]!);
      const body = (p: Vec): Enemy => {
        const e = still(fx, p.x - from.x, p.y - from.y);
        b.bodies.push(e);
        return e;
      };
      const reach = b.last * HALF;
      const first = body({ x: placeAt(ticks).x + WAYS[0]!.x * reach, y: placeAt(ticks).y + WAYS[0]!.y * reach });
      const second = body({ x: placeAt(b.wind).x + WAYS[1]!.x * reach, y: placeAt(b.wind).y + WAYS[1]!.y * reach });
      const third = body({ x: placeAt(turnB).x + WAYS[2]!.x * reach, y: placeAt(turnB).y + WAYS[2]!.y * reach });
      const log = ride(b, whole(b), (n) => {
        if (n > 0 && n < ticks) {
          fx.state.rider.pos.x += WAYS[0]!.x * stride;
          fx.state.rider.pos.y += WAYS[0]!.y * stride;
        }
        ridden(fx, wayAt(n).x, wayAt(n).y);
      });
      let seen = 0;
      for (const t of log) {
        expect(apart(t.at, placeAt(t.n)), `tick ${t.n}`).toBeCloseTo(0, DIGITS);
        for (const s of [...t.cones, ...t.tells]) {
          seen++;
          expect(apart(s, t.at), `tick ${t.n}`).toBeCloseTo(0, DIGITS);
          along(s, WAYS[0]!, `tick ${t.n}`);
        }
      }
      expect(seen).toBe(ticks);
      // The turns are made: the way he is told differs from the kept one on a tick of the tell and on a live tick.
      expect(wayAt(turnA)).not.toEqual(WAYS[0]!);
      expect(wayAt(turnB)).not.toEqual(wayAt(turnA));
      expect(ticksOn(b, first)).toEqual([liveOf(b, 0)]);
      expect(ticksOn(b, second)).toEqual([]);
      expect(ticksOn(b, third)).toEqual([]);
    });
  });

  describe(`frost_horn.ts, ${r.label}: the hit (BALANCE-weapons.md l.475 to l.480, l.494)`, () => {
    it('l.494, Damage, and the facts of contract 2 (as built: src/sim/contract/modules.ts, EnemyHit): with the most Damage a build holds every hit is the row\'s damage by the build\'s gain, a direct hit, from the knight\'s place, with no pierce said and no crit at a chance of 0', () => {
      const b = bed(r, DAMAGE);
      const bodies = SHARES.map((share) => foe(b, 0, b.last * share));
      const log = ride(b, whole(b));
      expect(b.damage).toBeGreaterThan(rowSetting('w_horn_damage', r));
      for (const e of bodies) {
        const hits = hitsOn(b, e);
        expect(hits.length).toBe(1);
        for (const h of hits) {
          expect(h.amount).toBeCloseTo(b.damage, DIGITS);
          expect(h.kind).toBe('direct');
          expect(apart(h.from!, log[0]!.at)).toBeCloseTo(0, DIGITS);
          expect(h.pierces).toBeUndefined();
          expect(h.crit).toBe(false);
        }
      }
    });

    it('l.494, Big targets: an elite, a giant, a boss and a lord each take every gust\'s hit in full', () => {
      const b = bed(r);
      const elite = foe(b, 0, b.last * HALF, 'elite');
      const giant = foe(b, b.half * HALF, b.last * HALF, 'giant');
      const boss = foe(b, -b.half * HALF, b.last * HALF, 'boss');
      // A lord: form boss with the class Lord (src/sim/contract/types.ts l.678).
      const lord = foe(b, 0, b.last * HALF * HALF, 'boss');
      lord.hpClass = 'Lord';
      ride(b, WATCH * b.gap);
      for (const e of [elite, giant, boss, lord]) {
        expect(ticksOn(b, e)).toEqual(livesOf(b, WATCH));
        for (const h of hitsOn(b, e)) expect(h.amount).toBeCloseTo(b.damage, DIGITS);
      }
    });

    it('l.494, Critical hits: with the build\'s crit chance at the whole every hit on every body is a crit, the same hit of a ride with none by `crit_damage_mult`', () => {
      const hitsAt = (critChancePct: number) => {
        const b = bed(r);
        b.fx.state.build.derived.critChancePct = critChancePct;
        for (let i = 0; i < FRONT; i++) foe(b, -b.half * HALF + (i * b.half) / (FRONT - 1), b.last * HALF);
        ride(b, whole(b));
        return b.fx.hits.filter((h) => h.kind !== 'status');
      };
      const plain = hitsAt(0);
      const crit = hitsAt(PERCENT);
      expect(plain.length).toBe(FRONT);
      expect(crit.length).toBe(plain.length);
      expect(settingNumber('crit_damage_mult')).toBeGreaterThan(1);
      crit.forEach((h, i) => {
        const twin = plain[i]!;
        expect([h.enemyId, h.tick, h.kind, h.crit, twin.crit]).toEqual([twin.enemyId, twin.tick, twin.kind, true, false]);
        expect(h.amount).toBeCloseTo(twin.amount * settingNumber('crit_damage_mult'), DIGITS);
      });
    });

    it(`l.494, Critical hits per foe: with the build's crit chance at half the whole, among the hits of ${WATCH} attacks on ${FRONT} bodies there is a tick on which one body's hit is a crit and another's is not; each crit is the plain hit by \`crit_damage_mult\``, () => {
      const b = bed(r);
      b.fx.state.build.derived.critChancePct = PERCENT * HALF;
      const bodies = Array.from({ length: FRONT }, (_, i) => foe(b, -b.half * HALF + (i * b.half) / (FRONT - 1), b.last * HALF));
      ride(b, WATCH * b.gap);
      const hits = bodies.flatMap((e) => hitsOn(b, e));
      expect(hits.length).toBe(WATCH * FRONT);
      const mixed = livesOf(b, WATCH).filter((t) => new Set(hits.filter((h) => h.tick === t).map((h) => h.crit)).size > 1);
      expect(mixed.length).toBeGreaterThan(0);
      for (const h of hits) expect(h.amount).toBeCloseTo(b.damage * (h.crit ? settingNumber('crit_damage_mult') : 1), DIGITS);
    });

    for (const build of [QUIVER, FLETCHING, RELIQUARY]) {
      it(`l.494, the four stats named as doing nothing, ${build.name}: the cones, the beats, the hits, the Chill and the Freeze of ${WATCH} attacks are those of a build without it, tick for tick`, () => {
        const seen = (with_: Build) => {
          const b = bed(r, with_);
          const bodies = SHARES.map((share, i) => foe(b, (i - 1) * b.half * HALF, b.last * share));
          const held: unknown[] = [];
          const log = ride(b, WATCH * b.gap, () => held.push(bodies.map((e) => [chillOf(e), e.stunUntil, e.slowMult])));
          return {
            log: log.map((t) => ({ ...t, cones: t.cones.map((s) => ({ ...s, id: 0 })), tells: t.tells.map((s) => ({ ...s, id: 0 })) })),
            hits: b.fx.hits.map((h) => [h.tick, h.enemyId, h.kind, h.amount]),
            held: JSON.stringify(held),
          };
        };
        const none = seen(NONE);
        expect(none.hits.length).toBe(SHARES.length * WATCH);
        expect(seen(build)).toEqual(none);
      });
    }
  });

  describe(`frost_horn.ts, ${r.label}: Chill and Freeze (BALANCE-weapons.md l.475 to l.480, l.482, l.483, l.494, l.496; BALANCE-build.md l.87, l.98 to l.106)`, () => {
    if (r.form !== 'evolved') {
      it('l.475 to l.479 `w_horn_chill_stacks`, BALANCE-build.md l.87 and l.98: one gust lays the row\'s count of stacks on an ordinary body, each for `status_chill_s` from the hit\'s tick, and the body is not frozen', () => {
        const b = bed(r);
        const e = foe(b, 0, b.last * HALF);
        ride(b, whole(b));
        const until = liveOf(b, 0) + b.fx.ctx.ticks(settingNumber('status_chill_s'));
        expect(chillOf(e)).toEqual(Array.from({ length: b.stacks }, () => until));
        expect(e.stunUntil).toBeLessThanOrEqual(liveOf(b, 0));
        expect(e.slowMult).toBeCloseTo(1 - b.stacks * settingNumber('status_chill_slow_per_stack'), DIGITS);
      });

      it('l.494, Chill halved on elites, and BALANCE-build.md l.102 to l.106: an elite, a giant and a boss each take the row\'s count of stacks, each for `status_chill_s` by `boss_freeze_resistance` from the hit\'s tick, at the slow of an ordinary body\'s', () => {
        const b = bed(r);
        const plain = foe(b, 0, b.last * HALF * HALF);
        const big = [foe(b, 0, b.last * HALF, 'elite'), foe(b, b.half * HALF, b.last * HALF, 'giant'), foe(b, -b.half * HALF, b.last * HALF, 'boss')];
        ride(b, whole(b));
        const share = settingNumber('boss_freeze_resistance');
        expect(share).toBeLessThan(1);
        const until = liveOf(b, 0) + b.fx.ctx.ticks(settingNumber('status_chill_s') * share);
        expect(until).toBeLessThan(chillOf(plain)[0]!);
        for (const e of big) {
          expect(chillOf(e), e.form).toEqual(Array.from({ length: b.stacks }, () => until));
          expect(e.slowMult, e.form).toBeCloseTo(plain.slowMult, DIGITS);
        }
      });

      for (const build of [NONE, SPEED]) {
        it(`l.482 \`status_chill_stacks_to_freeze\`, ${build.name}: over ${toFreeze + toFreeze} attacks an ordinary body in the cone is frozen on the tick of the gust whose stacks bring those still standing to the count, for \`status_freeze_s\`, its stacks then 0; where the row and the period never bring that many to stand at once, it is frozen 0 times`, () => {
          const b = bed(r, build);
          const e = foe(b, 0, b.last * HALF);
          const gusts = toFreeze + toFreeze;
          // Reckoned from the data: the stacks that still stand on each gust's tick, and the first gust that fills the count.
          const chill = b.fx.ctx.ticks(settingNumber('status_chill_s'));
          let standing: number[] = [];
          let due = -1;
          for (let k = 0; k < gusts && due < 0; k++) {
            const t = liveOf(b, k);
            // THE PREMISE: no stack ends on a gust's own tick, so the reckoning hangs on no order inside a tick.
            expect(standing.includes(t)).toBe(false);
            standing = standing.filter((until) => until > t);
            for (let i = 0; i < b.stacks && due < 0; i++) {
              standing.push(t + chill);
              if (standing.length >= toFreeze) due = t;
            }
          }
          let frozenAt = -1;
          let frozenUntil = -1;
          let left = -1;
          const note = (n: number): void => {
            if (frozenAt >= 0 || n === 0 || !(e.stunUntil > n - 1)) return;
            frozenAt = n - 1;
            frozenUntil = e.stunUntil;
            left = chillOf(e).length;
          };
          ride(b, gusts * b.gap, note);
          note(b.fx.state.clock.tick);
          expect(frozenAt).toBe(due);
          if (due >= 0) {
            expect(frozenUntil).toBe(due + b.fx.ctx.ticks(settingNumber('status_freeze_s')));
            expect(left).toBe(0);
          }
        });
      }
    } else {
      it(`l.480 \`w_horn_freeze\`, l.483 and l.496: one gust freezes each of ${FRONT} ordinary bodies across the cone on the first tick of the hit span, for \`status_freeze_s\`, and lays 0 stacks of Chill; a body a hair outside a side's edge and one behind the knight are not frozen`, () => {
        const b = bed(r);
        const front = Array.from({ length: FRONT }, (_, i) => foe(b, -b.half * (1 - HAIR) + (i * (b.half + b.half) * (1 - HAIR)) / (FRONT - 1), b.last * HALF));
        const out = [foe(b, b.half * (1 + HAIR), b.last * HALF), foe(b, Math.PI, b.last * HALF)];
        ride(b, whole(b));
        expect(b.outright).toBe(true);
        for (const e of front) {
          expect(ticksOn(b, e)).toEqual([liveOf(b, 0)]);
          expect(e.stunUntil).toBe(liveOf(b, 0) + b.fx.ctx.ticks(settingNumber('status_freeze_s')));
          expect(chillOf(e)).toEqual([]);
        }
        for (const e of out) {
          expect(e.stunUntil).toBeLessThanOrEqual(liveOf(b, 0));
          expect(chillOf(e)).toEqual([]);
        }
      });

      it('l.483 and BALANCE-build.md l.102, l.103: an elite in the cone is frozen from the hit\'s tick for `status_freeze_s` by `boss_freeze_resistance`, and takes 0 stacks of Chill', () => {
        const b = bed(r);
        const elite = foe(b, 0, b.last * HALF, 'elite');
        ride(b, whole(b));
        expect(elite.stunUntil).toBe(liveOf(b, 0) + b.fx.ctx.ticks(settingNumber('status_freeze_s') * settingNumber('boss_freeze_resistance')));
        expect(chillOf(elite)).toEqual([]);
      });
    }
  });

  describe(`frost_horn.ts, ${r.label}: props (as built: frost_horn.ts l.61; frame.ts, strikeProps)`, () => {
    it('a breakable prop on the way forward and one at half the half angle on each side are each given to the field on every tick of the hit span and on no other; a prop a hair past the length, one a hair outside each side\'s edge and one behind the knight 0 times', () => {
      const given: { id: number; tick: number }[] = [];
      const field: FieldModule = {
        ...stubField,
        hitProp(state, _ctx, id) {
          given.push({ id, tick: state.clock.tick });
          return true;
        },
      };
      const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field } }), r);
      const prop = (turn: number, at: number): number => {
        const id = b.fx.state.nextId.prop++;
        const from = b.fx.state.rider.pos;
        b.fx.state.field.props.push({ id, pos: { x: from.x + Math.cos(b.face + turn) * at, y: from.y + Math.sin(b.face + turn) * at }, kind: 'standard', hp: 1, radius: 0 });
        return id;
      };
      const on = [prop(0, b.last * HALF), prop(b.half * HALF, b.last * HALF), prop(-b.half * HALF, b.last * HALF)];
      const off = [prop(0, b.last * (1 + HAIR * HAIR)), prop(b.half * (1 + HAIR), b.last * HALF), prop(-b.half * (1 + HAIR), b.last * HALF), prop(Math.PI, b.last * HALF)];
      ride(b, whole(b));
      for (const id of on) expect(given.filter((g) => g.id === id).map((g) => g.tick), `prop ${id}`).toEqual(Array.from({ length: b.span }, (_, into) => liveOf(b, 0) + into));
      expect(given.filter((g) => off.includes(g.id)).length).toBe(0);
    });
  });
}
