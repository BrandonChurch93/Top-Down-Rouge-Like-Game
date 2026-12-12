// Acid Backwash, the signature of the Fen Hydra-Spawn (game-plan/boss-cards/LA3-blighted-mire.md l.57 to
// l.63, and the kit's overrides of its table, l.54 and l.55): one describe a line of its card, Sees, Happens,
// Can do, Never, the stronger form and the kit's overrides. Every expected number is read from the data by
// its name, never from the signature's file; the one word read from the file is its pick of the pool's
// place (ACID_CENTRE_IN), which the test of the centre names.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Hydra's loop
// run through the role's maker itself (`marksman(frame, [acidBackwash()])`: alone, not the list of roles.ts),
// to prove the ring, the pool and the opening are played.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitCardDurationS, kitCardNumber } from '../../../src/data/index';
import type { Hazard, Shape, Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { Bolt, Leap, MarksmanKit } from '../../../src/sim/boss/marksman';
import { ACID_BACKWASH, ACID_BACKWASH_KEY, ACID_CENTRE_IN, acidBackwash, acidOwn, acidPool } from '../../../src/sim/boss/marksman-la3';
import { NEAR, at, hazardById, rawOfClass, rideTo, roleFixture, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { momentOf, moments } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<MarksmanKit>;
type Circle = Shape & { kind: 'circle' };
type Capsule = Shape & { kind: 'capsule' };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** The Mire. */
const LAND = acidBackwash().land;
/** The pick's own word for "whole inside the ring, the edge at the wall": the centre one radius in. */
const ONE_RADIUS_IN = 1;

/** The Hydra: the Marksman's role with the Mire's signature; `plain` is the role with none, on the same ground. */
function hydra(strong = false) {
  const sign = acidBackwash();
  const f: F = roleFixture((frame) => marksman(frame, [sign]), 'Marksman', strong, LAND);
  const seams = sign.seams;
  return {
    f,
    sign,
    lines: (attack: 'fan' | 'burst' | 'wall', lines: Bolt[]) => seams.lines!(f.state, f.ctx, f.fight, f.body, attack, 0, lines),
    locked: (attack: 'fan' | 'burst' | 'wall', lines: Bolt[]) => seams.locked!(f.state, f.ctx, f.fight, f.body, attack, 0, lines),
    flown: (attack: 'fan' | 'burst' | 'wall', nth: number, line: Bolt, hit: boolean) => seams.flown!(f.state, f.ctx, f.fight, f.body, { ...line, attack, nth, hit }),
    leaps: (leap: Leap) => seams.leaps!(f.state, f.ctx, f.fight, f.body, leap),
    recovers: (attack: 'fan' | 'burst' | 'wall' | 'fallback') => seams.recovers!(f.state, f.ctx, f.fight, f.body, attack),
    retreatL: () => seams.retreatL!(f.state, f.ctx, f.fight, f.body),
  };
}
type Hydra = ReturnType<typeof hydra>;
const plain = (strong = false): F => roleFixture((frame) => marksman(frame, []), 'Marksman', strong, LAND);

const own = (f: F) => marksmanOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const radius = (f: F) => n(f, 'hydra.acid.radius_L');
const pools = (f: F): Hazard[] => f.state.hazards.filter((h) => h.attack === ACID_BACKWASH);
// A shot's line is the role's own (bow to wall, what the seam `lines` is handed). The hazard's told shape is
// the lane as told (role.ts, boltTold: past neither end of the card), so it is not where the line ends.
const linesOf = (f: F, attack: string) => own(f).shots.filter((s) => s.attack === attack).map((s) => ({ shot: s, hazard: hazardById(f, s.id), shape: { ...(hazardById(f, s.id).shape as Capsule), x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1 } }));
/** The moment the data keys to the Hydra whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
const COUGH = /only when the retreat wake crossed the live acid pool/;
const cue = (f: F) => momentOf(f as unknown as BossFixture, COUGH);
const coughs = (f: F) => moments(f as unknown as BossFixture, cue(f)).map((e) => e.tick);

/** The rider keeps the Marksman's own length from it, on its side of the ring's middle: beyond the Fall Back's range. */
function park(f: F): void {
  rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), n(f, 'marksman.keep_L')));
}
/** Set the scene: the Hydra stands at a place and the rider at another. */
function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}
/** A scene off every axis: the Hydra a way from the middle, the rider across it, farther than every card's When. */
function apart(f: F): { body: Vec; rider: Vec } {
  const ring = f.fight.ring!;
  return { body: at(ring, 2 / 3, ring.r / 2), rider: at(ring, 5 / 2, ring.r / 3) };
}
/** The fight's first fan, locked on the scene: its lines as they stand. */
function fan(f: F) {
  const scene = apart(f);
  stage(f, scene.body, scene.rider);
  tick(f);
  expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan' });
  return linesOf(f, 'fan');
}
/** Where the pick puts the pool on a line: so many of its radii in from the line's end, along the line. */
function placeOn(f: F, line: Bolt): Vec {
  const long = far({ x: line.x0, y: line.y0 }, { x: line.x1, y: line.y1 });
  const back = (ACID_CENTRE_IN * radius(f)) / long;
  return { x: line.x1 - (line.x1 - line.x0) * back, y: line.y1 - (line.y1 - line.y0) * back };
}
/** Play on, the rider far off, to the last tick of a phase (what follows it begins on the next). */
function lastTickOf(f: F, phase: string, attack: string): void {
  until(f, () => {
    const o = own(f);
    if (o.phase === phase && o.attack === attack && f.state.clock.tick + 1 >= o.until) return true;
    park(f);
    return false;
  }, `the end of ${attack} ${phase}`);
}
/** The fan flown with its first glob a miss: the pool lies; on to the last tick of the fan's recovery. */
function pooled(h: Hydra): Hazard {
  fan(h.f);
  lastTickOf(h.f, 'recovery', 'fan');
  const pool = pools(h.f);
  expect(pool).toHaveLength(1);
  return pool[0]!;
}
/**
 * The Hydra and the rider set for a Fall Back whose wake ends at a place: the Hydra the retreat's length
 * from it, toward the ring's middle and a little aside, and the rider beyond the Hydra, within the card's range.
 */
function wakeTo(f: F, to: Vec): { body: Vec; to: Vec } {
  const body = at(to, bearing(to, middle(f)) + 1 / 3, n(f, 'hydra.fallback.retreat_L'));
  stage(f, body, at(body, bearing(to, body), kitCardNumber('M3', 'When', 'within_L') / 2));
  return { body, to };
}
/** A place in the pool that a wake may end at: card M3 keeps the landing spot inside_L inside the wall, and the pool reaches past that. */
function inPoolInReach(f: F, pool: Hazard): Vec {
  const ring = f.fight.ring!;
  const c = pool.shape as Circle;
  const inside = f.kit.fallback.insideL;
  // The pool's inmost point lies nearer the ring's middle than the farthest out a wake may end.
  const room = ring.r - inside - (far(c, ring) - c.r);
  expect(room).toBeGreaterThan(0);
  return at(ring, bearing(ring, c), ring.r - inside - room / 2);
}

describe('Acid Backwash: the signature of the Fen Hydra-Spawn (LA3-blighted-mire.md l.57)', () => {
  it('is the Marksman\'s signature of the Mire, under its own key and the card\'s name', () => {
    const sign = acidBackwash();
    expect(sign.role).toBe('Marksman');
    expect(sign.name).toBe('Acid Backwash');
    expect(sign.key).toBe(ACID_BACKWASH_KEY);
    expect(ACID_BACKWASH).toBe(sign.name);
    const h = hydra();
    expect(h.f.state.meta.level.land).toBe(LAND);
    expect(acidOwn(h.f.fight)).toEqual({ offered: false, reserved: false, x: 0, y: 0, earned: false });
  });
});

describe('Sees (l.58): one of the M1 lines shows a ring at its end point for the whole tell', () => {
  it('at the fan\'s lock the fan\'s first line shows one neutral ring of hydra.acid.radius_L, no hazard, kept to the fan\'s recovery', () => {
    const h = hydra();
    const lines = fan(h.f);
    const at0 = placeOn(h.f, lines[0]!.shape);
    expect(own(h.f).neutral).toHaveLength(1);
    const ring = own(h.f).neutral[0] as Circle;
    expect(ring.kind).toBe('circle');
    expect(ring.r).toBe(radius(h.f));
    expect(ring.x).toBeCloseTo(at0.x, 9);
    expect(ring.y).toBeCloseTo(at0.y, 9);
    expect(pools(h.f)).toEqual([]);
    expect(acidOwn(h.f.fight)).toMatchObject({ offered: false, reserved: true });
    untilPhase(h.f, 'strike', 'fan');
    expect(own(h.f).neutral).toHaveLength(1);
    untilPhase(h.f, 'recovery', 'fan');
    expect(own(h.f).neutral).toEqual([]);
  });

  it('the ring\'s centre lies one radius of its own in from the line\'s end on the wall, along the line: its edge at the wall (PICK, the lead\'s; the other reading, the centre on the wall, is this one number\'s change)', () => {
    const h = hydra();
    const lines = fan(h.f);
    const line = lines[0]!.shape;
    const ring = own(h.f).neutral[0] as Circle;
    const wall = h.f.fight.ring!;
    expect(ACID_CENTRE_IN).toBe(ONE_RADIUS_IN);
    // Card M1: the line ends on the ring's wall.
    expect(far({ x: line.x1, y: line.y1 }, wall)).toBeCloseTo(wall.r, 9);
    expect(far(ring, { x: line.x1, y: line.y1 })).toBeCloseTo(ACID_CENTRE_IN * radius(h.f), 9);
    // On the line: as far from the bow as the line is long, less that.
    const long = far({ x: line.x0, y: line.y0 }, { x: line.x1, y: line.y1 });
    expect(far(ring, { x: line.x0, y: line.y0 })).toBeCloseTo(long - ACID_CENTRE_IN * radius(h.f), 9);
    // The disk's edge is at the line's end, and its middle is inside the wall. (Whole inside the ring it
    // stands on a line that meets the wall square; on a line aslant its rim passes the wall a little.)
    expect(far(ring, wall)).toBeLessThan(wall.r);
  });

  it('the fan\'s lines are the kit\'s own, each one: the ring changes no line', () => {
    const h = hydra();
    const p = plain();
    const mine = fan(h.f).map((l) => structuredClone({ line: l.shape, told: l.hazard.shape }));
    const kit = fan(p).map((l) => structuredClone({ line: l.shape, told: l.hazard.shape }));
    expect(mine).toEqual(kit);
    expect(mine).toHaveLength(h.f.kit.fan.count);
  });

  it('no ring on a line of the Tracking Burst: the answer is the plain kit', () => {
    const h = hydra();
    const line: Bolt = { x0: 0, y0: 0, x1: h.f.fight.ring!.r, y1: 0 };
    expect(h.lines('burst', [line])).toBeNull();
    expect(acidOwn(h.f.fight)).toMatchObject({ offered: false, reserved: false });
  });

  it('a line shorter than the disk is across shows no ring, and a fan of no line shows none: the plain fan (PICK)', () => {
    const h = hydra();
    const across = (ACID_CENTRE_IN + 1) * radius(h.f);
    expect(h.lines('fan', [{ x0: 0, y0: 0, x1: across - NEAR, y1: 0 }])).toBeNull();
    expect(acidOwn(h.f.fight).offered).toBe(false);
    expect(h.lines('fan', [])).toBeNull();
    expect(acidOwn(h.f.fight).offered).toBe(false);
    expect(h.lines('fan', [{ x0: 0, y0: 0, x1: across + NEAR, y1: 0 }])!.also).toHaveLength(1);
  });

  it('a fan the role swaps for want of a way out reserves nothing: the ring is kept only by the lock', () => {
    const h = hydra();
    const line: Bolt = { x0: 0, y0: 0, x1: h.f.fight.ring!.r, y1: 0 };
    expect(h.lines('fan', [line])).not.toBeNull();
    expect(acidOwn(h.f.fight)).toMatchObject({ offered: true, reserved: false });
    // No lock: the glob of a later volley is no reserved glob.
    expect(h.flown('fan', 0, line, false)).toBeNull();
    h.locked('fan', [line]);
    expect(acidOwn(h.f.fight)).toMatchObject({ offered: false, reserved: true });
  });
});

describe('Happens (l.59): the reserved glob misses and the pool lies; it hits and there is none', () => {
  it('a miss: one disk of hydra.acid.radius_L where the ring was, on the glob\'s arrival, Graze, staying, for hydra.acid.life_s', () => {
    const h = hydra();
    const f = h.f;
    fan(f);
    const ring = structuredClone(own(f).neutral[0]) as Circle;
    untilPhase(f, 'strike', 'fan');
    expect(pools(f)).toEqual([]);
    untilPhase(f, 'recovery', 'fan');
    const arrived = f.state.clock.tick;
    expect(pools(f)).toHaveLength(1);
    const pool = pools(f)[0]!;
    expect(pool.shape).toEqual(ring);
    // "Graze at most once a second": ground that stays, not spent by a touch.
    expect(pool).toMatchObject({ class: 'Graze', once: false, raw: rawOfClass(f, 'Graze'), owner: 'boss', ownerId: f.body.id });
    expect(pool.endAt - pool.liveAt).toBe(f.ctx.ticks(n(f, 'hydra.acid.life_s')));
    // Ground told already (beat.ts, Ground.told): live on the tick the glob arrives, in the fight's first loop
    // as in any other, with no tell of its own.
    expect(pool.liveAt).toBe(arrived);
    expect(pool.phase).toBe('live');
    expect(acidPool(f.state, f.body)).toBe(pool);
  });

  it('the pool has no tell of its own: asked of the seam, the ground\'s tell is none, in any loop', () => {
    const h = hydra();
    const line: Bolt = { x0: 0, y0: 0, x1: h.f.fight.ring!.r, y1: 0 };
    h.lines('fan', [line]);
    h.locked('fan', [line]);
    const ground = h.flown('fan', 0, line, false)!;
    expect(ground.tellS).toBe(0);
    expect(ground).toMatchObject({ name: ACID_BACKWASH, class: 'Graze', once: false, lifeS: n(h.f, 'hydra.acid.life_s') });
    expect(ground.marks).toEqual([{ kind: 'circle', x: acidOwn(h.f.fight).x, y: acidOwn(h.f.fight).y, r: radius(h.f) }]);
  });

  it('a hit: the reserved glob lands on the rider and no pool lies', () => {
    const h = hydra();
    const f = h.f;
    const lines = fan(f);
    untilPhase(f, 'strike', 'fan');
    // The first glob lands: the rider's hand spends it.
    lines[0]!.hazard.phase = 'spent';
    untilPhase(f, 'recovery', 'fan');
    lastTickOf(f, 'recovery', 'fan');
    expect(pools(f)).toEqual([]);
    expect(acidOwn(f.fight).reserved).toBe(false);
  });

  it('another glob of the fan lays nothing, hit or miss: only the reserved one\'s flight counts', () => {
    const h = hydra();
    const f = h.f;
    const lines = fan(f);
    untilPhase(f, 'strike', 'fan');
    lines[1]!.hazard.phase = 'spent';
    untilPhase(f, 'recovery', 'fan');
    expect(pools(f)).toHaveLength(1);
    const line: Bolt = lines[1]!.shape;
    for (let nth = 1; nth < lines.length; nth++) expect(h.flown('fan', nth, line, false)).toBeNull();
    expect(h.flown('burst', 0, line, false)).toBeNull();
  });

  it('exactly one pool may preview or live: while a pool stands a fan shows no ring; after its life the next fan shows one again', () => {
    const h = hydra();
    const f = h.f;
    const pool = pooled(h);
    const line: Bolt = { x0: 0, y0: 0, x1: f.fight.ring!.r, y1: 0 };
    expect(f.state.clock.tick).toBeLessThan(pool.endAt);
    expect(h.lines('fan', [line])).toBeNull();
    expect(acidOwn(f.fight)).toMatchObject({ offered: false, reserved: false });
    // That fan locks and its first glob misses: no glob was reserved, no second pool.
    h.locked('fan', [line]);
    expect(acidOwn(f.fight).reserved).toBe(false);
    expect(h.flown('fan', 0, line, false)).toBeNull();
    until(f, () => {
      if (f.state.clock.tick >= pool.endAt) return true;
      park(f);
      return false;
    }, 'the pool\'s end');
    expect(acidPool(f.state, f.body)).toBeNull();
    expect(h.lines('fan', [line])!.also).toHaveLength(1);
  });

  it('M3\'s own four bubbles are unchanged: the Fall Back\'s rings are the kit\'s, their count, size, places and clocks', () => {
    const h = hydra();
    const p = plain();
    for (const f of [h.f, p]) {
      fan(f);
      lastTickOf(f, 'recovery', 'fan');
      const body = middle(f);
      stage(f, body, at(body, 2 / 3, kitCardNumber('M3', 'When', 'within_L') / 2));
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
    }
    const rings = (f: F) => own(f).patches.map((x) => hazardById(f, x.id)).map((x) => ({ shape: x.shape, class: x.class, liveAt: x.liveAt - f.state.clock.tick, endAt: x.endAt - f.state.clock.tick, once: x.once, attack: x.attack }));
    expect(rings(h.f)).toEqual(rings(p));
    expect(rings(h.f)).toHaveLength(h.f.kit.fallback.count);
  });
});

describe('Can do (l.60): the locked retreat wake through the live disk earns the opening in M3\'s recovery\'s place', () => {
  it('the pool is in the wake\'s reach: it reaches past card M3\'s inside_L from the wall, by the two numbers\' names', () => {
    const h = hydra();
    const f = h.f;
    // Along its line the pool reaches so far in from the line's end on the wall.
    const reach = (ACID_CENTRE_IN + 1) * radius(f);
    expect(reach).toBeGreaterThan(f.kit.fallback.insideL);
    // And on the ground, on a line that meets the wall aslant: the pool's inmost point lies inside the
    // farthest out a wake may end.
    const pool = pooled(h);
    const ring = f.fight.ring!;
    expect(far(pool.shape as Circle, ring) - radius(f)).toBeLessThan(ring.r - f.kit.fallback.insideL);
  });

  it('through the role: a wake whose middle line ends in the live pool; at surfacing it stands open hydra.acid.open_s in the recovery\'s place, the cough said once on that tick, and the loop goes on', () => {
    const h = hydra();
    const f = h.f;
    const pool = pooled(h);
    const was = structuredClone(pool);
    const scene = wakeTo(f, inPoolInReach(f, pool));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
    expect(f.state.clock.tick).toBeGreaterThanOrEqual(pool.liveAt);
    expect(own(f).leap.x1).toBeCloseTo(scene.to.x, 9);
    expect(own(f).leap.y1).toBeCloseTo(scene.to.y, 9);
    expect(acidOwn(f.fight).earned).toBe(true);
    // "no need to enter the acid to earn this opening" (l.61): the rider is out of the disk.
    expect(far(f.state.rider.pos, pool.shape as Circle)).toBeGreaterThan(radius(f));
    expect(coughs(f)).toEqual([]);
    untilPhase(f, 'strike', 'fallback');
    until(f, () => own(f).phase !== 'strike', 'the surfacing');
    const up = f.state.clock.tick;
    // A stand of the role: open, no attack, in the recovery's place.
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - up).toBe(f.ctx.ticks(n(f, 'hydra.acid.open_s')));
    expect(coughs(f)).toEqual([up]);
    expect(acidOwn(f.fight).earned).toBe(false);
    // "The pool does not change shape or burst" (l.60).
    expect(pool.shape).toEqual(was.shape);
    expect(pool.liveAt).toBe(was.liveAt);
    expect(pool.endAt).toBe(was.endAt);
    // "no damage anywhere near the retreat wake except the original warned disks" (l.61): the pool and the kit's own.
    const names = new Set(standing(f).map((x) => x.attack));
    for (const name of names) expect([ACID_BACKWASH, kitCard('M3').name]).toContain(name);
    until(f, () => {
      if (own(f).phase !== 'beat') return true;
      park(f);
      return false;
    }, 'the opening\'s end');
    expect(f.state.clock.tick - up).toBe(f.ctx.ticks(n(f, 'hydra.acid.open_s')));
    expect(f.fight.open).toBe(false);
    expect(coughs(f)).toEqual([up]);
  });

  it('through the role: a wake that misses the pool: the card\'s own recovery, not open, and no cough', () => {
    const h = hydra();
    const f = h.f;
    pooled(h);
    const body = middle(f);
    stage(f, body, at(body, 2 / 3, kitCardNumber('M3', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
    expect(acidOwn(f.fight).earned).toBe(false);
    untilPhase(f, 'recovery', 'fallback');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(kitCardDurationS('M3', 'Recovery')));
    expect(f.fight.open).toBe(false);
    expect(coughs(f)).toEqual([]);
  });

  it('only the wake\'s middle line counts: a line that comes within the disk\'s radius of its middle earns it, one that passes a hair beyond does not', () => {
    const h = hydra();
    const f = h.f;
    const pool = pooled(h);
    until(f, () => f.state.clock.tick >= pool.liveAt, 'the pool live');
    const c = pool.shape as Circle;
    const across = (away: number): Leap => {
      const foot = at(c, 1 / 3, away);
      return { from: at(foot, 1 / 3 + Math.PI / 2, 2 * c.r), to: at(foot, 1 / 3 - Math.PI / 2, 2 * c.r), rings: [], tellS: 0 };
    };
    h.leaps(across(c.r - NEAR));
    expect(acidOwn(f.fight).earned).toBe(true);
    h.leaps(across(c.r + NEAR));
    expect(acidOwn(f.fight).earned).toBe(false);
    // A wake that stops short of the disk: its line, were it longer, would pass through; the wake does not.
    const short: Leap = { from: at(c, 1 / 3, 3 * c.r), to: at(c, 1 / 3, c.r + NEAR), rings: [], tellS: 0 };
    h.leaps(short);
    expect(acidOwn(f.fight).earned).toBe(false);
    expect(h.recovers('fallback')).toBeNull();
  });

  it('the disk must be live when the wake locks: live from the glob\'s arrival it earns; a pool not yet live (laid so by the test) earns nothing, and a pool whose life has run earns nothing', () => {
    const h = hydra();
    const f = h.f;
    fan(f);
    untilPhase(f, 'recovery', 'fan');
    const pool = pools(f)[0]!;
    const c = pool.shape as Circle;
    const through: Leap = { from: at(c, 1 / 3, 2 * c.r), to: at(c, 1 / 3 + Math.PI, 2 * c.r), rings: [], tellS: 0 };
    // The role lays it live (ground told already); held back a tick by the test, it earns nothing.
    expect(f.state.clock.tick).toBe(pool.liveAt);
    pool.liveAt += 1;
    h.leaps(through);
    expect(acidOwn(f.fight).earned).toBe(false);
    pool.liveAt -= 1;
    h.leaps(through);
    expect(acidOwn(f.fight).earned).toBe(true);
    until(f, () => {
      if (f.state.clock.tick >= pool.endAt) return true;
      park(f);
      return false;
    }, 'the pool\'s end');
    h.leaps(through);
    expect(acidOwn(f.fight).earned).toBe(false);
  });

  it('the opening is hydra.acid.open_s, once a wake, and only in the Fall Back\'s recovery\'s place: no other attack\'s recovery is changed', () => {
    const h = hydra();
    const f = h.f;
    const pool = pooled(h);
    until(f, () => f.state.clock.tick >= pool.liveAt, 'the pool live');
    const c = pool.shape as Circle;
    h.leaps({ from: at(c, 1 / 3, 2 * c.r), to: at(c, 1 / 3 + Math.PI, 2 * c.r), rings: [], tellS: 0 });
    for (const attack of ['fan', 'burst', 'wall'] as const) expect(h.recovers(attack)).toBeNull();
    expect(coughs(f)).toEqual([]);
    expect(h.recovers('fallback')).toEqual({ openS: n(f, 'hydra.acid.open_s') });
    expect(coughs(f)).toEqual([f.state.clock.tick]);
    expect(h.recovers('fallback')).toBeNull();
    expect(coughs(f)).toEqual([f.state.clock.tick]);
  });
});

describe('Never (l.61): no new mark, no damage near the wake but the warned disks', () => {
  it('the pool asks no check of its own: its ring was counted with the fan at the fan\'s lock (the mark says `lands`), and it is laid on arrival with no second check, whatever one would answer then', () => {
    const h = hydra();
    const f = h.f;
    fan(f);
    // The fan's one check counted the ring with the fan's lines (beat.ts, BeatMark.lands; marksman.ts, lock).
    const ring = structuredClone(own(f).neutral[0]) as Circle;
    expect(ring).toMatchObject({ kind: 'circle', r: radius(f) });
    const asked = f.calls.wayOut.at(-1)!;
    expect(asked.answer).toBe(true);
    expect(asked.marks.filter((m) => m.kind === 'capsule')).toHaveLength(linesOf(f, 'fan').length);
    expect(asked.marks.filter((m) => m.kind === 'circle')).toEqual([ring]);
    const checks = f.calls.wayOut.length;
    f.answer = () => false;
    untilPhase(f, 'recovery', 'fan');
    expect(f.calls.wayOut).toHaveLength(checks);
    expect(pools(f)).toHaveLength(1);
    expect(pools(f)[0]!.shape).toEqual(ring);
    expect(acidPool(f.state, f.body)).toBe(pools(f)[0]);
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'fan' });
  });

  it('a ring with no way out is not locked: the check that counts the ring with the fan refuses both, no ring is shown and no pool comes', () => {
    const h = hydra();
    const f = h.f;
    const scene = apart(f);
    stage(f, scene.body, scene.rider);
    // The fan's lines alone have a way out; with the ring among them there is none.
    f.answer = (marks) => (marks.some((m) => m.kind === 'circle') ? false : undefined);
    tick(f);
    expect(f.calls.wayOut.some((c) => !c.answer && c.marks.some((m) => m.kind === 'circle'))).toBe(true);
    expect(own(f).neutral).toEqual([]);
    expect(acidOwn(f.fight).reserved).toBe(false);
    expect(pools(f)).toEqual([]);
  });

  it('the pool follows nobody: it lies where the ring was shown at the lock, wherever the rider rides after', () => {
    const h = hydra();
    const f = h.f;
    fan(f);
    const ring = structuredClone(own(f).neutral[0]) as Circle;
    until(f, () => {
      if (own(f).phase === 'recovery') return true;
      rideTo(f, at(middle(f), f.state.clock.tick / f.ctx.ticks(1), f.fight.ring!.r / 2));
      return false;
    }, 'the fan flown');
    expect(pools(f)).toHaveLength(1);
    expect(pools(f)[0]!.shape).toEqual(ring);
    until(f, () => {
      if (f.state.clock.tick >= pools(f)[0]!.liveAt) return true;
      rideTo(f, at(middle(f), f.state.clock.tick / f.ctx.ticks(1), f.fight.ring!.r / 2));
      return false;
    }, 'the pool live');
    expect(pools(f)[0]!.shape).toEqual(ring);
  });
});

describe('The kit\'s overrides (l.54, l.55) and the stronger form (l.62)', () => {
  it('the retreat is hydra.fallback.retreat_L in the card\'s place, in the card\'s own time', () => {
    const h = hydra();
    const f = h.f;
    expect(h.retreatL()).toBe(n(f, 'hydra.fallback.retreat_L'));
    fan(f);
    lastTickOf(f, 'recovery', 'fan');
    const body = middle(f);
    stage(f, body, at(body, 2 / 3, kitCardNumber('M3', 'When', 'within_L') / 2));
    tick(f);
    expect(far({ x: own(f).leap.x0, y: own(f).leap.y0 }, { x: own(f).leap.x1, y: own(f).leap.y1 })).toBeCloseTo(n(f, 'hydra.fallback.retreat_L'), 9);
    untilPhase(f, 'strike', 'fallback');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(kitCardNumber('M3', 'Strike', 'in_s')));
  });

  it('the Ten-Glob Wall: all its lines lock together and are the kit\'s; hydra.wall.first_globs of them, the outer ones, fly at the tell\'s end and the other hydra.wall.second_globs hydra.wall.second_volley_s later', () => {
    const h = hydra(true);
    const p = plain(true);
    for (const f of [h.f, p]) {
      until(f, () => {
        if (own(f).phase === 'tell' && own(f).attack === 'wall') return true;
        park(f);
        return false;
      }, 'the wall\'s tell');
    }
    const f = h.f;
    const mine = linesOf(f, 'wall');
    const kit = linesOf(p, 'wall');
    const first = n(f, 'hydra.wall.first_globs');
    const second = n(f, 'hydra.wall.second_globs');
    expect(mine).toHaveLength(first + second);
    expect(mine.map((l) => ({ line: l.shape, told: l.hazard.shape }))).toEqual(kit.map((l) => ({ line: l.shape, told: l.hazard.shape })));
    const tellEnd = own(f).until;
    // The kit's wall flies whole at the tell's end.
    for (const l of kit) expect(l.shot.liveAt).toBe(own(p).until);
    const later = f.ctx.ticks(n(f, 'hydra.wall.second_volley_s'));
    expect(later).toBeGreaterThan(0);
    const early = mine.filter((l) => l.shot.liveAt === tellEnd);
    const late = mine.filter((l) => l.shot.liveAt === tellEnd + later);
    expect(early).toHaveLength(first);
    expect(late).toHaveLength(second);
    // The outer ones: every early line lies farther off the wall's middle line of aim than every late one.
    const off = (l: (typeof mine)[number]) => Math.abs(Math.sin(Math.atan2(l.shape.y1 - l.shape.y0, l.shape.x1 - l.shape.x0) - own(f).aim));
    expect(Math.min(...early.map(off))).toBeGreaterThan(Math.max(...late.map(off)));
    // Every line shows from the lock: all are told now, none waits to be shown.
    for (const l of mine) expect(l.hazard.phase).toBe('tell');
  });

  it('a wall that is not the two volleys\' count of lines is left the kit\'s (PICK)', () => {
    const h = hydra(true);
    const line: Bolt = { x0: 0, y0: 0, x1: h.f.fight.ring!.r, y1: 0 };
    expect(h.lines('wall', [line])).toBeNull();
  });
});
