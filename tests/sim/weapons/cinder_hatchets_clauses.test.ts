// THE CLAUSES OF THE PLAN'S LINES OF WEAPON 6 (src/sim/weapons/cinder_hatchets.ts), EACH HELD HERE BY A TEST OF
// ITS OWN. Tests alone: no line of the rules is changed. Found by changing cinder_hatchets.ts a line at a time
// and running the tests that name the weapon or ride every weapon (but the slowest files of them): where a
// wrong line stayed green, the clause it breaks had no test seen, and has one here. The other clauses of the
// same lines stand beside them, so that the lines are whole in one file.
// The plan, game-plan/BALANCE-weapons.md, by line (the words stand in the plan):
//   l.120 (angles of the timing table: from the facing, positive to the knight's left).
//   l.129 (the timing table, the row `hatchets`): the wind-up, the end of the attack, all leave together,
//     spread evenly across the fan centred on the facing; the last column, Follows the knight: No.
//   l.379 (the fan is fixed and on the facing; the evolved row bursts at the last hit).
//   l.383 to l.388 (the rows): damage, cooldown, count, fan, pierce, Burn, the burst's share.
//   l.390 `w_hatchets_speed_L_s`; l.391 `w_hatchets_range_L`; l.392 `w_hatchets_radius_L` (Area scales it);
//   l.393 `w_hatchets_burst_radius_L_evolved`; l.394 (Burn from rank 3); l.395 (Most bodies alive).
//   l.405 (Aim: Facing, fixed fan; fires on every cooldown. Stats: Damage; Attack speed; Area, the size of the
//     hatchet and of the burst only; Projectile count; Projectile speed and pierce; Critical hits; Duration
//     does nothing. Big targets: full damage).
//   l.407 (the evolved row's play change, at the distance the line names).
//   l.74 (a Facing weapon fires on every cooldown with no foe near); l.79 `weapon_anim_scale_rule`.
// game-plan/BALANCE-build.md l.24 (the Quiver: `quiver_extra_hit_share`, `quiver_extra_same_target_cap`),
//   l.35 (the period), l.37 (a fixed range is not lengthened by speed), l.38 (count and pierce), l.81 (a
//   status's basis is the local hit), l.86 (Burn: one stack).
// game-plan/SOUND.md l.290 (W016: each hatchet of the evolved row that has hit bursts where it ends).
//
// READINGS, each named where it is held:
//   l.395 gives the count of one volley and "up to 3 bursts". The rows and l.379 give one burst for EACH
//     hatchet that has hit (SOUND.md l.290 the same), and with the most Attack speed more than one volley is in
//     flight at once. Held AS THE ROWS GIVE IT, the counts computed from the data in the test; the difference
//     from l.395 is said in the builder's report and mailed to the lead as a gap. Nothing is cured.
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of cinder_hatchets.ts, none of
// the plan's own words): the burst goes off on the tick the hatchet ends, at the place of the body it hit last
// (the PICK on l.393 against l.379); the burst lays the row's Burn (the PICK on l.394); a hatchet is shown from
// the tick it left as a flight; the hits of one tick and of one burst go nearest first; a prop in a hatchet's
// path or in a burst is given to the field and spends no hit; the facts of contract 2 a hit carries.
//
// WHERE A HATCHET IS, the tests read from the capsule the weapon shows on each tick (its move of that tick),
// and a burst from the circle it shows.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost); no
// test of this file reads the view. Every loop is a count of ticks or of rows. No number of the game is typed:
// every time, length and count is read from the data, from the build the game made, or from the plan's line.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Vec } from '../../../src/sim/contract/index';
import { DEG, LEFT, PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, readPlan, ridden, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'cinder_hatchets';
const rows = checkRows(ID);
const range = settingNumber('w_hatchets_range_L');

/** The test's own nudge either side of a limit, a share of the limit. No number of the game. */
const HAIR = 1 / 16;
/** A finer nudge, for a limit that a tick's move stands near. The test's own. */
const FINE = HAIR * HAIR;
/** The volleys a ride is watched for. The test's own count. */
const WATCH = 3;
/** The decimal places two lengths are held equal to, and two ways in degrees. The test's own. */
const DIGITS = 9;
const DEG_DIGITS = 6;
/** The ticks a ride is watched past a volley's reckoned end. The test's own. */
const SPARE = 2;
/** Where a lone body stands along a line, a share of the range: far out, and half way. The test's own. */
const FAR = 1 - HAIR;
const NEAR = 1 / 2;
/** How far the test moves the knight after a throw, a share of the range. The test's own. */
const SHIFT = 1 / 4;
/** The bearings tried between two neighbouring hatchets across the evolved fan. The test's own count. */
const BETWEEN = 4;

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
  /** The way forward of the knight's weapons at the bed's start. */
  way: Vec;
  /** The ticks from one volley's start to the next (BALANCE-build.md l.35), and of the wind-up (l.129, l.79). */
  gap: number;
  wind: number;
  /** A hatchet's move of one tick in L, and the ticks its range takes at that move, rounded up. */
  step: number;
  air: number;
  /** The hatchet's radius and the burst's under the build's Area (the burst's: of the evolved row). */
  radius: number;
  burst: number;
  /** The row's own count, the Quiver's extras, the share of the hit an extra deals. */
  own: number;
  extras: number;
  share: number;
  /** The fan in degrees and the angle between two neighbouring hatchets of it. */
  fan: number;
  spacing: number;
  /** The bodies one hatchet may hit (l.38: the first, and one more for each pierce). */
  each: number;
  /** The hit of the build, the burst's share of it (0 below the evolved row), the row's word on Burn. */
  damage: number;
  burstShare: number;
  burns: boolean;
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_hatchets_cooldown_s', r) / d.attackRateMult);
  const anim = settingNumber('w_hatchets_anim_s');
  const step = settingNumber('w_hatchets_speed_L_s') * d.flightSpeedMult * stepSeconds();
  const own = rowSetting('w_hatchets_count', r);
  const fan = rowSetting('w_hatchets_fan_deg', r);
  const evolved = r.form === 'evolved';
  return {
    fx, way: forward(fx),
    gap: fx.ctx.ticks(period),
    wind: fx.ctx.ticks(settingNumber('w_hatchets_windup_s') * (period < anim ? period / anim : 1)),
    step, air: Math.ceil(range / step),
    radius: settingNumber('w_hatchets_radius_L') * d.areaMult,
    burst: evolved ? settingNumber('w_hatchets_burst_radius_L_evolved') * d.areaMult : 0,
    own, extras: d.extraCount, share: d.more['quiverHitShare'] ?? 1,
    fan, spacing: own > 1 ? fan / (own - 1) : fan,
    each: 1 + rowSetting('w_hatchets_pierce', r) + d.extraPierce,
    damage: rowSetting('w_hatchets_damage', r) * d.damageMult,
    burstShare: evolved ? settingNumber('w_hatchets_burst_share_evolved') : 0,
    burns: (rowSetting('w_hatchets_burn', r) as unknown as boolean) === true,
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

/** The bed of a row under a build. `dir`: the knight has last ridden that way (helper.ts, ridden), for a test of the facing. */
function bed(r: CheckRow, build: Build = NONE, dir?: Vec): Bed {
  const fx = built(r, build);
  if (dir) ridden(fx, dir.x, dir.y);
  return laid(fx, r);
}

/** A way turned `deg` degrees to the knight's left (l.120). */
function turned(way: Vec, deg: number): Vec {
  const a = LEFT * deg * DEG;
  return { x: way.x * Math.cos(a) - way.y * Math.sin(a), y: way.x * Math.sin(a) + way.y * Math.cos(a) };
}

/** How many degrees to the knight's left of a way another way lies. */
function bearing(way: Vec, to: Vec): number {
  return (LEFT * Math.atan2(way.x * to.y - way.y * to.x, way.x * to.x + way.y * to.y)) / DEG;
}

/** The angle of the row's hatchet `i` from the facing, in degrees to the left (l.129): evenly across the fan, centred. */
const ownDeg = (b: Bed, i: number): number => (b.own > 1 ? b.fan / 2 - i * b.spacing : 0);
/** The angle of the Quiver's hatchet `i` (BALANCE-build.md l.24; the PICK of cinder_hatchets.ts: the left edge first). */
const extraDeg = (b: Bed, i: number): number => (i % 2 === 0 ? 1 : -1) * ((b.own > 1 ? b.fan / 2 : 0) + (Math.floor(i / 2) + 1) * b.spacing);
/** Every angle of one volley of the bed. */
const volleyDeg = (b: Bed): number[] => [...Array.from({ length: b.own }, (_, i) => ownDeg(b, i)), ...Array.from({ length: b.extras }, (_, i) => extraDeg(b, i))];

/** The place `along` the line at `deg` from the knight, and `across` it to that line's left. */
function place(b: Bed, deg: number, along: number, across = 0): Vec {
  const at = b.fx.state.rider.pos;
  const line = turned(b.way, deg);
  // A quarter turn to that line's left, in degrees: a unit, no number of the game.
  const left = turned(line, Math.PI / 2 / DEG);
  return { x: at.x + line.x * along + left.x * across, y: at.y + line.y * along + left.y * across };
}

/** A still body at a place of the field. */
function foeAt(b: Bed, p: Vec, form: Enemy['form'] = 'regular'): Enemy {
  const at = b.fx.state.rider.pos;
  return still(b.fx, p.x - at.x, p.y - at.y, form);
}

/** A still body on the line at `deg`, `along` it and `across` it. */
const foe = (b: Bed, deg: number, along: number, across = 0, form: Enemy['form'] = 'regular'): Enemy => foeAt(b, place(b, deg, along, across), form);

interface Flown { id: number; x0: number; y0: number; x1: number; y1: number; r: number; from: number; until: number; flight: boolean; phase: string }
interface Ring { x: number; y: number; r: number; from: number; until: number }
interface Said { beat: string; pos: Vec }
interface Tick { n: number; flown: Flown[]; rings: Ring[]; said: Said[] }

/**
 * Rides `ticks` ticks, `each(n)` before tick n's fire: of every tick the hatchets the weapon shows (each the
 * capsule of its move of that tick), the circles it shows (its bursts) and the beats it said.
 */
function ride(b: Bed, ticks: number, each?: (n: number) => void): Tick[] {
  const out: Tick[] = [];
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    each?.(n);
    run(b.fx, 1);
    const tick: Tick = { n, flown: [], rings: [], said: [] };
    for (const s of b.fx.state.shapes) {
      if (s.weapon !== ID) continue;
      if (s.shape.kind === 'capsule') tick.flown.push({ id: s.id, x0: s.shape.x0, y0: s.shape.y0, x1: s.shape.x1, y1: s.shape.y1, r: s.shape.r, from: s.from, until: s.until, flight: s.flight === true, phase: s.phase });
      if (s.shape.kind === 'circle') tick.rings.push({ x: s.shape.x, y: s.shape.y, r: s.shape.r, from: s.from, until: s.until });
    }
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) tick.said.push({ beat: e.beat, pos: e.pos });
    out.push(tick);
  }
  return out;
}

/** The ticks of one volley from its start to past its end. */
const whole = (b: Bed): number => b.wind + 1 + b.air + SPARE;

const apart = (p: Vec, q: Vec): number => Math.hypot(p.x - q.x, p.y - q.y);
const length = (h: Flown): number => Math.hypot(h.x1 - h.x0, h.y1 - h.y0);
const startOf = (h: Flown): Vec => ({ x: h.x0, y: h.y0 });
const endOf = (h: Flown): Vec => ({ x: h.x1, y: h.y1 });

/** The moves of the hatchets that left on tick `born`, tick by tick, by the shape's own number. */
function paths(log: Tick[], born: number): Map<number, Flown[]> {
  const out = new Map<number, Flown[]>();
  for (const t of log) for (const h of t.flown) if (h.from === born) out.set(h.id, [...(out.get(h.id) ?? []), h]);
  return out;
}

/** Of the hatchets that left on tick `born`, the moves of the one that flies at `deg` from the bed's way. */
function pathAt(b: Bed, log: Tick[], born: number, deg: number): Flown[] {
  const found = [...paths(log, born).values()].filter((p) => Math.abs(bearing(b.way, { x: p[0]!.x1 - p[0]!.x0, y: p[0]!.y1 - p[0]!.y0 }) - deg) < b.spacing * HAIR);
  expect(found.length).toBe(1);
  return found[0]!;
}

/** The hits a body took of a hatchet itself (contract 2: a direct hit) and of a burst (an area hit). */
const direct = (b: Bed, e: Enemy) => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'direct');
const area = (b: Bed, e: Enemy) => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'area');

/** A distance along a line at which the neighbouring hatchet's line passes clear of a body on it, with a hair to spare. */
const clear = (b: Bed): number => (b.radius / Math.sin(b.spacing * DEG)) * (1 + HAIR);

/** The distance the plan's line of the evolved play change names (l.407), read from the line. */
function wallL(): number {
  const m = /Evolved play change: the fan becomes a wall of fire across the front at ([0-9.]+) L\./.exec(readPlan('BALANCE-weapons.md'));
  if (!m) throw new Error('BALANCE-weapons.md: the line of the evolved play change is not as it was read');
  return Number(m[1]);
}

describe('the premise of these tests: the data and the test\'s own counts agree', () => {
  for (const r of rows) {
    it(`${r.label}: one volley is over before the next leaves, a hatchet may hit more than one body, and a lone body far out or half way on a line is clear of the next line`, () => {
      for (const build of [NONE, AREA, QUIVER, FLETCHING, RELIQUARY, DAMAGE]) {
        const b = bed(r, build);
        expect(b.wind, build.name).toBeGreaterThan(0);
        expect(b.air, build.name).toBeGreaterThan(SPARE);
        expect(b.gap, build.name).toBeGreaterThan(whole(b));
        expect(b.each, build.name).toBeGreaterThan(1);
        expect(b.own, build.name).toBeGreaterThan(1);
        // Half way out a body on a line is clear of the next line; with no gain of Area, with a hair to spare.
        expect(b.radius / Math.sin(b.spacing * DEG), build.name).toBeLessThan(range * NEAR);
        if (build !== AREA) expect(clear(b), build.name).toBeLessThan(range * NEAR);
        expect(b.step, build.name).toBeLessThan(range * HAIR);
      }
    });
  }
  it('the most Attack speed, the most Area, the most Damage, the Quiver, Fletching and the Reliquary each give a build more than none', () => {
    const r = rows[0]!;
    const none = bed(r);
    expect(bed(r, SPEED).gap).toBeLessThan(none.gap);
    expect(bed(r, AREA).radius * (1 - HAIR)).toBeGreaterThan(none.radius * (1 + HAIR));
    expect(bed(r, DAMAGE).damage).toBeGreaterThan(none.damage);
    expect(bed(r, QUIVER).extras).toBeGreaterThan(none.extras);
    expect(bed(r, QUIVER).share).toBeLessThan(1);
    expect(bed(r, FLETCHING).step).toBeGreaterThan(none.step);
    expect(bed(r, FLETCHING).each).toBeGreaterThan(none.each);
    expect(bed(r, RELIQUARY).fx.state.build.derived.durationMult).toBeGreaterThan(none.fx.state.build.derived.durationMult);
  });
});

for (const r of rows) {
  describe(`the throw, ${r.label} (BALANCE-weapons.md l.129, l.379, l.405, l.74)`, () => {
    for (const build of [NONE, SPEED]) {
      it(`l.129, all leave together at the wind-up's end, ${build.name}: nothing is shown and nothing is hit before it; on its tick the row's count is shown, each from the knight's place`, () => {
        const b = bed(r, build);
        const at = { ...b.fx.state.rider.pos };
        const body = foeAt(b, at);
        const before = ride(b, b.wind);
        expect(before.every((t) => t.flown.length === 0)).toBe(true);
        expect(b.fx.hits.length).toBe(0);
        const [now] = ride(b, 1);
        expect(now!.n).toBe(b.wind);
        expect(now!.flown.length).toBe(b.own);
        for (const h of now!.flown) {
          expect(h.from).toBe(b.wind);
          expect(apart(startOf(h), at)).toBeCloseTo(0, DIGITS);
        }
        expect(direct(b, body).length).toBeGreaterThan(0);
      });
    }

    /** The knight's last ride of a test of the facing: the bed's own, and two more (units, no number of the game). */
    const facings: { name: string; dir?: Vec }[] = [
      { name: 'the facing the bed starts on' },
      { name: 'a facing an eighth of a turn off the field\'s axes', dir: { x: Math.SQRT1_2, y: Math.SQRT1_2 } },
      { name: 'a facing straight down the field', dir: { x: 0, y: 1 } },
    ];
    for (const build of [NONE, QUIVER]) {
      for (const facing of facings) {
        it(`l.129, spread evenly across the fan centred on the facing, ${build.name}, ${facing.name}: the ways of the volley are the fan's, the Quiver's one spacing on outside the edges`, () => {
          const b = bed(r, build, facing.dir);
          const now = ride(b, b.wind + 1).at(-1)!;
          const ways = now.flown.map((h) => bearing(b.way, { x: h.x1 - h.x0, y: h.y1 - h.y0 })).sort((p, q) => p - q);
          const want = volleyDeg(b).sort((p, q) => p - q);
          expect(ways.length).toBe(want.length);
          ways.forEach((w, i) => expect(w).toBeCloseTo(want[i]!, DEG_DIGITS));
          if (facing.dir) expect(bearing(facing.dir, b.way)).toBeCloseTo(0, DEG_DIGITS);
        });
      }
    }

    it('l.129, Follows the knight: No. After the throw he rides off and turns: every hatchet flies on along its own line from the place of the throw', () => {
      const b = bed(r);
      const at = { ...b.fx.state.rider.pos };
      const log = ride(b, b.wind + 1);
      const rider = b.fx.state.rider;
      rider.pos = { x: at.x - b.way.y * range * SHIFT, y: at.y + b.way.x * range * SHIFT };
      ridden(b.fx, -b.way.x, -b.way.y);
      log.push(...ride(b, b.air + SPARE));
      const flights = [...paths(log, b.wind).values()];
      expect(flights.length).toBe(b.own);
      const ways = flights.map((p) => bearing(b.way, { x: p.at(-1)!.x1 - at.x, y: p.at(-1)!.y1 - at.y })).sort((p, q) => p - q);
      const want = volleyDeg(b).sort((p, q) => p - q);
      ways.forEach((w, i) => expect(w).toBeCloseTo(want[i]!, DEG_DIGITS));
      for (const p of flights) {
        expect(p.length).toBeGreaterThan(SPARE);
        expect(apart(startOf(p[0]!), at)).toBeCloseTo(0, DIGITS);
        expect(apart(endOf(p.at(-1)!), at)).toBeCloseTo(range, DIGITS);
        for (let i = 1; i < p.length; i++) expect(apart(startOf(p[i]!), endOf(p[i - 1]!))).toBeCloseTo(0, DIGITS);
      }
    });

    for (const build of [NONE, SPEED]) {
      it(`l.405 and l.74, fires on every cooldown, with no foe on the field, ${build.name}: a volley of the row's count leaves every period (BALANCE-build.md l.35), the wind-up after its start`, () => {
        const b = bed(r, build);
        const log = ride(b, WATCH * b.gap);
        const born = log.filter((t) => t.flown.some((h) => h.from === t.n));
        expect(born.map((t) => t.n)).toEqual(Array.from({ length: WATCH }, (_, k) => k * b.gap + b.wind));
        for (const t of born) expect(t.flown.filter((h) => h.from === t.n).length).toBe(b.own);
        expect(b.fx.hits.length).toBe(0);
      });
    }
  });

  describe(`the flight, ${r.label} (BALANCE-weapons.md l.390, l.391, l.392, l.405; BALANCE-build.md l.37)`, () => {
    for (const build of [NONE, FLETCHING, SPEED, AREA]) {
      it(`l.390, the speed, ${build.name}: every tick a hatchet moves \`w_hatchets_speed_L_s\` by the tick's length, by Fletching's speed and by no other gain; shown as a flight from the tick it left`, () => {
        const b = bed(r, build);
        const log = ride(b, whole(b));
        const flights = [...paths(log, b.wind).values()];
        expect(flights.length).toBe(b.own);
        for (const p of flights) {
          p.forEach((h, i) => {
            if (i + 1 < p.length) expect(length(h)).toBeCloseTo(b.step, DIGITS);
            else expect(length(h)).toBeLessThan(b.step * (1 + FINE));
            expect([h.until, h.flight, h.phase]).toEqual([b.wind + i, true, 'live']);
          });
        }
      });
    }

    for (const build of [NONE, FLETCHING, AREA, SPEED, RELIQUARY]) {
      it(`l.391, the range, ${build.name}: a hatchet that meets nothing flies \`w_hatchets_range_L\` from the throw and is shown no more, in the ticks the range takes at its speed (BALANCE-build.md l.37)`, () => {
        const b = bed(r, build);
        const at = { ...b.fx.state.rider.pos };
        const log = ride(b, whole(b));
        const flights = [...paths(log, b.wind).values()];
        expect(flights.length).toBe(b.own);
        for (const p of flights) {
          expect(apart(endOf(p.at(-1)!), at)).toBeCloseTo(range, DIGITS);
          expect(p.reduce((sum, h) => sum + length(h), 0)).toBeCloseTo(range, DIGITS);
          expect(p.length).toBeGreaterThanOrEqual(b.air);
          expect(p.length).toBeLessThanOrEqual(b.air + 1);
        }
        expect(log.at(-1)!.flown.filter((h) => h.from === b.wind).length).toBe(0);
      });
    }

    for (const build of [NONE, AREA, FLETCHING]) {
      it(`l.391, then ends, ${build.name}: a body a hair inside the hatchet's radius past the range's end on its line is hit; a body a hair outside it is not`, () => {
        for (const side of [-1, 1]) {
          const b = bed(r, build);
          const body = foe(b, ownDeg(b, 0), range + b.radius * (1 + side * HAIR));
          ride(b, whole(b));
          expect(direct(b, body).length, side < 0 ? 'inside' : 'outside').toBe(side < 0 ? 1 : 0);
        }
      });
    }

    for (const build of [NONE, AREA, FLETCHING]) {
      it(`l.392, the radius, Area scales it (l.405), ${build.name}: the hatchet is shown at \`w_hatchets_radius_L\` by the build's Area; a body a hair inside it beside the line, between two ticks' ends, is hit once at the row's damage, a body a hair outside is not`, () => {
        for (const side of [-1, 1]) {
          const b = bed(r, build);
          const along = (Math.floor((range * NEAR) / b.step) + NEAR) * b.step;
          const body = foe(b, ownDeg(b, 0), along, b.radius * (1 + side * FINE));
          const log = ride(b, whole(b));
          for (const t of log) for (const h of t.flown) expect(h.r).toBeCloseTo(b.radius, DIGITS);
          const hits = direct(b, body);
          expect(hits.length, side < 0 ? 'inside' : 'outside').toBe(side < 0 ? 1 : 0);
          for (const h of hits) expect(h.amount).toBeCloseTo(b.damage, DIGITS);
        }
      });
    }
  });

  describe(`pierce, ${r.label} (BALANCE-weapons.md l.383 to l.388, l.405; BALANCE-build.md l.38)`, () => {
    for (const build of [NONE, FLETCHING]) {
      it(`the row's pierce and Fletching's, ${build.name}: on one line a hatchet hits the first body and one more for each pierce, each once, and is shown no more after its last; the next body on the line is not hit`, () => {
        const b = bed(r, build);
        const deg = ownDeg(b, 0);
        const from = clear(b);
        const line = Array.from({ length: b.each + 1 }, (_, i) => foe(b, deg, from + (i * (range * FAR - from)) / b.each));
        const log = ride(b, whole(b));
        const struck = b.fx.hits.filter((h) => h.kind === 'direct');
        expect(struck.map((h) => h.enemyId)).toEqual(line.slice(0, b.each).map((e) => e.id));
        for (const h of struck) expect(h.amount).toBeCloseTo(b.damage, DIGITS);
        expect(pathAt(b, log, b.wind, deg).at(-1)!.until).toBe(struck.at(-1)!.tick);
      });
    }

    it('the bodies of one tick go nearest first (as built): of one body more than a hatchet may hit, met on one tick and laid farthest first, the nearest are hit in their order and the farthest is not', () => {
      const b = bed(r);
      const deg = ownDeg(b, 0);
      const from = (Math.floor((range * FAR) / b.step) + NEAR * NEAR) * b.step;
      const farFirst = Array.from({ length: b.each + 1 }, (_, i) => foe(b, deg, from + (b.each - i) * b.step * FINE));
      ride(b, whole(b));
      const struck = b.fx.hits.filter((h) => h.kind === 'direct');
      expect(struck.map((h) => h.enemyId)).toEqual(farFirst.slice(1).reverse().map((e) => e.id));
      expect(new Set(struck.map((h) => h.tick)).size).toBe(1);
    });

    it('a breakable prop on a hatchet\'s line is given to the field and spends none of its hits; a prop a hair past its radius beside the line is not given (as built: cinder_hatchets.ts, strikeProps)', () => {
      const given: number[] = [];
      const field: FieldModule = {
        ...stubField,
        hitProp(_state, _ctx, id) {
          given.push(id);
          return true;
        },
      };
      const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field } }), r);
      const deg = ownDeg(b, 0);
      const prop = (p: Vec): number => {
        const id = b.fx.state.nextId.prop++;
        b.fx.state.field.props.push({ id, pos: { x: p.x, y: p.y }, kind: 'standard', hp: 1, radius: 0 });
        return id;
      };
      const on = prop(place(b, deg, clear(b)));
      const past = prop(place(b, deg, range * NEAR, b.radius * (1 + HAIR)));
      const line = Array.from({ length: b.each }, (_, i) => foe(b, deg, range * NEAR + (i * (range * FAR - range * NEAR)) / b.each));
      ride(b, whole(b));
      expect(given).toContain(on);
      expect(given).not.toContain(past);
      expect(b.fx.hits.filter((h) => h.kind === 'direct').map((h) => h.enemyId)).toEqual(line.map((e) => e.id));
    });
  });

  describe(`the hit, ${r.label} (BALANCE-weapons.md l.383 to l.388, l.405)`, () => {
    it('l.405, Damage: with the most Damage a build holds a hatchet\'s hit is the row\'s damage by the build\'s gain', () => {
      const b = bed(r, DAMAGE);
      const body = foe(b, ownDeg(b, 0), range * FAR);
      ride(b, whole(b));
      expect(b.damage).toBeGreaterThan(rowSetting('w_hatchets_damage', r) * (1 + FINE));
      expect(direct(b, body).map((h) => h.amount.toFixed(DIGITS))).toEqual([b.damage.toFixed(DIGITS)]);
    });

    it('the facts a hit carries (as built, contract 2: src/sim/contract/modules.ts, EnemyHit): a hatchet\'s is direct, from the hatchet\'s place at the tick\'s start, and pierces; a burst\'s is an area hit from the burst\'s centre', () => {
      const b = bed(r);
      const deg = ownDeg(b, 0);
      const line = Array.from({ length: b.each }, (_, i) => foe(b, deg, range * NEAR + (i * (range * FAR - range * NEAR)) / b.each));
      const log = ride(b, whole(b));
      const path = pathAt(b, log, b.wind, deg);
      for (const e of line) {
        const [h] = direct(b, e);
        const move = path.find((m) => m.until === h!.tick)!;
        expect(apart(h!.from!, startOf(move))).toBeCloseTo(0, DIGITS);
        expect(h!.pierces).toBe(true);
      }
      const last = line.at(-1)!;
      const bursts = area(b, last);
      expect(bursts.length).toBe(b.burstShare > 0 ? 1 : 0);
      for (const h of bursts) {
        expect(apart(h.from!, last.pos)).toBeCloseTo(0, DIGITS);
        expect(h.pierces).toBeUndefined();
      }
    });

    it('l.405, Critical hits: with the build\'s crit chance at the whole every hit of a hatchet and of a burst is a crit, the same hit of a ride with none by `crit_damage_mult`', () => {
      const hitsAt = (critChancePct: number) => {
        const b = bed(r);
        b.fx.state.build.derived.critChancePct = critChancePct;
        const deg = ownDeg(b, 0);
        for (let i = 0; i < b.each; i++) foe(b, deg, range * NEAR + (i * (range * FAR - range * NEAR)) / b.each);
        ride(b, whole(b));
        return b.fx.hits.filter((h) => h.kind === 'direct' || h.kind === 'area');
      };
      const plain = hitsAt(0);
      const crit = hitsAt(PERCENT);
      expect(plain.length).toBeGreaterThan(0);
      expect(crit.length).toBe(plain.length);
      expect(settingNumber('crit_damage_mult')).toBeGreaterThan(1);
      crit.forEach((h, i) => {
        const twin = plain[i]!;
        expect([h.enemyId, h.tick, h.kind, h.crit, twin.crit]).toEqual([twin.enemyId, twin.tick, twin.kind, true, false]);
        expect(h.amount).toBeCloseTo(twin.amount * settingNumber('crit_damage_mult'), DIGITS);
      });
    });

    it('l.405, Big targets: full damage. A giant and a boss on a hatchet\'s line each take the row\'s damage, and of the evolved row the burst\'s share of it', () => {
      const b = bed(r);
      const big = [foe(b, ownDeg(b, 0), range * FAR, 0, 'giant'), foe(b, ownDeg(b, b.own - 1), range * FAR, 0, 'boss')];
      ride(b, whole(b));
      for (const e of big) {
        expect(direct(b, e).map((h) => h.amount.toFixed(DIGITS)), e.form).toEqual([b.damage.toFixed(DIGITS)]);
        expect(area(b, e).map((h) => h.amount.toFixed(DIGITS)), e.form).toEqual(b.burstShare > 0 ? [(b.damage * b.burstShare).toFixed(DIGITS)] : []);
      }
    });
  });

  describe(`Burn, ${r.label} (BALANCE-weapons.md l.383 to l.388, l.394; BALANCE-build.md l.81, l.86)`, () => {
    /** The bodies one hatchet of the row's first line hits, the last of them where the hatchet ends. */
    const lineOf = (b: Bed, deg: number): Enemy[] => Array.from({ length: b.each }, (_, i) => foe(b, deg, range * NEAR + (i * (range * FAR - range * NEAR)) / b.each));

    it(`l.394, the row's word ${String(rowSetting('w_hatchets_burn', r))}: a row with Burn lays one stack for \`status_burn_s\` and each later volley's hit renews that one; a row without lays none`, () => {
      const b = bed(r);
      const target = lineOf(b, ownDeg(b, 0)).at(-1)!;
      const burnS = b.fx.ctx.ticks(settingNumber('status_burn_s'));
      for (let n = 0; n < WATCH; n++) {
        ride(b, b.gap);
        const hits = direct(b, target);
        expect(hits.length, `volley ${n}`).toBe(n + 1);
        const burn = target.status['burn'] as { shots: { until: number }[] } | undefined;
        if (!b.burns) {
          expect(burn, `volley ${n}`).toBeUndefined();
          continue;
        }
        expect(burn!.shots.length, `volley ${n}`).toBe(1);
        expect(burn!.shots[0]!.until, `volley ${n}`).toBe(hits.at(-1)!.tick + burnS);
      }
    });

    it('the Burn a hatchet lays is as strong as its hit (BALANCE-build.md l.81): with the most Damage a build holds the stack is of the build\'s hit, not of the row\'s number; a row without Burn lays none', () => {
      const b = bed(r, DAMAGE);
      const target = lineOf(b, ownDeg(b, 0)).at(-1)!;
      ride(b, whole(b));
      expect(direct(b, target).length).toBe(1);
      expect(b.damage).toBeGreaterThan(rowSetting('w_hatchets_damage', r) * (1 + FINE));
      const burn = target.status['burn'] as { shots: { basis: number }[] } | undefined;
      if (!b.burns) {
        expect(burn).toBeUndefined();
        return;
      }
      expect(burn!.shots.length).toBe(1);
      expect(burn!.shots[0]!.basis).toBeCloseTo(b.damage, DIGITS);
    });

    it('the Burn of a Quiver\'s hatchet is as strong as its hit (BALANCE-build.md l.81, l.24): a body that only a Quiver\'s hatchet meets burns at `quiver_extra_hit_share` of the row\'s damage; a row without Burn lays none', () => {
      const b = bed(r, QUIVER);
      const target = lineOf(b, extraDeg(b, 0)).at(-1)!;
      ride(b, whole(b));
      expect(direct(b, target).map((h) => h.amount.toFixed(DIGITS))).toEqual([(b.damage * b.share).toFixed(DIGITS)]);
      const burn = target.status['burn'] as { shots: { basis: number }[] } | undefined;
      if (!b.burns) {
        expect(burn).toBeUndefined();
        return;
      }
      expect(burn!.shots.length).toBe(1);
      expect(burn!.shots[0]!.basis).toBeCloseTo(b.damage * b.share, DIGITS);
    });
  });

  describe(`the Quiver, ${r.label} (BALANCE-build.md l.24, l.38; BALANCE-weapons.md l.395, l.405)`, () => {
    for (const build of [NONE, QUIVER, SPEED]) {
      it(`l.395, the hatchets in flight at once, ${build.name}, AS THE ROWS GIVE IT: a volley is the row's count and the Quiver's extras, and as many volleys are in flight as the flight's ticks hold periods`, () => {
        const b = bed(r, build);
        const log = ride(b, WATCH * b.gap + whole(b));
        const first = [...paths(log, b.wind).values()];
        expect(first.length).toBe(b.own + b.extras);
        const inAir = Math.max(...first.map((p) => p.length));
        const most = Math.max(...log.map((t) => t.flown.length));
        expect(most).toBe((b.own + b.extras) * Math.ceil(inAir / b.gap));
      });
    }

    it('BALANCE-build.md l.24, `quiver_extra_same_target_cap`, a volley at a time: of three bodies on the knight\'s place the two older take the cap of the Quiver\'s hits in every volley, and a Quiver\'s hatchet that passes both by on a tick hits the third on that tick', () => {
      const b = bed(r, QUIVER);
      const cap = settingNumber('quiver_extra_same_target_cap');
      const at = { ...b.fx.state.rider.pos };
      const [first, second, third] = [foeAt(b, at), foeAt(b, at), foeAt(b, at)];
      // The premise: an own hatchet's hits end on the two older bodies, and the extras have a hit left for the third.
      expect(rowSetting('w_hatchets_pierce', r) + 1).toBe([first, second].length);
      expect(b.extras * b.each).toBeGreaterThan([first, second].length * cap);
      const shared = (e: Enemy) => direct(b, e).filter((h) => Math.abs(h.amount - b.damage * b.share) < b.damage * FINE);
      const full = (e: Enemy) => direct(b, e).filter((h) => Math.abs(h.amount - b.damage) < b.damage * FINE);
      for (let n = 0; n < WATCH; n++) {
        ride(b, b.gap);
        for (const e of [first!, second!]) {
          expect(shared(e).length, `volley ${n}`).toBe((n + 1) * cap);
          expect(full(e).length, `volley ${n}`).toBe((n + 1) * b.own);
        }
        expect(shared(third!).length, `volley ${n}`).toBeGreaterThanOrEqual(n + 1);
        expect(shared(third!).length, `volley ${n}`).toBeLessThanOrEqual((n + 1) * cap);
        expect(full(third!).length, `volley ${n}`).toBe(0);
        expect(shared(third!).at(-1)!.tick, `volley ${n}`).toBe(n * b.gap + b.wind);
      }
    });
  });

  it(`${r.label}, l.405, Duration does nothing: with the Reliquary at its last rank the hatchets, the bursts, the beats and the hits of ${WATCH} volleys are those of a build without it, tick for tick`, () => {
    const seen = (build: Build) => {
      const b = bed(r, build);
      for (let i = 0; i < b.each; i++) foe(b, ownDeg(b, 0), range * NEAR + (i * (range * FAR - range * NEAR)) / b.each);
      const log = ride(b, WATCH * b.gap);
      return { log: log.map((t) => ({ ...t, flown: t.flown.map((h) => ({ ...h, id: 0 })) })), hits: b.fx.hits.map((h) => [h.tick, h.enemyId, h.kind, h.amount]) };
    };
    const none = seen(NONE);
    expect(none.hits.length).toBeGreaterThan(0);
    expect(seen(RELIQUARY)).toEqual(none);
  });

  if (r.form === 'evolved') {
    describe(`the burst of the evolved row, ${r.label} (BALANCE-weapons.md l.379, l.388, l.393, l.395, l.405; SOUND.md l.290)`, () => {
      for (const build of [NONE, AREA]) {
        it(`l.393 and l.379, where and when, ${build.name}: a hatchet that passed a lone body bursts on the tick it ends: one circle of \`w_hatchets_burst_radius_L_evolved\` by the build's Area on that body's place, shown that tick alone, and the beat \`burst\` said there once`, () => {
          const b = bed(r, build);
          const deg = ownDeg(b, 0);
          const body = foe(b, deg, range * NEAR);
          const log = ride(b, whole(b));
          const ends = pathAt(b, log, b.wind, deg).at(-1)!.until;
          for (const t of log) {
            const said = t.said.filter((s) => s.beat === 'burst');
            expect(t.rings.length, `tick ${t.n}`).toBe(t.n === ends ? 1 : 0);
            expect(said.length, `tick ${t.n}`).toBe(t.n === ends ? 1 : 0);
            for (const g of t.rings) {
              expect(apart(g, body.pos)).toBeCloseTo(0, DIGITS);
              expect(g.r).toBeCloseTo(b.burst, DIGITS);
              expect([g.from, g.until]).toEqual([ends, ends]);
            }
            for (const s of said) expect(apart(s.pos, body.pos)).toBeCloseTo(0, DIGITS);
          }
          expect(direct(b, body).length).toBe(1);
        });

        it(`l.393 and l.388, who and how much, Area scales it (l.405), ${build.name}: the body last hit and a body a hair inside the burst's radius of it each take \`w_hatchets_burst_share_evolved\` of the hatchet's damage, once; a body a hair outside takes nothing`, () => {
          const b = bed(r, build);
          const deg = ownDeg(b, 0);
          const body = foe(b, deg, range * NEAR);
          const inside = foe(b, deg, range * NEAR, b.burst * (1 - HAIR));
          const outside = foe(b, deg, range * NEAR, b.burst * (1 + HAIR));
          ride(b, whole(b));
          expect(b.burst * (1 - HAIR)).toBeGreaterThan(b.radius * (1 + HAIR));
          for (const e of [body, inside]) expect(area(b, e).map((h) => h.amount.toFixed(DIGITS))).toEqual([(b.damage * b.burstShare).toFixed(DIGITS)]);
          expect(direct(b, inside).length).toBe(0);
          expect(b.fx.hits.filter((h) => h.enemyId === outside.id).length).toBe(0);
        });
      }

      it('the bodies of one burst go nearest first (as built): of two bodies in a burst the body it stands on is hit before an older body beside it', () => {
        const b = bed(r);
        const deg = ownDeg(b, 0);
        const beside = foe(b, deg, range * NEAR, b.burst * (1 - HAIR));
        const body = foe(b, deg, range * NEAR);
        ride(b, whole(b));
        expect(b.fx.hits.filter((h) => h.kind === 'area').map((h) => h.enemyId)).toEqual([body.id, beside.id]);
      });

      it('the burst of a Quiver\'s hatchet (BALANCE-build.md l.24): a body that only a Quiver\'s hatchet meets takes `quiver_extra_hit_share` of the damage of the hatchet, and of the burst that share of the burst\'s share', () => {
        const b = bed(r, QUIVER);
        const body = foe(b, extraDeg(b, 0), range * NEAR);
        ride(b, whole(b));
        expect(direct(b, body).map((h) => h.amount.toFixed(DIGITS))).toEqual([(b.damage * b.share).toFixed(DIGITS)]);
        expect(area(b, body).map((h) => h.amount.toFixed(DIGITS))).toEqual([(b.damage * b.share * b.burstShare).toFixed(DIGITS)]);
      });

      for (const build of [NONE, QUIVER]) {
        it(`l.379 and SOUND.md l.290, each hatchet that has hit bursts, ${build.name}, AS THE ROWS GIVE IT (l.395 names "up to 3 bursts"): with a lone body on every line of the volley, as many bursts are shown on the tick the volley ends as the volley has hatchets, one on each body; a hatchet that met nothing bursts nowhere`, () => {
          const b = bed(r, build);
          const bodies = volleyDeg(b).map((deg) => foe(b, deg, range * NEAR));
          const log = ride(b, whole(b));
          const rings = log.flatMap((t) => t.rings);
          expect(rings.length).toBe(b.own + b.extras);
          expect(new Set(rings.map((g) => g.from)).size).toBe(1);
          for (const e of bodies) expect(rings.filter((g) => apart(g, e.pos) < b.radius * FINE).length).toBe(1);
          const empty = bed(r, build);
          expect(ride(empty, whole(empty)).flatMap((t) => t.rings).length).toBe(0);
        });
      }

      it('a breakable prop in a burst is given to the field on the burst\'s tick, one a hair past the burst is not (as built: cinder_hatchets.ts, strikeProps)', () => {
        const given: number[] = [];
        const field: FieldModule = {
          ...stubField,
          hitProp(_state, _ctx, id) {
            given.push(id);
            return true;
          },
        };
        const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field } }), r);
        const deg = ownDeg(b, 0);
        foe(b, deg, range * NEAR);
        const prop = (p: Vec): number => {
          const id = b.fx.state.nextId.prop++;
          b.fx.state.field.props.push({ id, pos: { x: p.x, y: p.y }, kind: 'standard', hp: 1, radius: 0 });
          return id;
        };
        const inside = prop(place(b, deg, range * NEAR, b.burst * (1 - HAIR)));
        const past = prop(place(b, deg, range * NEAR, b.burst * (1 + HAIR)));
        const log = ride(b, b.wind + 1);
        const ends = b.wind + b.air - 1;
        log.push(...ride(b, ends - b.wind - 1));
        expect(given).toEqual([]);
        log.push(...ride(b, SPARE + 1));
        expect(log.flatMap((t) => t.rings).length).toBe(1);
        expect(given).toContain(inside);
        expect(given).not.toContain(past);
      });

      it(`l.407, the evolved play change, at the distance the line names: a body with no size anywhere across the fan at that distance, tried at ${BETWEEN} bearings to each spacing, is hit by a hatchet of every volley`, () => {
        const model = bed(r);
        const at = wallL();
        expect(at).toBeLessThan(range);
        const tries = BETWEEN * (model.own - 1);
        for (let j = 0; j <= tries; j++) {
          const b = bed(r);
          const body = foe(b, b.fan / 2 - (j * b.spacing) / BETWEEN, at);
          ride(b, whole(b));
          expect(direct(b, body).length, `bearing ${j} of ${tries}`).toBeGreaterThan(0);
        }
      });
    });
  }
}
