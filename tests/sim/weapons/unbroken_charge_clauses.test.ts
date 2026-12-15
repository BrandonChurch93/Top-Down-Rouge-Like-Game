// THE CLAUSES OF THE PLAN'S LINES OF THE FUSION src/sim/weapons/unbroken_charge.ts, EACH HELD HERE BY A TEST OF
// ITS OWN WHERE NO TEST SEEN HELD IT. Tests alone: no line of src is changed. Found by changing
// unbroken_charge.ts a line at a time (160 changes of l.23 to l.159) and running 35 light files that name the
// weapon or ride every weapon, then 8 more: where a changed line stayed green, its clause had no test seen, and
// has one here. tests/sim/weapons/fusions.test.ts (the check's columns, one wave an attack, Smite and the far
// share, the block), charge_armed.test.ts (the armed shape on the bed's own way) and contract3.test.ts (the
// jab's lane, the beats' names, the wind-ups) hold the rest and are not said again. The plan by file and line
// (the words stand in the plan):
//   game-plan/BALANCE-weapons.md l.1097 to l.1102 (the fusion): l.1099 (what it keeps of each parent), l.1100
//     (one wave an attack that hits; the block while couched, `f_unbroken_block_every_s`), l.1101 (the aim; the
//     couched lane, the far share past `f_unbroken_far_past_L`, pierce all).
//   l.193 (the couch: riding straight, `w_lance_couch_turn_deg`, "When a couched thrust fires, the couch clock
//     starts again"); l.125 (the Lance's timings: the jab's columns, the couched thrust's words); l.133 (the
//     Bulwark's wave: `w_bulwark_windup_s`, `w_bulwark_hit_s`); l.79 `weapon_anim_scale_rule`.
//   game-plan/BALANCE-build.md l.35 (the period), l.36 (Area: each length, and the hold of a radius round the
//     knight).
//   game-plan/SOUND.md l.277 to l.279 (the Lance's beats), l.346 (the fusion's).
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of unbroken_charge.ts, none of
// them the plan's own words): the far share's limit is scaled by Area with the lane (l.94, l.95); the wave
// takes the Bulwark's wind-up and hit span from the tick of the attack's first hit (l.112, l.117); the shield's
// ride clock (l.17 to l.27) and that its two clocks are not shortened by Attack speed (l.150); the lane's props
// and the wave's (l.100, l.136); who a jab takes where more bodies stand in its lane than it pierces (l.99).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). One
// block lays a rate by hand past every build (the period at `cooldown_min_s`) and says so: it is about l.79,
// which no build of the data reaches on this weapon. One test lays the window by hand and says so: it is about
// the hold of BALANCE-build.md l.36, which the bed's window does not reach. Every loop is a count of ticks,
// attacks, bodies or builds. No number of the game is typed: every time, length and count is read from the
// data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, RiderHit, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, fusionRow, ridden, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'unbroken_charge';
const r = fusionRow(ID);
/** The Lance's last rank: what the fusion's row does not set is the Lance's (unbroken_charge.ts l.74, l.75). */
const lanceLast = checkRows('knight_lance').filter((x) => x.form === 'base').at(-1)!;

/** The test's own nudge either side of a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
/** The attacks a ride is watched for. The test's own count. */
const WATCH = 3;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** A few ticks past a thing's reckoned tick. The test's own. */
const SPARE = 2;
const HALF = 1 / 2;
/** How far from the field's own start the knight is laid, in lengths of the jab. The test's own. */
const FAR = 4;
/** A prop that is a point. The test's own. */
const POINT = 0;
/** A turn inside the couch's angle, a share of it: two of them pass the angle. The test's own. */
const TURN = 3 / 5;
/** A turn past the couch's angle, a share of it. The test's own. */
const PAST = 6 / 5;
/** Two ways that are not the bed's own way forward: units, no number of the game. */
const WAYS: Vec[] = [{ x: 0, y: 1 }, { x: 0, y: -1 }];

interface Build { name: string; most: Most[] }
const NONE: Build = { name: 'no gain of the build', most: [] };
const SPEED: Build = { name: 'the most Attack speed a build holds', most: ['speed'] };
const AREA: Build = { name: 'the most Area a build holds', most: ['area'] };

/** A hit window in ticks from an attack's start: it opens on `wind` and `end` is the first tick past it. */
interface Times { wind: number; end: number }
interface Bed {
  fx: WeaponFixture;
  /** The ticks from one attack's start to the next (BALANCE-build.md l.35), and the seconds. */
  gap: number;
  period: number;
  /** The ticks of the couch (l.1099) and of the block's clock (l.1100). */
  couch: number;
  every: number;
  /** The jab's and the couched thrust's windows (l.125, l.79). */
  jab: Times;
  thrust: Times;
  /** Half the lane's width, the jab's length, the couched reach and the far share's limit under the build (BALANCE-build.md l.36). */
  half: number;
  jabLength: number;
  couchLength: number;
  near: number;
  /** The wave: its radius under the build and the hold, the ticks of its wind-up and of its hit span (l.133). */
  radius: number;
  waveWind: number;
  waveSpan: number;
  /** The hits of the build and the wave's push. */
  jabDamage: number;
  couchDamage: number;
  waveDamage: number;
  push: number;
}

/** What the plan gives a build: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), settingNumber('f_unbroken_cooldown_s') / d.attackRateMult);
  const scaleOf = (end: number): number => (period < end ? period / end : 1);
  const windup = settingNumber('w_lance_windup_s');
  const jabScale = scaleOf(settingNumber('w_lance_anim_s'));
  const thrustScale = scaleOf(proseNumber('w_lance_couched_end_s'));
  const authored = settingNumber('f_unbroken_wave_radius_L');
  const window = fx.state.view.base;
  // BALANCE-build.md l.36: the Area's length, held to the larger of the row's radius and the window's share.
  const hold = Math.max(authored, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  return {
    fx,
    gap: fx.ctx.ticks(period),
    period,
    couch: fx.ctx.ticks(settingNumber('f_unbroken_couch_s')),
    every: fx.ctx.ticks(settingNumber('f_unbroken_block_every_s')),
    jab: { wind: fx.ctx.ticks(windup * jabScale), end: fx.ctx.ticks((windup + settingNumber('w_lance_hit_s')) * jabScale) },
    thrust: { wind: fx.ctx.ticks(proseNumber('w_lance_couched_hit_from_s') * thrustScale), end: fx.ctx.ticks(proseNumber('w_lance_couched_hit_to_s') * thrustScale) },
    half: (settingNumber('w_lance_lane_width_L') * d.areaMult) / 2,
    jabLength: rowSetting('w_lance_jab_length_L', lanceLast) * d.areaMult,
    couchLength: settingNumber('f_unbroken_couch_length_L') * d.areaMult,
    near: proseNumber('f_unbroken_far_past_L') * d.areaMult,
    radius: Math.min(authored * d.areaMult, hold),
    waveWind: fx.ctx.ticks(settingNumber('w_bulwark_windup_s')),
    waveSpan: fx.ctx.ticks(settingNumber('w_bulwark_hit_s')),
    jabDamage: settingNumber('f_unbroken_jab_damage') * d.damageMult,
    couchDamage: settingNumber('f_unbroken_couch_damage') * d.damageMult,
    waveDamage: settingNumber('f_unbroken_wave_damage') * d.damageMult,
    push: settingNumber('f_unbroken_wave_push_L'),
  };
}

const bed = (build: Build = NONE): Bed => laid(builtMost(ID, r, ...build.most));
/** A rate laid by hand: the row's cooldown over `cooldown_min_s`. No build of the game holds it. */
const fastRate = (): number => settingNumber('f_unbroken_cooldown_s') / settingNumber('cooldown_min_s');
function fast(): Bed {
  const fx = weaponFixture(ID, r.rank, r.form);
  fx.state.build.derived.attackRateMult = fastRate();
  return laid(fx);
}

interface Said { beat: string; pos: Vec }
interface Seen { n: number; at: Vec; said: Said[]; shapes: WeaponShape[]; hits: Landed[] }

/**
 * Rides `ticks` ticks, `each(n)` before tick n's fire: of every tick the knight's place when the weapons
 * fired, the beats the weapon said, the shapes it shows and the hits that landed.
 */
function ride(b: Bed, ticks: number, each?: (n: number) => void): Seen[] {
  const out: Seen[] = [];
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    each?.(n);
    const at = { x: b.fx.state.rider.pos.x, y: b.fx.state.rider.pos.y };
    const before = b.fx.hits.length;
    run(b.fx, 1);
    const said: Said[] = [];
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) said.push({ beat: e.beat, pos: { x: e.pos.x, y: e.pos.y } });
    out.push({ n, at, said, shapes: b.fx.state.shapes.filter((s) => s.weapon === ID).map((s) => ({ ...s, shape: { ...s.shape } })), hits: b.fx.hits.slice(before) });
  }
  return out;
}

/** The knight rides one step along his way forward, every body with him (helper.ts, rideStraight). */
const straight = (b: Bed) => (): void => rideStraight(b.fx);
/** The knight rides one step along a way laid by the test's hand (helper.ts, ridden), every body with him. */
function along(b: Bed, way: Vec): void {
  ridden(b.fx, way.x, way.y);
  rideStraight(b.fx);
}
/** Half a turn in degrees: the unit, no number of the game. */
const HALF_TURN_DEG = 180;
/** A way turned from `base` by a share of the couch's angle (l.193, `w_lance_couch_turn_deg`). */
function turned(base: Vec, share: number): Vec {
  const a = (share * settingNumber('w_lance_couch_turn_deg') * Math.PI) / HALF_TURN_DEG;
  return { x: base.x * Math.cos(a) - base.y * Math.sin(a), y: base.x * Math.sin(a) + base.y * Math.cos(a) };
}

/** The knight laid off the field's own start, by the test's hand, standing. */
function away(b: Bed): Vec {
  const rider = b.fx.state.rider;
  rider.pos.x += b.jabLength * HALF;
  rider.pos.y -= b.jabLength * FAR;
  rider.prev = { ...rider.pos };
  return { ...rider.pos };
}

const ticksOf = (seen: Seen[], beat: string): number[] => seen.filter((t) => t.said.some((s) => s.beat === beat)).map((t) => t.n);
const capsules = (t: Seen, phase: WeaponShape['phase']): WeaponShape[] => t.shapes.filter((s) => s.shape.kind === 'capsule' && s.phase === phase);
const circles = (t: Seen, phase: WeaponShape['phase']): WeaponShape[] => t.shapes.filter((s) => s.shape.kind === 'circle' && s.phase === phase);
/** The thrusts' hits on a body (direct) and the wave's (area). */
const direct = (b: Bed, e: Enemy): Landed[] => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'direct');
const area = (b: Bed, e: Enemy): Landed[] => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'area');
const life = (s: { from: number; until: number }): string => `${s.from} to ${s.until}`;
const blow = (b: Bed): RiderHit => ({ class: 'Hit', raw: b.fx.state.rider.maxHp, attack: 'contact', from: -1, contact: true });
const blocks = (b: Bed): boolean => weapons.block?.(b.fx.state, b.fx.ctx, blow(b)) === true;

/** That a capsule shown lies from a place along a way for a length, with a half width. */
function lies(s: WeaponShape, at: Vec, way: Vec, length: number, half: number, note: string): void {
  expect(s.shape.kind, note).toBe('capsule');
  if (s.shape.kind !== 'capsule') return;
  expect(s.shape.x0, note).toBeCloseTo(at.x, DIGITS);
  expect(s.shape.y0, note).toBeCloseTo(at.y, DIGITS);
  expect(s.shape.x1, note).toBeCloseTo(at.x + way.x * length, DIGITS);
  expect(s.shape.y1, note).toBeCloseTo(at.y + way.y * length, DIGITS);
  expect(s.shape.r, note).toBeCloseTo(half, DIGITS);
}
/** That a circle shown lies round a place with a radius. */
function rounds(s: WeaponShape, at: Vec, radius: number, note: string): void {
  expect(s.shape.kind, note).toBe('circle');
  if (s.shape.kind !== 'circle') return;
  expect(s.shape.x, note).toBeCloseTo(at.x, DIGITS);
  expect(s.shape.y, note).toBeCloseTo(at.y, DIGITS);
  expect(s.shape.r, note).toBeCloseTo(radius, DIGITS);
}

/** A prop given to the field: its id, the weapon it is given under, the tick. */
interface Given { id: number; by: string; tick: number }
/** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
function fieldOf(given: Given[]): FieldModule {
  return {
    ...stubField,
    hitProp(state, _ctx, id, by) {
      given.push({ id, by, tick: state.clock.tick });
      return true;
    },
  };
}
/** A point prop laid at an offset from the knight. */
function prop(b: Bed, dx: number, dy: number): number {
  const id = b.fx.state.nextId.prop++;
  const at = b.fx.state.rider.pos;
  b.fx.state.field.props.push({ id, pos: { x: at.x + dx, y: at.y + dy }, kind: 'standard', hp: 1, radius: POINT });
  return id;
}

describe('unbroken_charge.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  for (const build of [NONE, SPEED, AREA]) {
    it(`${build.name}: the period is no shorter than the jab's end or the couched thrust's (no build reaches BALANCE-weapons.md l.79); the couch fills inside one period; a wave ends before the next attack starts; the two thrusts' wind-ups differ in ticks`, () => {
      const b = bed(build);
      expect(b.period).toBeGreaterThanOrEqual(settingNumber('w_lance_anim_s'));
      expect(b.period).toBeGreaterThanOrEqual(proseNumber('w_lance_couched_end_s'));
      expect(b.couch + SPARE).toBeLessThan(b.gap);
      expect(Math.max(b.jab.wind, b.thrust.wind) + b.waveWind + b.waveSpan + SPARE).toBeLessThan(b.gap);
      expect(b.jab.wind).not.toBe(b.thrust.wind);
      expect(b.jab.wind).toBeLessThan(b.jab.end);
      expect(b.thrust.wind).toBeLessThan(b.thrust.end);
    });
  }

  it('the bed\'s own way forward lies along x; the jab\'s reach ends before a place midway between the wave\'s radius and the far share\'s limit, that limit before the couched reach, each by more than a hair; the wave is longer than the jab and ends before the far share\'s limit', () => {
    for (const build of [NONE, AREA]) {
      const b = bed(build);
      const way = forward(b.fx);
      expect(Math.abs(way.x)).toBe(1);
      expect(way.y).toBe(0);
      // The lane ends in a round of its half width (frame.ts, inCapsule): the jab's reach along its line is its length and that half.
      expect((b.jabLength + b.half) * (1 + HAIR)).toBeLessThan((b.radius + b.near) * HALF);
      expect((b.radius + b.near) * HALF).toBeLessThan(b.near * (1 - HAIR));
      expect(b.near * (1 + HAIR)).toBeLessThan(b.couchLength);
      expect(b.jabLength).toBeLessThan(b.radius);
      expect(b.radius * (1 + HAIR)).toBeLessThan(b.near * (1 - HAIR));
      expect(b.half * (1 + HAIR)).toBeLessThan(b.radius * HALF);
    }
    expect(bed(AREA).fx.state.build.derived.areaMult).toBeGreaterThan(1);
    // Under the most Area each limit lies past where it lies under none, by more than a hair.
    expect(bed(AREA).jabLength * (1 - HAIR)).toBeGreaterThan(bed().jabLength);
    expect(bed(AREA).half * (1 - HAIR)).toBeGreaterThan(bed().half);
    expect(bed(AREA).near * (1 - HAIR)).toBeGreaterThan(bed().near);
    expect(bed(AREA).radius * (1 - HAIR)).toBeGreaterThan(bed().radius);
  });

  it('the rate laid by hand gives the period `cooldown_min_s`, under both thrusts\' ends: each window is shorter than the row\'s and still has a wind-up and a live tick; the wave of one attack is not over when the next lands; no build of the data reaches it', () => {
    const b = fast();
    const slow = bed();
    expect(b.period).toBe(settingNumber('cooldown_min_s'));
    expect(b.period).toBeLessThan(settingNumber('w_lance_anim_s'));
    expect(b.period).toBeLessThan(proseNumber('w_lance_couched_end_s'));
    for (const [quick, whole] of [[b.jab, slow.jab], [b.thrust, slow.thrust]] as const) {
      expect(quick.wind).toBeGreaterThan(0);
      expect(quick.wind).toBeLessThan(quick.end);
      expect(quick.wind).toBeLessThan(whole.wind);
      expect(quick.end).toBeLessThan(whole.end);
      expect(quick.end).toBeLessThanOrEqual(b.gap);
    }
    expect(b.gap).toBeLessThan(b.waveWind + b.waveSpan);
    expect(b.couch).toBeGreaterThan(b.gap);
    for (const build of [NONE, SPEED, AREA]) expect(bed(build).fx.state.build.derived.attackRateMult).toBeLessThan(fastRate());
  });

  it('a turn of the test inside the couch\'s angle is under it and two of them are past it; a turn past it is past it; the jab pierces, so that one body more than it takes is a count of the data', () => {
    expect(TURN).toBeLessThan(1);
    expect(TURN + TURN).toBeGreaterThan(1);
    expect(PAST).toBeGreaterThan(1);
    expect(1 + settingNumber('w_lance_jab_pierce')).toBeGreaterThan(0);
  });
});

describe('unbroken_charge.ts: the place of each beat (game-plan/SOUND.md l.277 to l.279, l.346; unbroken_charge.ts l.39, l.43, l.116, l.158)', () => {
  it('standing, the knight laid off the field\'s start: `fire` on each attack\'s first tick and `land` on the tick of its first hit, once an attack, each at the knight\'s place', () => {
    const b = bed();
    const at = away(b);
    const way = forward(b.fx);
    still(b.fx, way.x * b.jabLength * HALF, 0);
    const seen = ride(b, b.gap * WATCH);
    const starts = Array.from({ length: WATCH }, (_, k) => k * b.gap);
    expect(ticksOf(seen, 'fire')).toEqual(starts);
    expect(ticksOf(seen, 'land')).toEqual(starts.map((s) => s + b.jab.wind));
    const said = seen.flatMap((t) => t.said);
    expect(said.map((s) => s.beat).sort()).toEqual([...starts.map(() => 'fire'), ...starts.map(() => 'land')]);
    for (const s of said) expect(s.pos, s.beat).toEqual(at);
  });

  it('riding: `couched` on the tick the couch fills, `couchedThrust` on the first tick of the attack that starts couched and `land` on the tick of its first hit, each at the knight\'s place of its own tick', () => {
    const b = bed();
    away(b);
    const way = forward(b.fx);
    still(b.fx, way.x * b.jabLength * HALF, 0);
    const seen = ride(b, b.gap + b.thrust.wind + SPARE, straight(b));
    expect(ticksOf(seen, 'fire')).toEqual([0]);
    expect(ticksOf(seen, 'couched')).toEqual([b.couch]);
    expect(ticksOf(seen, 'couchedThrust')).toEqual([b.gap]);
    expect(ticksOf(seen, 'land')).toEqual([b.jab.wind, b.gap + b.thrust.wind]);
    // The knight rode on between the beats: a beat left at an earlier place would show.
    expect(seen.at(-1)!.at.x).not.toBe(seen[0]!.at.x);
    for (const t of seen) for (const s of t.said) expect(s.pos, `${s.beat} on tick ${t.n}`).toEqual(t.at);
  });

  it('riding, couched: the beat `block` of a hit the shield turns is at the knight\'s place', () => {
    const b = bed();
    away(b);
    ride(b, b.couch, straight(b));
    b.fx.ctx.takeEvents();
    expect(blocks(b)).toBe(true);
    const said = b.fx.ctx.takeEvents().flatMap((e) => (e.type === 'weaponFired' && e.weapon === ID ? [{ beat: e.beat, pos: e.pos }] : []));
    expect(said).toEqual([{ beat: 'block', pos: { ...b.fx.state.rider.pos } }]);
  });
});

describe('unbroken_charge.ts: the lance\'s lane (BALANCE-weapons.md l.1099, l.1101, l.125; BALANCE-build.md l.36)', () => {
  it('unbroken_charge.ts l.81, l.99, standing, the knight laid off the field\'s start: the wind-up\'s shape and the lane lie from the knight\'s place along his way, and a body in the lane of the knight\'s place takes the jab on the first tick of its window, a direct hit from his place', () => {
    const b = bed();
    const at = away(b);
    const way = forward(b.fx);
    const foe = still(b.fx, way.x * b.jabLength * HALF, 0);
    const seen = ride(b, b.jab.end + SPARE);
    for (const t of seen) {
      const tells = capsules(t, 'tell');
      const lanes = capsules(t, 'live');
      expect(tells.length, `tick ${t.n}`).toBe(t.n < b.jab.wind ? 1 : 0);
      expect(lanes.length, `tick ${t.n}`).toBe(t.n >= b.jab.wind && t.n < b.jab.end ? 1 : 0);
      for (const s of [...tells, ...lanes]) lies(s, at, way, b.jabLength, b.half, `tick ${t.n}`);
    }
    expect(direct(b, foe).map((h) => h.tick)).toEqual([b.jab.wind]);
    expect(direct(b, foe)[0]!.from).toEqual(at);
    expect(direct(b, foe)[0]!.amount).toBeCloseTo(b.jabDamage, DIGITS);
  });

  for (const build of [NONE, AREA]) {
    it(`BALANCE-build.md l.36 and unbroken_charge.ts l.79, l.80, l.99, ${build.name}: the jab's lane is the Lance's last jab length long and half its lane's width to each side under the build, and ends in a round of that half width (frame.ts, inCapsule): a body a hair inside its end or its side is hit, a body a hair past either on no tick; the wind-up's shape and the lane have that length and that half width`, () => {
      const ends = bed(build);
      const way = forward(ends.fx);
      const inEnd = still(ends.fx, way.x * (ends.jabLength + ends.half) * (1 - HAIR), 0);
      const pastEnd = still(ends.fx, way.x * (ends.jabLength + ends.half) * (1 + HAIR), 0);
      const seen = ride(ends, ends.gap);
      expect(direct(ends, inEnd).map((h) => h.tick)).toEqual([ends.jab.wind]);
      expect(direct(ends, pastEnd)).toEqual([]);
      const shown = seen.flatMap((t) => [...capsules(t, 'tell'), ...capsules(t, 'live')]);
      expect(shown.length).toBe(ends.jab.end);
      for (const s of shown) lies(s, seen[0]!.at, way, ends.jabLength, ends.half, life(s));

      const sides = bed(build);
      const inSide = still(sides.fx, way.x * sides.jabLength * HALF, sides.half * (1 - HAIR));
      const pastSide = still(sides.fx, way.x * sides.jabLength * HALF, -sides.half * (1 + HAIR));
      ride(sides, sides.gap);
      expect(direct(sides, inSide).map((h) => h.tick)).toEqual([sides.jab.wind]);
      expect(direct(sides, pastSide)).toEqual([]);
    });
  }

  it(`BALANCE-weapons.md l.1099 ("jab") and unbroken_charge.ts l.99, l.101, l.103, as built: with one body more in the jab's lane than \`w_lance_jab_pierce\` and one, laid the farthest first, each of ${WATCH} jabs takes the nearest of them, the nearer first, and the farthest takes no jab`, () => {
    const b = bed();
    const way = forward(b.fx);
    const takes = 1 + settingNumber('w_lance_jab_pierce');
    const count = takes + 1;
    // The farthest is laid first: the order of the hits is by nearness, not by age.
    const foes: Enemy[] = [];
    for (let i = count; i >= 1; i--) foes.push(still(b.fx, (way.x * b.jabLength * i) / (count + 1), 0));
    const nearestFirst = [...foes].reverse();
    const seen = ride(b, b.gap * WATCH);
    for (let k = 0; k < WATCH; k++) {
      const jabs = seen[k * b.gap + b.jab.wind]!.hits.filter((h) => h.kind === 'direct');
      expect(jabs.map((h) => h.enemyId), `jab ${k}`).toEqual(nearestFirst.slice(0, takes).map((e) => e.id));
    }
    expect(b.fx.hits.filter((h) => h.kind === 'direct').length).toBe(takes * WATCH);
    expect(direct(b, nearestFirst.at(-1)!)).toEqual([]);
  });

  it('BALANCE-weapons.md l.125 (the couched thrust\'s words) and unbroken_charge.ts l.77, l.91, l.98, riding: the couched thrust tells from its first tick to the tick before its window opens and its lane is live for its window, each a shape of that life at the knight\'s place of the tick, the couched reach long; a body in it takes the couched hit on the window\'s first tick', () => {
    const b = bed();
    const way = forward(b.fx);
    const foe = still(b.fx, way.x * (b.radius + b.near) * HALF, 0);
    const seen = ride(b, b.gap + b.thrust.end + SPARE, straight(b));
    expect(ticksOf(seen, 'couchedThrust')).toEqual([b.gap]);
    for (const t of seen.filter((x) => x.n >= b.gap)) {
      const k = t.n - b.gap;
      const tells = capsules(t, 'tell');
      const lanes = capsules(t, 'live');
      expect(tells.map(life), `tick ${t.n}`).toEqual(k < b.thrust.wind ? [`${b.gap} to ${b.gap + b.thrust.wind - 1}`] : []);
      expect(lanes.map(life), `tick ${t.n}`).toEqual(k >= b.thrust.wind && k < b.thrust.end ? [`${b.gap + b.thrust.wind} to ${b.gap + b.thrust.end - 1}`] : []);
      for (const s of [...tells, ...lanes]) lies(s, t.at, way, b.couchLength, b.half, `tick ${t.n}`);
    }
    expect(direct(b, foe).map((h) => h.tick)).toEqual([b.gap + b.thrust.wind]);
    expect(direct(b, foe)[0]!.amount).toBeCloseTo(b.couchDamage, DIGITS);
  });

  // The lead's row of Dec 14, 2026, 3:47 AM MT (kp173), on floor reader 9's measure uc67: with the y part of the
  // hitting lane's far end left off (unbroken_charge.ts l.99) no case of this file fell: every body of the
  // thrusts lay on the bed's own way forward, which lies along x. Here the knight rides off that axis.
  it('BALANCE-weapons.md l.1101 ("Aim: Facing for the lance; ... Couched lane ..., half damage past ..., pierce all") and unbroken_charge.ts l.99, as built, riding along each of the two ways that are not the bed\'s own way forward: a body a hair inside the far end of the couched lane, on its line, takes the couched thrust on the first tick of its window, `f_unbroken_far_share` of the couched hit; a body a hair past that end is hit on no tick', () => {
    for (const way of WAYS) {
      const note = `riding along (${way.x}, ${way.y})`;
      const b = bed();
      // The lane ends in a round of its half width (frame.ts, inCapsule): its reach along its line is its length and that half.
      const reach = b.couchLength + b.half;
      expect(reach * (1 - HAIR), `${note}: the place a hair inside the far end lies past the far share's limit`).toBeGreaterThan(b.near);
      const inEnd = still(b.fx, way.x * reach * (1 - HAIR), way.y * reach * (1 - HAIR));
      const pastEnd = still(b.fx, way.x * reach * (1 + HAIR), way.y * reach * (1 + HAIR));
      const seen = ride(b, b.gap + b.thrust.end + SPARE, () => along(b, way));
      expect(ticksOf(seen, 'couchedThrust'), note).toEqual([b.gap]);
      expect(direct(b, inEnd).map((h) => h.tick), note).toEqual([b.gap + b.thrust.wind]);
      expect(direct(b, inEnd)[0]!.amount, note).toBeCloseTo(b.couchDamage * settingNumber('f_unbroken_far_share'), DIGITS);
      expect(direct(b, pastEnd), note).toEqual([]);
    }
  });

  for (const build of [NONE, AREA]) {
    for (const way of WAYS) {
      it(`BALANCE-build.md l.36 and unbroken_charge.ts l.65, l.68, ${build.name}, riding along (${way.x}, ${way.y}): the armed shape lies from the knight along the way he rides, the couched reach long and half the lane's width to each side under the build`, () => {
        const b = bed(build);
        const seen = ride(b, b.couch + SPARE + SPARE, () => along(b, way));
        const armed = seen.filter((t) => capsules(t, 'armed').length > 0);
        expect(armed.map((t) => t.n)).toEqual(seen.filter((t) => t.n >= b.couch).map((t) => t.n));
        expect(armed.length).toBeGreaterThan(SPARE);
        for (const t of armed) {
          expect(capsules(t, 'armed').length, `tick ${t.n}`).toBe(1);
          lies(capsules(t, 'armed')[0]!, t.at, way, b.couchLength, b.half, `tick ${t.n}`);
        }
      });
    }

    it(`BALANCE-weapons.md l.1101 and unbroken_charge.ts l.95, as built, ${build.name}: the far share's limit is \`f_unbroken_far_past_L\` under the build's Area: a body a hair inside it takes the whole couched hit, a body a hair past it \`f_unbroken_far_share\` of it`, () => {
      const b = bed(build);
      const way = forward(b.fx);
      const inside = still(b.fx, way.x * b.near * (1 - HAIR), 0);
      const past = still(b.fx, way.x * b.near * (1 + HAIR), 0);
      ride(b, b.gap + b.thrust.end, straight(b));
      expect(direct(b, inside).map((h) => h.tick)).toEqual([b.gap + b.thrust.wind]);
      expect(direct(b, past).map((h) => h.tick)).toEqual([b.gap + b.thrust.wind]);
      expect(direct(b, inside)[0]!.amount).toBeCloseTo(b.couchDamage, DIGITS);
      expect(direct(b, past)[0]!.amount).toBeCloseTo(b.couchDamage * settingNumber('f_unbroken_far_share'), DIGITS);
    });
  }

  it('BALANCE-weapons.md l.1101 ("half damage past") and unbroken_charge.ts l.107, with the knight laid on the nought of the field by hand after the couched thrust began: a body whose centre is at the limit itself takes the whole couched hit', () => {
    const b = bed();
    const way = forward(b.fx);
    ride(b, b.gap + 1, straight(b));
    expect(b.fx.slot.own['couched']).toBe(true);
    // By the test's hand: the knight stands on the nought of both axes, so that the body's distance is the limit bit for bit.
    const rider = b.fx.state.rider;
    rider.pos = { x: 0, y: 0 };
    rider.prev = { x: 0, y: 0 };
    expect(b.thrust.wind).toBeGreaterThan(0);
    const on = still(b.fx, way.x * b.near, 0);
    const past = still(b.fx, way.x * b.near * (1 + HAIR), 0);
    ride(b, b.thrust.end);
    expect(direct(b, on).map((h) => h.tick)).toEqual([b.gap + b.thrust.wind]);
    expect(direct(b, past).map((h) => h.tick)).toEqual([b.gap + b.thrust.wind]);
    expect(direct(b, on)[0]!.amount).toBeCloseTo(b.couchDamage, DIGITS);
    expect(direct(b, past)[0]!.amount).toBeCloseTo(b.couchDamage * settingNumber('f_unbroken_far_share'), DIGITS);
  });

  it('unbroken_charge.ts l.100, as built, the knight laid off the place he starts at: a prop in the jab\'s lane, near its end or midway on its line, is given to the field under the weapon\'s name on each tick of the jab\'s window and on no other; a prop a hair past the lane\'s end or its side on no tick', () => {
    const given: Given[] = [];
    const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } }));
    away(b);
    const way = forward(b.fx);
    const inLane = prop(b, way.x * b.jabLength * (1 - HAIR), b.half * (1 - HAIR));
    // Midway on the lane's line: the lane lies from the knight's place, not from another place to its end.
    const midLane = prop(b, way.x * b.jabLength * HALF, 0);
    const pastEnd = prop(b, way.x * (b.jabLength + b.half) * (1 + HAIR), 0);
    const pastSide = prop(b, way.x * b.jabLength * HALF, -b.half * (1 + HAIR));
    // No body: the lance hits nothing, so no wave goes out and every prop given is the lane's.
    ride(b, b.gap);
    const window = Array.from({ length: b.jab.end - b.jab.wind }, (_, k) => b.jab.wind + k);
    expect(given.filter((g) => g.id === inLane).map((g) => g.tick)).toEqual(window);
    expect(given.filter((g) => g.id === midLane).map((g) => g.tick)).toEqual(window);
    expect(given.every((g) => g.by === ID)).toBe(true);
    expect(given.filter((g) => g.id === pastEnd || g.id === pastSide)).toEqual([]);
  });
});

describe('unbroken_charge.ts: the couch clock (BALANCE-weapons.md l.193, l.1099)', () => {
  it('unbroken_charge.ts l.47: a jab does not start the couch clock again: the knight stands, then rides from fewer ticks than the couch before the second attack; that attack is a jab, and `couched` is said the couch\'s ticks after he began to ride', () => {
    const b = bed();
    const from = b.gap - Math.floor(b.couch * HALF);
    expect(from).toBeGreaterThan(0);
    const seen = ride(b, from + b.couch + SPARE, (n) => { if (n >= from) rideStraight(b.fx); });
    expect(ticksOf(seen, 'fire')).toEqual([0, b.gap]);
    expect(ticksOf(seen, 'couchedThrust')).toEqual([]);
    expect(ticksOf(seen, 'couched')).toEqual([from + b.couch]);
  });

  it('l.193 ("the heading when the couch began", "When a couched thrust fires, the couch clock starts again") and unbroken_charge.ts l.49: the couch a couched thrust starts takes the heading of that tick: after a turn inside the angle before the thrust and a second such turn after it, the two together past the angle, `couched` is said the couch\'s ticks after the thrust', () => {
    const b = bed();
    const base = forward(b.fx);
    const first = b.couch + SPARE;
    const second = b.gap + SPARE;
    expect(first).toBeLessThan(b.gap);
    expect(second).toBeLessThan(b.gap + b.couch);
    const seen = ride(b, b.gap + b.couch + SPARE + SPARE + SPARE, (n) => along(b, turned(base, n < first ? 0 : n < second ? TURN : TURN + TURN)));
    expect(ticksOf(seen, 'couchedThrust')).toEqual([b.gap]);
    expect(ticksOf(seen, 'couched')).toEqual([b.couch, b.gap + b.couch]);
  });
});

describe('unbroken_charge.ts: the shield (BALANCE-weapons.md l.1100; unbroken_charge.ts l.17 to l.27, l.148 to l.160)', () => {
  for (const build of [NONE, SPEED]) {
    it(`l.1100 ("While couched"), l.1099 and unbroken_charge.ts l.154, as built, ${build.name}: a hit one tick before the knight has ridden straight for \`f_unbroken_couch_s\` is not blocked; a hit on the tick he has is`, () => {
      const early = bed(build);
      ride(early, early.couch - 1, straight(early));
      expect(blocks(early)).toBe(false);
      ride(early, 1, straight(early));
      expect(blocks(early)).toBe(true);
    });

    it(`l.1100 \`f_unbroken_block_every_s\` and unbroken_charge.ts l.155, l.156, l.150, as built, ${build.name}: after a block, a hit one tick before the clock's ticks have passed is not blocked; a hit on the tick they have is, and the next not`, () => {
      const b = bed(build);
      ride(b, b.couch, straight(b));
      expect(blocks(b)).toBe(true);
      ride(b, b.every - 1, straight(b));
      expect(blocks(b)).toBe(false);
      ride(b, 1, straight(b));
      expect(blocks(b)).toBe(true);
      expect(blocks(b)).toBe(false);
    });
  }

  it('unbroken_charge.ts l.24 (its PICK at l.18, l.19), as built: a turn past the couch\'s angle starts the shield\'s clock again: a hit one tick before the couch\'s ticks have passed since the turn is not blocked, a hit on the tick they have is', () => {
    const b = bed();
    const base = forward(b.fx);
    const at = b.couch + SPARE;
    // No attack starts couched before the last tick asked: the turn's couch fills before the second attack.
    expect(at + b.couch + 1).toBeLessThan(b.gap);
    const seen = ride(b, at + b.couch - 1, (n) => along(b, turned(base, n < at ? 0 : PAST)));
    // The bed is not empty: the couch filled before the turn, and fills again the couch's ticks after it.
    expect(ticksOf(seen, 'couched')).toEqual([b.couch]);
    expect(b.fx.state.clock.tick).toBe(at + b.couch - 1);
    expect(blocks(b)).toBe(false);
    ride(b, 1, () => along(b, turned(base, PAST)));
    expect(blocks(b)).toBe(true);
    expect(ticksOf(ride(b, 1, () => along(b, turned(base, PAST))), 'couched')).toEqual([at + b.couch]);
  });
});

describe('unbroken_charge.ts: the wave (BALANCE-weapons.md l.1099, l.1100, l.133; BALANCE-build.md l.36)', () => {
  for (const build of [NONE, AREA]) {
    it(`l.133 and unbroken_charge.ts l.117, l.129, l.135, riding, ${build.name}: from the tick of the attack's first hit the wave tells for the ticks of \`w_bulwark_windup_s\`, then is live for the ticks of \`w_bulwark_hit_s\`: on each of those ticks one circle of that life round the knight's place of the tick, of the wave's radius under the build, and none on another tick before the next attack`, () => {
      const b = bed(build);
      const way = forward(b.fx);
      still(b.fx, way.x * b.jabLength * HALF, 0);
      const seen = ride(b, b.gap, straight(b));
      const called = b.jab.wind;
      const hits = called + b.waveWind;
      expect(ticksOf(seen, 'land')).toEqual([called]);
      for (const t of seen) {
        const tells = circles(t, 'tell');
        const waves = circles(t, 'live');
        expect(tells.map(life), `tick ${t.n}`).toEqual(t.n >= called && t.n < hits ? [`${called} to ${hits - 1}`] : []);
        expect(waves.map(life), `tick ${t.n}`).toEqual(t.n >= hits && t.n < hits + b.waveSpan ? [`${hits} to ${hits + b.waveSpan - 1}`] : []);
        for (const s of [...tells, ...waves]) rounds(s, t.at, b.radius, `tick ${t.n}`);
      }
      // The knight rode on while the wave stood: a circle left at an earlier place would show.
      expect(seen[hits + b.waveSpan - 1]!.at.x).not.toBe(seen[called]!.at.x);
    });

    it(`l.1099, l.1100 and unbroken_charge.ts l.132, l.138, l.141, l.142, ${build.name}, the knight laid off the field's start: a body a hair inside the wave's radius under the build takes the wave once, on its first live tick, an area hit from the knight's place, and is asked a push of \`f_unbroken_wave_push_L\` along the line from the knight; a body a hair past the radius takes nothing`, () => {
      const b = bed(build);
      const at = away(b);
      const way = forward(b.fx);
      still(b.fx, way.x * b.jabLength * HALF, 0);
      const inside = WAYS.map((w) => still(b.fx, w.x * b.radius * (1 - HAIR), w.y * b.radius * (1 - HAIR)));
      const past = still(b.fx, -way.x * b.radius * (1 + HAIR), 0);
      ride(b, b.gap);
      const hits = b.jab.wind + b.waveWind;
      inside.forEach((e, i) => {
        expect(area(b, e).map((h) => h.tick), `body ${i}`).toEqual([hits]);
        expect(area(b, e)[0]!.from).toEqual(at);
        expect(area(b, e)[0]!.amount).toBeCloseTo(b.waveDamage, DIGITS);
        expect(direct(b, e)).toEqual([]);
        const asked = e.status['push'] as { x: number; y: number; tick: number };
        expect(asked.x, `body ${i}`).toBeCloseTo(WAYS[i]!.x * b.push, DIGITS);
        expect(asked.y, `body ${i}`).toBeCloseTo(WAYS[i]!.y * b.push, DIGITS);
        expect(asked.tick).toBe(hits);
      });
      expect(b.fx.hits.filter((h) => h.enemyId === past.id)).toEqual([]);
      expect(past.status['push']).toBeUndefined();
    });
  }

  it('BALANCE-build.md l.36 (the hold of a radius round the knight) and unbroken_charge.ts l.129, l.132, the most Area a build holds, with the window laid by hand so that `area_local_short_side_share` of its short side lies between the row\'s radius and that radius under the build: the wave\'s circles and its reach are the hold', () => {
    const fx = builtMost(ID, r, ...AREA.most);
    const authored = settingNumber('f_unbroken_wave_radius_L');
    const sized = authored * fx.state.build.derived.areaMult;
    // By the test's hand: the window made smaller, both sides by one share, so that the hold is midway.
    const window = fx.state.view.base;
    const share = ((authored + sized) * HALF) / (settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
    window.w *= share;
    window.h *= share;
    const b = laid(fx);
    expect(b.radius).toBeGreaterThan(authored * (1 + HAIR));
    expect(b.radius * (1 + HAIR)).toBeLessThan(sized);
    const way = forward(b.fx);
    still(b.fx, way.x * b.jabLength * HALF, 0);
    const inside = still(b.fx, 0, b.radius * (1 - HAIR));
    const past = still(b.fx, 0, -b.radius * (1 + HAIR));
    const seen = ride(b, b.gap);
    const shown = seen.flatMap((t) => [...circles(t, 'tell'), ...circles(t, 'live')]);
    expect(shown.length).toBe(b.waveWind + b.waveSpan);
    for (const s of shown) rounds(s, seen[0]!.at, b.radius, life(s));
    expect(area(b, inside).map((h) => h.tick)).toEqual([b.jab.wind + b.waveWind]);
    expect(b.fx.hits.filter((h) => h.enemyId === past.id)).toEqual([]);
  });

  it('unbroken_charge.ts l.136, as built: a prop a hair inside the wave\'s radius is given to the field under the weapon\'s name on each live tick of the wave and on no other; a prop a hair past it on no tick', () => {
    const given: Given[] = [];
    const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } }));
    away(b);
    const way = forward(b.fx);
    still(b.fx, way.x * b.jabLength * HALF, 0);
    // Behind the knight and beside him: outside the lance's lane, so every tick they are given on is the wave's.
    const inWave = prop(b, -way.x * b.radius * (1 - HAIR), 0);
    const pastWave = prop(b, 0, b.radius * (1 + HAIR));
    ride(b, b.gap);
    const hits = b.jab.wind + b.waveWind;
    expect(given.filter((g) => g.id === inWave).map((g) => g.tick)).toEqual(Array.from({ length: b.waveSpan }, (_, k) => hits + k));
    expect(given.every((g) => g.by === ID)).toBe(true);
    expect(given.filter((g) => g.id === pastWave)).toEqual([]);
  });
});

describe('unbroken_charge.ts: BALANCE-weapons.md l.79 `weapon_anim_scale_rule`, with a rate laid on the bed by hand past every build, so that the period is `cooldown_min_s` (BALANCE-build.md l.35) and under both thrusts\' ends', () => {
  it(`unbroken_charge.ts l.78, l.82, l.93, l.98, standing: each of ${WATCH} jabs tells for the scaled ticks of \`w_lance_windup_s\`, its lane is live to the scaled end of its window, each a shape of that life, and a body in the lane takes the jab on the window's first tick`, () => {
    const b = fast();
    const way = forward(b.fx);
    const foe = still(b.fx, way.x * b.jabLength * HALF, 0);
    const seen = ride(b, b.gap * WATCH);
    const starts = Array.from({ length: WATCH }, (_, k) => k * b.gap);
    expect(ticksOf(seen, 'fire')).toEqual(starts);
    for (const t of seen) {
      const start = t.n - (t.n % b.gap);
      const k = t.n - start;
      expect(capsules(t, 'tell').map(life), `tick ${t.n}`).toEqual(k < b.jab.wind ? [`${start} to ${start + b.jab.wind - 1}`] : []);
      expect(capsules(t, 'live').map(life), `tick ${t.n}`).toEqual(k >= b.jab.wind && k < b.jab.end ? [`${start + b.jab.wind} to ${start + b.jab.end - 1}`] : []);
    }
    expect(direct(b, foe).map((h) => h.tick)).toEqual(starts.map((s) => s + b.jab.wind));
  });

  it('unbroken_charge.ts l.77, l.78, l.82, l.93, l.98, riding: the first attack that starts couched tells for the scaled ticks of the couched thrust\'s wind-up and its lane is live to the scaled end of its window, each a shape of that life, the couched reach long; a body past the jab\'s reach takes the couched hit on the window\'s first tick', () => {
    const b = fast();
    const way = forward(b.fx);
    const foe = still(b.fx, way.x * (b.radius + b.near) * HALF, 0);
    // The first attack that starts with the couch full: the first start of the period's on or after the couch's ticks.
    const start = Math.ceil(b.couch / b.gap) * b.gap;
    const seen = ride(b, start + b.gap, straight(b));
    expect(ticksOf(seen, 'couchedThrust')).toEqual([start]);
    expect(ticksOf(seen, 'fire')).toEqual(Array.from({ length: start / b.gap }, (_, k) => k * b.gap));
    for (const t of seen.filter((x) => x.n >= start)) {
      const k = t.n - start;
      const tells = capsules(t, 'tell');
      const lanes = capsules(t, 'live');
      expect(tells.map(life), `tick ${t.n}`).toEqual(k < b.thrust.wind ? [`${start} to ${start + b.thrust.wind - 1}`] : []);
      expect(lanes.map(life), `tick ${t.n}`).toEqual(k >= b.thrust.wind && k < b.thrust.end ? [`${start + b.thrust.wind} to ${start + b.thrust.end - 1}`] : []);
      for (const s of [...tells, ...lanes]) lies(s, t.at, way, b.couchLength, b.half, `tick ${t.n}`);
    }
    // The body stands past the jab's lane: every direct hit on it is the couched thrust's.
    expect(direct(b, foe).map((h) => h.tick)).toEqual([start + b.thrust.wind]);
    expect(direct(b, foe)[0]!.amount).toBeCloseTo(b.couchDamage, DIGITS);
  });
});
