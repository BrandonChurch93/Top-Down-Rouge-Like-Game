// THE CLAUSES OF THE PLAN'S LINES OF THE FUSION src/sim/weapons/comet_flail.ts, EACH HELD HERE BY A TEST OF ITS
// OWN WHERE NO TEST SEEN HELD IT. Tests alone: no line of src is changed. Found by changing comet_flail.ts a
// line at a time (56 changes of l.19 to l.52) and running 37 light files that name the weapon or ride every
// weapon, then 7 more: where a changed line stayed green, its clause had no test seen, and has one here.
// tests/sim/weapons/fusions.test.ts (the check's columns, one fireball a circle, the Quiver),
// comet_flail_circle_step.test.ts (O2175, the tick of the beat `fire`), comet_flail_quiver_far.test.ts and
// comet_flail_quiver_spots.test.ts (the Quiver's balls) hold the rest and are not said again. The plan by file
// and line (the words stand in the plan):
//   game-plan/BALANCE-weapons.md l.1134 to l.1139 (the fusion): l.1136 (what it keeps of each parent), l.1137
//     (the comet's radius, hit, Burn and Rot; the fireball's blast, hit, push, Burn), l.1138 (the aim).
//   game-plan/BALANCE-build.md l.36 (Area: each length, and the hold of a radius round the knight), l.30 (what
//     a ball takes at its launch).
//   game-plan/SOUND.md l.353 (the beat `fire`: each full circle it hurls one fireball).
//
// AS BUILT, held as built and named where it is held (each a PICK of comet_flail.ts or of a file it reads, none
// of them the plan's own words): the Rot's time is the Flail's at its last rank, with the ordinary Rot bonus
// (comet_flail.ts l.20 to l.22); the comet's Burn takes the basis of the comet's own hit (l.24); the chain is a
// radius round the knight and takes the hold of BALANCE-build.md l.36 (l.23, `radial`).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). One
// test lays the window by hand and says so: it is about the hold of BALANCE-build.md l.36, which the bed's
// window does not reach on this chain. Every loop is a count of ticks, bodies or builds. No number of the game
// is typed: every time, length and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { forward, fusionRow, run, still } from './helper';
import type { Landed, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'comet_flail';
const r = fusionRow(ID);

/** The test's own nudge either side of a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
/** The circles a ride is watched for. The test's own count. */
const WATCH = 2;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** A few ticks past a thing's reckoned tick. The test's own. */
const SPARE = 2;
const HALF = 1 / 2;
/** A whole turn: the unit, no number of the game. */
const WHOLE_TURN = Math.PI + Math.PI;
/** How far from the place he starts at the knight is laid, in lengths of the chain. The test's own. */
const FAR = 4;
/** The four ways round the knight a body is laid on: units, no number of the game. */
const ROUND: Vec[] = [{ x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: 1, y: 0 }];

interface Build { name: string; most: Most[] }
const NONE: Build = { name: 'no gain of the build', most: [] };
const AREA: Build = { name: 'the most Area a build holds', most: ['area'] };
const DAMAGE: Build = { name: 'the most Damage a build holds', most: ['damage'] };

interface Bed {
  fx: WeaponFixture;
  /** The ticks of one circle (l.1136) and the ball's turn in one tick. */
  gap: number;
  turn: number;
  /** The chain under the build and the hold, the comet's radius and the blast's under the build (BALANCE-build.md l.36). */
  chain: number;
  ball: number;
  blast: number;
  /** The ticks from a fireball's cast to its landing, and of its hit span (comet_flail.ts l.39; fireball.ts l.53). */
  flight: number;
  span: number;
  /** The hits of the build, the push, and the ticks of a Burn and of the comet's Rot. */
  cometBasis: number;
  blastDamage: number;
  push: number;
  burn: number;
  rot: number;
}

/** What the plan gives a build: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), settingNumber('f_comet_period_s') / d.attackRateMult);
  const authored = settingNumber('f_comet_chain_L');
  const window = fx.state.view.base;
  // BALANCE-build.md l.36: the Area's length, held to the larger of the row's radius and the window's share.
  const hold = Math.max(authored, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  return {
    fx,
    gap: fx.ctx.ticks(period),
    turn: (WHOLE_TURN * stepSeconds()) / period,
    chain: Math.min(authored * d.areaMult, hold),
    ball: settingNumber('f_comet_comet_radius_L') * d.areaMult,
    blast: settingNumber('f_comet_blast_radius_L') * d.areaMult,
    flight: fx.ctx.ticks(settingNumber('w_fireball_windup_s')) + fx.ctx.ticks(settingNumber('w_fireball_lob_s') / d.flightSpeedMult),
    span: fx.ctx.ticks(settingNumber('w_fireball_hit_s')),
    cometBasis: settingNumber('f_comet_comet_damage') * d.damageMult,
    blastDamage: settingNumber('f_comet_blast_damage') * d.damageMult,
    push: Math.min(settingNumber('control_push_cap_L'), settingNumber('f_comet_push_L')),
    burn: fx.ctx.ticks(settingNumber('status_burn_s')),
    rot: fx.ctx.ticks(settingNumbers('w_flail_rot_s').at(-1)!),
  };
}

const bed = (build: Build = NONE): Bed => laid(builtMost(ID, r, ...build.most));

interface Said { beat: string; pos: Vec }
interface Seen { n: number; at: Vec; said: Said[]; shapes: WeaponShape[]; hits: Landed[] }

/** One tick: the knight's place when the weapons fired, the beats the weapon said, the shapes it shows, the hits that landed. */
function step(b: Bed): Seen {
  const n = b.fx.state.clock.tick;
  const at = { x: b.fx.state.rider.pos.x, y: b.fx.state.rider.pos.y };
  const before = b.fx.hits.length;
  run(b.fx, 1);
  const said: Said[] = [];
  for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) said.push({ beat: e.beat, pos: { x: e.pos.x, y: e.pos.y } });
  return { n, at, said, shapes: b.fx.state.shapes.filter((s) => s.weapon === ID).map((s) => ({ ...s, shape: { ...s.shape } })), hits: b.fx.hits.slice(before) };
}

/** Rides `ticks` ticks, the knight standing. */
function ride(b: Bed, ticks: number): Seen[] {
  const out: Seen[] = [];
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) out.push(step(b));
  return out;
}

/** Rides to the first tick `found` holds of, and no longer than the circles watched: a thing that never comes is a red that says so. */
function until(b: Bed, what: string, found: (t: Seen) => boolean): Seen {
  b.fx.ctx.takeEvents();
  const most = b.gap * WATCH + SPARE;
  for (let i = 0; i < most; i++) {
    const t = step(b);
    if (found(t)) return t;
  }
  throw new Error(`${what}: not within ${most} ticks`);
}

/** The knight and his view laid off the place he starts at, by the test's hand, standing. */
function away(b: Bed): Vec {
  const rider = b.fx.state.rider;
  const dx = b.chain * HALF;
  const dy = -b.chain * FAR;
  rider.pos.x += dx;
  rider.pos.y += dy;
  rider.prev = { ...rider.pos };
  b.fx.state.view.x += dx;
  b.fx.state.view.y += dy;
  return { ...rider.pos };
}

interface Circle { x: number; y: number; r: number; from: number; until: number; phase: WeaponShape['phase'] }
const circles = (t: Seen): Circle[] => t.shapes.flatMap((s) => (s.shape.kind === 'circle' ? [{ x: s.shape.x, y: s.shape.y, r: s.shape.r, from: s.from, until: s.until, phase: s.phase }] : []));
/** The fireball's circle while the ball is in the air: the one circle the weapon tells (fireball.ts l.67). */
const tells = (t: Seen): Circle[] => circles(t).filter((c) => c.phase === 'tell');
/** The comet's hits on a body (direct, from the ball) and the blast's (area, from its centre). */
const direct = (b: Bed, e: Enemy): Landed[] => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'direct');
const area = (b: Bed, e: Enemy): Landed[] => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'area');
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

interface BurnShot { until: number; basis: number; weapon: string; born: number }
const burnOf = (e: Enemy): BurnShot[] => (e.status['burn'] as unknown as { shots: BurnShot[] } | undefined)?.shots ?? [];
interface RotMark { until: number; bonus: number; weapon: string }
const rotOf = (e: Enemy): RotMark[] => (e.status['rot'] ?? []) as unknown as RotMark[];

/** A lone body past the comet and inside the fireball's aim: `aim_reach_densest_L` less one step of the grid from the knight. */
function loneFoe(b: Bed): Enemy {
  return still(b.fx, 0, settingNumber('aim_reach_densest_L') - settingNumber('aim_densest_grid_L'));
}

/** The first fireball of a bed: the tick it was cast on, where its blast will be and how wide, read from the circle the weapon tells. */
function firstBall(b: Bed): { cast: number; knight: Vec; spot: Vec; r: number; lands: number; ends: number } {
  const t = until(b, 'the first fireball\'s tell', (x) => tells(x).length > 0);
  const told = tells(t);
  expect(told.length).toBe(1);
  expect(t.said.filter((s) => s.beat === 'fire').length).toBe(1);
  const c = told[0]!;
  expect(c.from).toBe(t.n);
  return { cast: t.n, knight: t.at, spot: { x: c.x, y: c.y }, r: c.r, lands: t.n + b.flight, ends: t.n + b.flight + b.span };
}

describe('comet_flail.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  it('the Flail\'s last Rot time is not its first in ticks; the comet\'s hit is not the blast\'s; the push is under `control_push_cap_L`; the fireball\'s wind-up is a whole count of steps, so that the two counts of comet_flail.ts l.39 sum to the count of the sum', () => {
    const b = bed();
    const rots = settingNumbers('w_flail_rot_s');
    expect(b.fx.ctx.ticks(rots.at(-1)!)).not.toBe(b.fx.ctx.ticks(rots[0]!));
    expect(b.cometBasis).not.toBe(b.blastDamage);
    expect(settingNumber('f_comet_push_L')).toBeLessThan(settingNumber('control_push_cap_L'));
    expect(b.fx.ctx.ticks(settingNumber('w_fireball_windup_s')) * stepSeconds()).toBeCloseTo(settingNumber('w_fireball_windup_s'), DIGITS);
  });

  for (const build of [NONE, AREA, DAMAGE]) {
    it(`${build.name}: a fireball has landed and its blast ended before the next circle is whole; the ball's path of one tick bows from its circle by less than half the test's nudge of the comet's radius; the lone body of these tests stands past the comet, and so does a place the blast's radius less the test's nudge short of it`, () => {
      const b = bed(build);
      expect(b.flight + b.span + SPARE).toBeLessThan(b.gap);
      // The chord of one tick lies inside the circle by the chain times (1 - cos of half the tick's turn).
      expect(b.chain * (1 - Math.cos(b.turn * HALF))).toBeLessThan(b.ball * HAIR * HALF);
      expect(b.ball * (1 + HAIR)).toBeLessThan(b.chain);
      const lone = settingNumber('aim_reach_densest_L') - settingNumber('aim_densest_grid_L');
      expect(lone - b.blast).toBeGreaterThan(0);
      expect(lone - b.blast * HAIR).toBeGreaterThan(b.chain + b.ball);
      expect(lone).toBeGreaterThan(b.chain + b.ball * (1 + HAIR));
      expect(Math.abs(forward(b.fx).x)).toBe(1);
      expect(forward(b.fx).y).toBe(0);
    });
  }

  it('the most Area a build holds is more than the test\'s nudge over none, and the most Damage is over none', () => {
    expect(bed(AREA).fx.state.build.derived.areaMult * (1 - HAIR)).toBeGreaterThan(1 + HAIR);
    expect(bed(DAMAGE).fx.state.build.derived.damageMult).toBeGreaterThan(bed().fx.state.build.derived.damageMult);
    // On the bed the hold of BALANCE-build.md l.36 is over the chain under the most Area: the hold's test lays the window by hand.
    expect(bed(AREA).chain).toBeCloseTo(settingNumber('f_comet_chain_L') * bed(AREA).fx.state.build.derived.areaMult, DIGITS);
  });
});

describe('comet_flail.ts: the comet (BALANCE-weapons.md l.1136, l.1137; BALANCE-build.md l.36)', () => {
  for (const build of [NONE, AREA]) {
    it(`l.1136 ("one ball on a 2.1 L chain"), BALANCE-build.md l.36 and comet_flail.ts l.23, ${build.name}, no body on the field: on each tick of ${WATCH} circles the weapon shows one circle and no other, the comet, the chain's length under the build from the knight's place; a body laid on that circle takes the comet`, () => {
      const empty = bed(build);
      const at = away(empty);
      const seen = ride(empty, empty.gap * WATCH);
      for (const t of seen) {
        expect(circles(t).length, `tick ${t.n}`).toBe(1);
        expect(t.shapes.length, `tick ${t.n}`).toBe(1);
        expect(far(circles(t)[0]!, at), `tick ${t.n}`).toBeCloseTo(empty.chain, DIGITS);
      }
      const b = bed(build);
      const way = forward(b.fx);
      const on = still(b.fx, -way.x * b.chain, 0);
      ride(b, b.gap);
      expect(direct(b, on).length).toBeGreaterThan(0);
    });

    it(`l.1137 ("radius 0.5 L"), BALANCE-build.md l.36 and comet_flail.ts l.23, ${build.name}: the comet's circle has the row's radius under the build; a body a hair inside the comet's reach, past the chain or short of it, takes the comet in one circle; a body a hair past that reach on either side takes it on no tick of ${WATCH} circles`, () => {
      const empty = bed(build);
      for (const t of ride(empty, empty.gap)) {
        expect(circles(t).length, `tick ${t.n}`).toBe(1);
        expect(circles(t)[0]!.r, `tick ${t.n}`).toBeCloseTo(empty.ball, DIGITS);
      }
      const b = bed(build);
      const [a, c, d, e] = ROUND as [Vec, Vec, Vec, Vec];
      const inOuter = still(b.fx, a.x * (b.chain + b.ball * (1 - HAIR)), a.y * (b.chain + b.ball * (1 - HAIR)));
      const inInner = still(b.fx, c.x * (b.chain - b.ball * (1 - HAIR)), c.y * (b.chain - b.ball * (1 - HAIR)));
      const pastOuter = still(b.fx, d.x * (b.chain + b.ball * (1 + HAIR)), d.y * (b.chain + b.ball * (1 + HAIR)));
      const pastInner = still(b.fx, e.x * (b.chain - b.ball * (1 + HAIR)), e.y * (b.chain - b.ball * (1 + HAIR)));
      ride(b, b.gap);
      expect(direct(b, inOuter).length).toBeGreaterThan(0);
      expect(direct(b, inInner).length).toBeGreaterThan(0);
      ride(b, b.gap * (WATCH - 1));
      expect(direct(b, pastOuter)).toEqual([]);
      expect(direct(b, pastInner)).toEqual([]);
    });
  }

  it('BALANCE-build.md l.36 (the hold of a radius round the knight) and comet_flail.ts l.23, as built, the most Area a build holds, with the window laid by hand so that `area_local_short_side_share` of its short side lies between the row\'s chain and that chain under the build: the comet circles at the hold', () => {
    const fx = builtMost(ID, r, ...AREA.most);
    const authored = settingNumber('f_comet_chain_L');
    const sized = authored * fx.state.build.derived.areaMult;
    // By the test's hand: the window made smaller, both sides by one share, so that the hold is midway.
    const window = fx.state.view.base;
    const share = ((authored + sized) * HALF) / (settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
    window.w *= share;
    window.h *= share;
    const b = laid(fx);
    expect(b.chain).toBeGreaterThan(authored * (1 + HAIR));
    expect(b.chain * (1 + HAIR)).toBeLessThan(sized);
    // The comet's own radius is no radius round the knight: it takes the build's Area whole.
    expect(b.ball).toBeCloseTo(settingNumber('f_comet_comet_radius_L') * fx.state.build.derived.areaMult, DIGITS);
    const [a, c] = ROUND as [Vec, Vec, Vec, Vec];
    const inInner = still(b.fx, a.x * (b.chain - b.ball * (1 - HAIR)), a.y * (b.chain - b.ball * (1 - HAIR)));
    const pastOuter = still(b.fx, c.x * (b.chain + b.ball * (1 + HAIR)), c.y * (b.chain + b.ball * (1 + HAIR)));
    const seen = ride(b, b.gap * WATCH);
    // The bodies stand inside the fireball's aim: the comet's circle is the one that is live from the fusion's first tick.
    for (const t of seen) {
      const comet = circles(t).filter((x) => x.from === b.fx.slot.since && x.until === t.n);
      expect(comet.length, `tick ${t.n}`).toBe(1);
      expect(far(comet[0]!, t.at), `tick ${t.n}`).toBeCloseTo(b.chain, DIGITS);
    }
    expect(direct(b, inInner).length).toBeGreaterThan(0);
    expect(direct(b, pastOuter)).toEqual([]);
  });

  for (const build of [NONE, DAMAGE]) {
    it(`l.1137 ("Burn") and comet_flail.ts l.24, as built, ${build.name}: on the tick of the comet's first hit, before any fireball is cast, the body holds one Burn, the fusion's, of the basis of the comet's hit under the build, for the ticks of \`status_burn_s\``, () => {
      const b = bed(build);
      const way = forward(b.fx);
      const foe = still(b.fx, -way.x * b.chain, 0);
      const t = until(b, 'the comet\'s first hit', (x) => x.hits.some((h) => h.enemyId === foe.id && h.kind === 'direct'));
      expect(b.fx.hits.map((h) => h.kind)).toEqual(['direct']);
      expect(b.fx.hits[0]!.amount).toBeCloseTo(b.cometBasis, DIGITS);
      const shots = burnOf(foe);
      expect(shots.length).toBe(1);
      expect(shots[0]!.weapon).toBe(ID);
      expect(shots[0]!.basis).toBeCloseTo(b.cometBasis, DIGITS);
      expect(shots[0]!.until).toBe(t.n + b.burn);
      expect(shots[0]!.born).toBe(t.n);
    });
  }

  it('l.1136 ("Keeps from the Flail: ... Rot") and comet_flail.ts l.20 to l.22, l.25, as built: on the tick of the comet\'s first hit the body holds one Rot, the fusion\'s, of `status_rot_damage_taken`, for the ticks of the last row of `w_flail_rot_s`', () => {
    const b = bed();
    const way = forward(b.fx);
    const foe = still(b.fx, -way.x * b.chain, 0);
    const t = until(b, 'the comet\'s first hit', (x) => x.hits.some((h) => h.enemyId === foe.id && h.kind === 'direct'));
    expect(rotOf(foe)).toEqual([{ until: t.n + b.rot, bonus: settingNumber('status_rot_damage_taken'), weapon: ID }]);
  });
});

describe('comet_flail.ts: the fireball of a full circle (BALANCE-weapons.md l.1137; BALANCE-build.md l.36; SOUND.md l.353)', () => {
  it('SOUND.md l.353 and comet_flail.ts l.38, the knight and his view laid off the place he starts at: the beat `fire` of a fireball is at the knight\'s place', () => {
    const b = bed();
    const at = away(b);
    loneFoe(b);
    const seen = ride(b, b.gap * WATCH + SPARE);
    const fires = seen.flatMap((t) => t.said.filter((s) => s.beat === 'fire'));
    expect(fires.length).toBe(WATCH);
    for (const s of fires) expect(s.pos).toEqual(at);
  });

  for (const build of [NONE, AREA]) {
    it(`l.1137 ("blast 1.3 L"), BALANCE-build.md l.36 and comet_flail.ts l.29, l.52, ${build.name}: the fireball's circle has the row's blast radius under the build and holds the body it was hurled at; of two bodies laid while the ball is in the air, the one a hair inside that radius from the blast's centre takes the blast on the tick it lands, an area hit from its centre, and the one a hair past it takes none`, () => {
      const b = bed(build);
      const foe = loneFoe(b);
      const ball = firstBall(b);
      expect(ball.r).toBeCloseTo(b.blast, DIGITS);
      expect(far(foe.pos, ball.spot)).toBeLessThanOrEqual(b.blast);
      // Laid by the test's hand after the cast, away from the knight: the spot was chosen without them.
      const out = far(ball.spot, ball.knight);
      expect(out).toBeGreaterThan(0);
      const way = { x: (ball.spot.x - ball.knight.x) / out, y: (ball.spot.y - ball.knight.y) / out };
      const place = (d: number): Enemy => still(b.fx, ball.spot.x - ball.knight.x + way.x * d, ball.spot.y - ball.knight.y + way.y * d);
      const inside = place(b.blast * (1 - HAIR));
      const past = place(b.blast * (1 + HAIR));
      ride(b, ball.ends - b.fx.state.clock.tick);
      expect(area(b, inside).map((h) => h.tick)).toEqual([ball.lands]);
      expect(area(b, inside)[0]!.from).toEqual(ball.spot);
      expect(area(b, inside)[0]!.amount).toBeCloseTo(b.blastDamage, DIGITS);
      expect(area(b, foe).map((h) => h.tick)).toEqual([ball.lands]);
      expect(b.fx.hits.filter((h) => h.enemyId === past.id)).toEqual([]);
    });
  }

  it('l.1137 ("push 0.8 L") and comet_flail.ts l.52: a body the blast takes is asked a push of `f_comet_push_L` along the line from the blast\'s centre, on the tick the ball lands', () => {
    const b = bed();
    const foe = loneFoe(b);
    const ball = firstBall(b);
    const off = far(foe.pos, ball.spot);
    expect(off).toBeGreaterThan(0);
    ride(b, ball.ends - b.fx.state.clock.tick);
    expect(area(b, foe).map((h) => h.tick)).toEqual([ball.lands]);
    expect(direct(b, foe)).toEqual([]);
    const asked = foe.status['push'] as { x: number; y: number; tick: number };
    expect(asked.x).toBeCloseTo(((foe.pos.x - ball.spot.x) / off) * b.push, DIGITS);
    expect(asked.y).toBeCloseTo(((foe.pos.y - ball.spot.y) / off) * b.push, DIGITS);
    expect(Math.hypot(asked.x, asked.y)).toBeCloseTo(settingNumber('f_comet_push_L'), DIGITS);
    expect(asked.tick).toBe(ball.lands);
  });
});
