// The pillars of the land's Walled Courtyards in its boss fights, on the real loop
// (game-plan/boss-cards/LA7-gloaming-glade.md l.23: "Fields with pillars (lead ruling LR71): pillars stay when
// a ring forms and stop bodies and props (the knight, bosses, helpers, and the props on these cards), never a
// shot, mark or weapon."; game-plan/LEAD-RULINGS.md LR71, l.97: "Pillars stay when a ring forms. They stop
// bodies (the knight, ground enemies, bosses) and stop no shot, mark or weapon; fliers pass over. A Breaker
// whose charge meets a pillar is stunned as on a wall."; game-plan/BALANCE-feel.md l.296: "Walled Courtyard
// (levels 3, 6, 9: closed square with pillars and no exit)", l.326: "A Breaker boss whose charge hits a pillar
// is stunned just as on the ring wall"; game-plan/ENEMIES-bosses.md l.253, l.262: the Wall Stun, open).
//
// WHY THIS FILE: no test of tests/lands/la7 cites l.23 or names a pillar. The land's rides of its bosses
// (./boss-loop.test.ts, ./breaker-loop.test.ts, ./runner-loop.test.ts, ./moth-loop.test.ts) take the land's
// FIRST fight of each role and form, and the Boggart's two are on Open Fields (LA7.2, LA7.7): its fights
// among pillars (LA7.6, LA7.9) are ridden to their end by ./fights-ride.test.ts, which asks nothing of a
// pillar. The rule itself is held on made fields and made fights (tests/sim/field/pillars.test.ts,
// tests/sim/boss/solids.test.ts); what is held here and by no other file is the land's own nine fights on
// its courtyards, with every real module and the land's signatures in the registry.
//
// THE RIDE is ./elite-ride.ts's `begin`, from one tick before each fight of a courtyard level, for FIGHT_S
// of the fight or to its end. THE TEST'S HANDS, each said:
//   (1) the knight's health is filled before each tick (./elite-ride.ts, `hands`).
//   (2) his weapons are taken from the first tick, so that the boss lives the ride through and no Freeze of
//       his moves a clock (LEAD-RULINGS.md LR67): the Wall Stun is asked to the tick.
//   (3) THE KEEP. In the warning he rides to the pillar nearest him and stands half the ring's radius from
//       its middle, so that the ring locks with that pillar well inside it (left to the bed's rider the ring
//       locked with its nearest pillar on its wall, MEASURED, and no body met one). In the fight he rides at
//       that pillar's rim on its far side, on the line from the boss through its middle: a place IN the
//       pillar by his own radius, which the field keeps him out of.
//       PICK (l.23 names no place of the knight): so, because there he presses on a pillar the ride through
//       and a Boggart's Charge at him runs at the pillar. To undo: another keep.
//
// WHAT IS HELD:
//   - "pillars stay when a ring forms": the pillars the field holds as the warning comes are those it holds
//     as the ring locks and on every tick of the fight, each where it stood; and there are some.
//   - "stop bodies": on no tick of the fight does the knight, or a body of the fight that stands on the
//     ground (the boss, a helper), lie in a pillar by more than EPS_L; and the knight pressed on one.
//   - the Boggart: a Charge whose run, by where the body went, would meet a pillar before the ring's wall, is
//     stopped at its rim (no nearer and no farther than EPS_L) and followed by the Wall Stun, open from the
//     tick its recovery is said for the kit's `wallStunS`. The reading is the test's own, of places alone: the run's start (the body's place before
//     the step that says the strike), its way (to its place as the recovery is said), each pillar and the
//     ring as circles.
//     PICK (the plan gives the pillar's stun no measure; src/sim/boss/index.ts, runLane, picks "where the
//     Ogre's body, by its own radius ..., meets the solid"): a run is called a pillar's where the body, by
//     its radius, would meet a pillar's rim a body's width or more before it would meet the ring's wall, and
//     no thing the land's signature raised lies on its way. To undo: another margin.
// HOW FAR IT BITES (MEASURED on a copy of the tree, each mutant alone, the source put back and its sha1
// proved): the knight slides off no pillar: 18 of the 42 tests fail; the pillars gone once the ring is
// locked: 37; the run is asked of no pillar: 8; no Wall Stun at a pillar: 4; the run ends a tenth of an L
// short: 4; the bodies' own step passes a pillar (moveRound): 6, the Boggart's alone, for in these rides no
// other boss comes to a pillar on the ground: of the other roles' bodies the clause holds little.
// NOT HELD: "never a shot, mark or weapon" (a mark that lies over a pillar, a shot that flies through one,
// a weapon that strikes across one: no reading of a ride here tells them apart from a miss; the row is held
// on made fields); "the props on these cards" (the Boggart's stone against a pillar); "No attack's only gap
// is ever behind a pillar (LR29)"; fliers passing over; the Twin Charge's runs; the lord's ring, which
// clears props (LA7.10 is no courtyard).
//
// No number of the game is typed: every size and time is the data's or the kit's, read by its name.
// LA7_SAY=1 prints each ride.

import { describe, expect, it, vi } from 'vitest';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, solidsOf, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, State } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: the seconds of a fight that are ridden; the share of the ring's radius he stands from his pillar as the ring locks; the width of the arithmetic, in L; how near his place is near enough. */
const FIGHT_S = 60;
const INSIDE = 1 / 2;
const EPS_L = 1e-6;
const SLACK_L = EPS_L;

const B = kitOf(data, land.number).breaker;
const WALL = ticksOf(B.wallStunS);
const KNIGHT_R = data.number('rider_body_radius_L');

interface Where {
  level: LevelId;
  n: number;
  fight: number;
  atS: number;
  body: string;
  role: string;
}
/** A level is a courtyard where the field holds a pillar as the level begins: read, not typed. */
const holdsPillars = (level: LevelId): boolean => solidsOf(begin({ level, atS: 0 }, SEEDS[0]!.seed).sim.state).some((s) => s.class === 'pillar');
/** Every fight of a boss on a level of the land that holds pillars. */
const WHERES: Where[] = land.levels.flatMap((row): Where[] => {
  const level = levelId({ land: land.number, level: row.level });
  const fights = data.level(level).fights
    .map((f, fight) => ({ f, fight }))
    .filter(({ f }) => (f.row as { giantOf?: unknown; lord?: boolean }).giantOf === undefined && (f.row as { lord?: boolean }).lord !== true);
  if (fights.length === 0 || !holdsPillars(level)) return [];
  return fights.map(({ f, fight }) => ({ level, n: row.level, fight, atS: f.atS, body: (f.row as { body: string }).body, role: (f.row as { role?: string }).role ?? '' }));
});

interface Disc { x: number; y: number; r: number }
interface Run {
  /** The ticks its strike and its recovery were said on, from the fight's first. */
  struck: number;
  rec: number;
  /** How far the body went, in L; how far along that way a pillar's rim and the ring's wall were met by its radius (Infinity: never). */
  went: number;
  toPillar: number;
  toRing: number;
  /** A thing the signature raised lay on its way. */
  raised: boolean;
  /** The fight was open from the tick of the recovery for this many ticks (0: it was not open on it). */
  open: number;
}
interface Ride {
  steps: number;
  fought: number;
  ticks: number;
  /** The pillars as the warning came, as the ring locked, and whether every tick of the fight held the same. */
  warned: string;
  locked: string;
  stayed: boolean;
  count: number;
  /** The deepest any body lay in a pillar, in L (under 0: clear of it): the knight, the boss on the ground, a helper on the ground. */
  knightIn: number;
  bossIn: number;
  helperIn: number;
  /** Ticks the knight stood against a pillar; ticks the boss stood on the ground. */
  pressed: number;
  grounded: number;
  runs: Run[];
  ended: string;
}

/** How far from `a` along the unit way `u` a point meets the circle of radius `r` round `c`, coming from outside it (Infinity: never). */
function meets(a: { x: number; y: number }, u: { x: number; y: number }, c: { x: number; y: number }, r: number): number {
  const fx = a.x - c.x;
  const fy = a.y - c.y;
  const b = fx * u.x + fy * u.y;
  const disc = b * b - (fx * fx + fy * fy - r * r);
  if (disc < 0) return Number.POSITIVE_INFINITY;
  const t = -b - Math.sqrt(disc);
  return t >= 0 ? t : Number.POSITIVE_INFINITY;
}
/** How far from `a` (inside the circle) along `u` a point leaves the circle of radius `r` round `c`. */
function leaves(a: { x: number; y: number }, u: { x: number; y: number }, c: { x: number; y: number }, r: number): number {
  const fx = a.x - c.x;
  const fy = a.y - c.y;
  const b = fx * u.x + fy * u.y;
  const disc = b * b - (fx * fx + fy * fy - r * r);
  return disc < 0 ? Number.POSITIVE_INFINITY : -b + Math.sqrt(disc);
}

function ride(where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = {
    steps: 0, fought: -1, ticks: 0, warned: '', locked: '', stayed: true, count: 0, knightIn: Number.NEGATIVE_INFINITY, bossIn: Number.NEGATIVE_INFINITY,
    helperIn: Number.NEGATIVE_INFINITY, pressed: 0, grounded: 0, runs: [], ended: '',
  };
  let id = -1;
  const pillars = (): Disc[] => solidsOf(state).filter((s) => s.class === 'pillar').map((s) => {
    if (s.shape.kind !== 'circle') throw new Error(`a pillar that is no circle: ${s.id}`);
    return { x: s.shape.x, y: s.shape.y, r: s.shape.r };
  });
  const said = (): string => JSON.stringify(solidsOf(state).filter((s) => s.class === 'pillar').map((s) => [s.id, s.shape]));
  const deep = (p: { x: number; y: number }, r: number): number => Math.max(...pillars().map((d) => d.r + r - Math.hypot(p.x - d.x, p.y - d.y)));
  let start: { x: number; y: number } | null = null;
  let struck = -1;
  let last: Run | null = null;
  let his: Disc | null = null;
  while (state.run.end === null && out.steps < cap && out.ended === '') {
    hands(state, -1);
    // THE TEST'S HAND (2).
    state.build.weapons = [];
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    const ring = state.boss !== null && state.boss.fight === where.fight ? state.boss.ring : null;
    if (body === undefined && ring !== null && state.run.overlay === null) {
      // THE TEST'S HAND (3), in the warning: the pillar is chosen once, the nearest him as the warning comes.
      const k = state.rider.pos;
      his ??= pillars().sort((a, b) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(b.x - k.x, b.y - k.y))[0] ?? null;
      if (his !== null) {
        const d = Math.hypot(k.x - his.x, k.y - his.y);
        const u = d > 0 ? { x: (k.x - his.x) / d, y: (k.y - his.y) / d } : { x: 1, y: 0 };
        inputs = rideTo(state, { x: his.x + u.x * ring.r * INSIDE, y: his.y + u.y * ring.r * INSIDE }, SLACK_L);
      }
    }
    if (body !== undefined && state.run.overlay === null) {
      // THE TEST'S HAND (3), in the fight.
      if (his !== null) {
        const d = Math.hypot(his.x - body.pos.x, his.y - body.pos.y);
        const u = d > 0 ? { x: (his.x - body.pos.x) / d, y: (his.y - body.pos.y) / d } : { x: 1, y: 0 };
        inputs = rideTo(state, { x: his.x + u.x * his.r, y: his.y + u.y * his.r }, SLACK_L);
      }
    }
    const before = body === undefined ? null : { x: body.pos.x, y: body.pos.y };
    const events = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    for (const e of events) {
      if (e.type === 'bossWarning' && e.fight === where.fight) out.warned = said();
      if (e.type === 'ringLocked' && e.fight === where.fight) out.locked = said();
      if (e.type === 'bossKilled' || e.type === 'bossEscaped') out.ended = e.type;
    }
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
      out.count = pillars().length;
    }
    if (id < 0 || fight === null) continue;
    out.ticks = tick - out.fought;
    if (said() !== out.warned) out.stayed = false;
    const kIn = deep(state.rider.pos, KNIGHT_R);
    out.knightIn = Math.max(out.knightIn, kIn);
    if (kIn >= -EPS_L) out.pressed += 1;
    const now = state.enemies.find((e) => e.id === id);
    for (const e of state.enemies) {
      if (e.gone || (e.pose ?? 'ground') !== 'ground') continue;
      const d = deep(e.pos, e.radius);
      if (e.id === id) {
        out.bossIn = Math.max(out.bossIn, d);
        out.grounded += 1;
      } else out.helperIn = Math.max(out.helperIn, d);
    }
    if (last !== null && last.rec + last.open === out.ticks && fight.open) last.open += 1;
    for (const e of events) {
      if (e.type !== 'attackBeat' || e.id !== id || e.attack !== B.charge.name || now === undefined) continue;
      if (e.beat === 'strike') {
        start = before;
        struck = out.ticks;
      }
      if (e.beat !== 'recovery' || start === null || fight.ring === null) continue;
      const went = Math.hypot(now.pos.x - start.x, now.pos.y - start.y);
      const u = went > 0 ? { x: (now.pos.x - start.x) / went, y: (now.pos.y - start.y) / went } : { x: 1, y: 0 };
      const end = { x: start.x + u.x * B.charge.lengthL, y: start.y + u.y * B.charge.lengthL };
      const run: Run = {
        struck, rec: out.ticks, went,
        toPillar: went > 0 ? Math.min(...pillars().map((d) => meets(start!, u, d, d.r + now.radius))) : Number.POSITIVE_INFINITY,
        toRing: leaves(start, u, fight.ring, fight.ring.r - now.radius),
        raised: solidsOf(state).some((s) => {
          if (s.class !== 'barrier') return false;
          const c = { x: s.shape.x, y: s.shape.y };
          const r = s.shape.r + (s.shape.kind === 'capsule' ? Math.hypot(s.shape.hx, s.shape.hy) : 0) + now.radius;
          const along = Math.max(0, Math.min(B.charge.lengthL, (c.x - start!.x) * u.x + (c.y - start!.y) * u.y));
          return Math.hypot(start!.x + u.x * along - c.x, start!.y + u.y * along - c.y) < r && Math.hypot(end.x - c.x, end.y - c.y) >= 0;
        }),
        open: fight.open ? 1 : 0,
      };
      out.runs.push(run);
      last = run;
      start = null;
    }
    if (out.ticks >= ticksOf(FIGHT_S)) out.ended = 'the ride\'s seconds';
  }
  if (SAY) console.log(JSON.stringify({ ...where, seed, ...out, warned: undefined, locked: undefined, same: out.warned === out.locked }));
  return out;
}

const RIDES = WHERES.flatMap((w) => SEEDS.map((s) => ({ ...w, ...s })));
const kept = new Map<string, Ride>();
const rideOf = (w: Where, seed: number): Ride => {
  const key = `${w.level} ${w.fight} ${seed}`;
  let r = kept.get(key);
  if (r === undefined) {
    r = ride(w, seed);
    kept.set(key, r);
  }
  return r;
};
/** A run the test calls a pillar's (the PICK in the head). */
const pillars = (r: Ride, radius2: number): Run[] => r.runs.filter((x) => !x.raised && x.toPillar <= B.charge.lengthL && x.toPillar + radius2 <= x.toRing);
const BODY2 = 2 * data.number('enemy_boss_hurt_radius_L');

describe('the pillars of the land\'s courtyards in its boss fights, on the real loop (LA7-gloaming-glade.md l.23; LR71)', () => {
  it('the land holds boss fights on levels with pillars, a Breaker\'s among them in each form, and the kit names the Wall Stun', () => {
    expect(WHERES.length, 'fights among pillars').toBeGreaterThan(0);
    const breakers = WHERES.filter((w) => w.role === 'Breaker');
    expect(new Set(breakers.map((w) => w.body)).size, `the Breaker's bodies among pillars: ${breakers.map((w) => w.body).join(', ')}`).toBeGreaterThan(1);
    expect(WALL, 'the Wall Stun holds a tick').toBeGreaterThan(0);
  });

  describe.each(RIDES)('LA7.$n, $body, $name', (w) => {
    it('the pillars stay as the ring forms and through the fight (l.23)', () => {
      const r = rideOf(w, w.seed);
      expect(r.fought, 'the fight came').toBeGreaterThanOrEqual(0);
      expect(r.count, 'pillars the field holds as the fight begins').toBeGreaterThan(0);
      expect(r.warned, 'the pillars as the warning came').not.toBe('');
      expect(r.locked, 'the pillars as the ring locked').toBe(r.warned);
      expect(r.stayed, 'every tick of the fight held the same pillars').toBe(true);
    });

    it('no body on the ground lies in a pillar, and the knight pressed on one (l.23 "stop bodies")', () => {
      const r = rideOf(w, w.seed);
      expect(r.ticks, 'ticks of the fight read').toBeGreaterThan(0);
      expect(r.pressed, 'ticks the knight stood against a pillar').toBeGreaterThan(0);
      expect(r.knightIn, 'the deepest the knight lay in a pillar, in L').toBeLessThanOrEqual(EPS_L);
      expect(r.bossIn, 'the deepest the boss lay in one on the ground, in L').toBeLessThanOrEqual(EPS_L);
      expect(r.helperIn, 'the deepest a helper lay in one on the ground, in L').toBeLessThanOrEqual(EPS_L);
    });

    if (w.role === 'Breaker') {
      it('a Charge whose run would meet a pillar before the ring\'s wall is stopped at it and followed by the Wall Stun, open for the kit\'s time (LR71; BALANCE-feel.md l.326)', () => {
        const r = rideOf(w, w.seed);
        for (const x of pillars(r, BODY2)) {
          const what = `the Charge struck at tick ${x.struck}, a pillar ${x.toPillar.toFixed(3)} L on its way, the ring's wall ${x.toRing.toFixed(3)} L`;
          expect(Math.abs(x.went - x.toPillar), `${what}: how far the body went (${x.went} L) from where it met the rim`).toBeLessThanOrEqual(EPS_L);
          expect(x.open, `${what}: ticks the fight was open from its recovery`).toBe(WALL);
        }
      });
    }
  });

  it('a Charge met a pillar in a ride of each form of the Breaker', () => {
    const met = [...new Set(WHERES.filter((w) => w.role === 'Breaker').map((w) => w.body))].map((body) => ({
      body, runs: RIDES.filter((x) => x.body === body).reduce((n, x) => n + pillars(rideOf(x, x.seed), BODY2).length, 0),
    }));
    for (const m of met) expect(m.runs, `${m.body}: Charges that met a pillar`).toBeGreaterThan(0);
  });

  // The two depths of "stop bodies" are read only of a body that stood on the ground on a tick of the fight (the loop of the
  // ride), and no ride is owed one: by ENEMIES-bosses.md's live limits (`boss_helper_cap`) a Breaker and a Marksman call no
  // helper, and of the bosses only the Boggart comes to a pillar on the ground (the head). So that they were read of a body
  // is asked of the rides together, not of each.
  it('the boss stood on the ground among the pillars in a ride of each form of the Breaker, so its depth was read of it (l.23 "stop bodies")', () => {
    const stood = [...new Set(WHERES.filter((w) => w.role === 'Breaker').map((w) => w.body))].map((body) => ({
      body, rides: RIDES.filter((x) => x.body === body && rideOf(x, x.seed).grounded > 0).length,
    }));
    for (const s of stood) expect(s.rides, `${s.body}: rides in which the boss stood on the ground on a tick of its fight`).toBeGreaterThan(0);
  });

  it('a helper stood on the ground among the pillars in a ride of the list, so a helper\'s depth was read (l.23 "stop bodies")', () => {
    const rides = RIDES.filter((x) => Number.isFinite(rideOf(x, x.seed).helperIn)).length;
    expect(rides, 'rides in which a helper stood on the ground on a tick of its fight').toBeGreaterThan(0);
  });
});
