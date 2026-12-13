/**
 * A LUNGE WHOSE LANE A SOLID CUTS UNDER ITS MARK'S WIDTH IS NOT LAID (the lead's ruling of Dec 7, 2026,
 * 12:28 AM MT; the mapper's row O1885).
 *
 * THE FINDING (mine, counted on rides of LA1.2 and LA1.4 after the Ogre's short Charge, the lead's ruling of
 * Dec 6, 2026, 9:35 PM MT): a giant's lunge was told along a lane that a solid of the ring cut to a quarter
 * and less of its width: a mark wider than it is long, lying across the aim, as the Ogre's did.
 *
 * THE PLAN: game-plan/ENEMIES-bosses.md l.638 (card G2) "three Charge lanes (FX6-2, way A), each 1.3 L wide
 * and 2.25 L long"; l.641 "If a later lane fails the way-out check when it would show, that lane and the ones
 * after it are cancelled and recovery starts after the last lunge"; l.154 "a mark that would pass the ring
 * wall, a map wall or a solid block is drawn only up to it"; ENEMIES-behaviours.md l.152 "on a clear flank",
 * l.155 "Stop on solid terrain".
 *
 * THE RULING: "A lunge whose lane a SOLID cuts to under its marks width is not laid; by the plans own pattern
 * that lane and the ones after it are cancelled and recovery starts after the last lunge; where it is the
 * FIRST lane the card is not begun, as the Ogres charge is not begun under 1 length free of a solid. The ring
 * wall stays as it is."
 *
 * HELD HERE, on the boss's fixture, for the four lunges of the giants (the Giant Cut-in, the Giant Ram, the
 * Pounce Chain, the Wall Breaker): a first lane a prop cuts under the mark's width is not told and lays no
 * mark (an inherited slot stays open and tries on, as where its When does not hold; an added attack's place
 * takes the land's rest, as where its plain attack fails too); a later lane of a Pounce Chain so cut is
 * cancelled with the ones after it and the recovery starts after the last lunge; a lane of the width and more
 * is told with its clipped length and run, as before; a lane that the ring's wall alone cuts under the width
 * is told as before; and a giant so refused is not stalled: with the knight standing still it lays a lunge
 * again.
 *
 * Every number of the game is read by name. The shares of the width, the places in the ring and the side a
 * prop stands on are the test's own.
 */
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCardNumber, kitNumber, levels } from '../../../src/data/index';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The land of the finding. */
const LAND = 1;
/** Lanes under the mark's width, as shares of the width: the test's own. Each is longer than one tick of the lunge (held below), so each was told before the ruling. */
const SHORT = [1 / 4, 1 / 2, 9 / 10];
/** Lanes of the width and more, as shares of the width: the test's own. Each is shorter than the card's lane (held below), so the prop cuts it. */
const LONG = [101 / 100, 3 / 2];
/**
 * The places of the knight who stands still, the test's own: the side of the lunge's line the prop stands on,
 * how far off the ring's level line the giant and the knight stand (in L), and the share of its pace the giant
 * walks at (1: unslowed; under 1: slowed, as a weapon's slow leaves it, so that the land's rest is too short to
 * back the width off in).
 */
const STILL: readonly (readonly [number, number, number])[] = [1, -1].flatMap((side) => [0, 1 / 1000, -1 / 1000, 1 / 10, -1 / 10, 1 / 2, 1, -1].flatMap((off) => [1, 1 / 2].map((slow) => [side, off, slow] as const)));

/** How far off the lunge's line a prop's middle stands, as a share of the reach at which the two bodies touch: the test's own. */
const SIDE = 9 / 10;

const CUT_IN = 'Giant Cut-in, inherited giant Pack Flanker move';
const RAM = 'Giant Ram, inherited giant Telegraphed Charger move';
const cutIn = (field: string, name: string): number => enemyCardNumber(CUT_IN, field, name);
const ram = (field: string, name: string): number => enemyCardNumber(RAM, field, name);
const g2 = (field: string, name: string): number => kitCardNumber('G2', field, name);
const g3 = (field: string, name: string): number => kitCardNumber('G3', field, name);

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

type Behaviour = 'Pack Flanker' | 'Charger';

/** A giant of the land made of a behaviour, in its ring. */
function giant(of: Behaviour): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === of);
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${LAND}.${lv.level}` as LevelId });
    enter(f, fight);
    expect(own(f).kind).toBe('giant');
    expect(own(f).giant).toBe(of);
    return f;
  }
  throw new Error(`land ${LAND} has no giant made of the ${of}`);
}

/** The inherited lunge of a giant: its name in the bag, its lane's width and length, the far end of its When, the time of a whole lunge. */
function inherited(of: Behaviour): { attack: 'cutin' | 'ram'; wide: number; long: number; to: number; travelS: number } {
  return of === 'Pack Flanker'
    ? { attack: 'cutin', wide: cutIn('Strike', 'wide_L'), long: cutIn('Strike', 'long_L'), to: cutIn('When', 'to_L'), travelS: cutIn('Strike', 'for_s') }
    : { attack: 'ram', wide: ram('Strike', 'wide_L'), long: g3('Tell', 'long_L'), to: ram('When', 'to_L'), travelS: ram('Strike', 'in_s') };
}

/** The added lunge of a giant: its name in the bag, its lane's width and length, a distance at which its When holds, the time of a whole lunge. */
function added(f: BossFixture, of: Behaviour): { attack: 'pounce' | 'wallbreaker'; wide: number; long: number; at: number; travelS: number } {
  const ring = f.state.boss!.ring!;
  return of === 'Pack Flanker'
    ? { attack: 'pounce', wide: g2('Tell', 'wide_L'), long: g2('Tell', 'long_L'), at: (g2('When', 'from_L') + g2('When', 'to_L')) / 2, travelS: f.data.number('giant.pounce.travel_s') }
    : { attack: 'wallbreaker', wide: g3('Tell', 'wide_L'), long: g3('Tell', 'long_L'), at: (kitNumber('G3', 'When', 'from_L') + ring.r) / 2, travelS: g3('Strike', 'in_s') };
}

/** The way from the giant to the ring's middle; along x where it stands on it. */
function inward(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  return Math.hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

/** Run to the last tick before a place of the giant's loop begins, the rider on the giant: nearer than every range. */
function beforePlace(f: BossFixture, step: number): void {
  until(f, () => {
    rideTo(f, at(bossBody(f).pos, inward(f), 0));
    const o = own(f);
    const before = step === 0 ? o.phase === 'entry' : o.phase === 'rest' && o.step === step - 1;
    return before && o.until - f.state.clock.tick <= 1;
  }, `the last tick before place ${step}`);
}

/**
 * A Medium prop beside the line of a lunge from a place along an aim, on the side given (1 or -1), that the
 * giant's body run along that line meets after a travel of the length given: the lane the lunge would be told
 * with. The prop stands off the line, so that a knight on the line is clear of it.
 */
function beside(f: BossFixture, from: Vec, aim: number, travel: number, side: number): Solid {
  const b = bossBody(f);
  const r = f.data.number('prop_medium_radius_L');
  const reach = b.radius + r;
  const off = reach * SIDE * side;
  const fore = travel + Math.sqrt(reach * reach - off * off);
  const x = from.x + Math.cos(aim) * fore - Math.sin(aim) * off;
  const y = from.y + Math.sin(aim) * fore + Math.cos(aim) * off;
  const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(x, y, r) };
  // The giant's body at the lunge's start is clear of it.
  expect(solidGap(prop.shape, from.x, from.y, b.radius)).toBeGreaterThan(0);
  return prop;
}

/**
 * The giant a quarter of the ring west of its middle (and off the ring's level line by the length given), the
 * knight east of it at the distance given, still, and a prop beside the line between them, on the side given,
 * that cuts the lane to the length given. Gives the prop.
 */
function cut(f: BossFixture, lane: number, knightAt: number, side = 1, off = 0): Solid {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  const from = { x: ring.x - ring.r / 2, y: ring.y + off };
  const knight = { x: from.x + knightAt, y: from.y };
  const prop = beside(f, from, 0, lane, side);
  // The knight is clear of the prop.
  expect(solidGap(prop.shape, knight.x, knight.y, f.data.number('rider_body_radius_L'))).toBeGreaterThan(0);
  b.pos = { ...from };
  b.prev = { ...from };
  f.state.field.solids = [prop];
  rideTo(f, knight);
  rideTo(f, knight);
  return prop;
}

/** The marks of the boss that are told or live. */
function marks(f: BossFixture): number {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').length;
}

const isLunge = (attack: string): boolean => attack === 'cutin' || attack === 'ram' || attack === 'pounce' || attack === 'wallbreaker';

describe.each<Behaviour>(['Pack Flanker', 'Charger'])('the inherited lunge of the giant made of the %s: a lane a prop cuts under its mark\'s width is no lunge', (of) => {
  it('a lane under the width, longer than a tick of the lunge: the card is not begun and no mark is laid; the slot stays open, as where its When does not hold', () => {
    for (const share of SHORT) {
      const f = giant(of);
      const c = inherited(of);
      const lane = share * c.wide;
      expect(lane, `share ${share}`).toBeGreaterThan(c.long / f.ctx.ticks(c.travelS));
      expect(lane, `share ${share}`).toBeLessThan(c.wide);
      beforePlace(f, 0);
      cut(f, lane, c.to / 2);
      tick(f);
      expect(own(f).phase, `share ${share}`).toBe('approach');
      expect(own(f).attack, `share ${share}`).toBe(c.attack);
      expect(marks(f), `share ${share}`).toBe(0);
    }
  });

  it('a lane of the width and more is told with its clipped length and run to the prop, as before', () => {
    for (const share of LONG) {
      const f = giant(of);
      const c = inherited(of);
      const lane = share * c.wide;
      expect(lane, `share ${share}`).toBeLessThan(c.long);
      beforePlace(f, 0);
      cut(f, lane, c.to / 2);
      const stood = { ...bossBody(f).pos };
      tick(f);
      expect(own(f).phase, `share ${share}`).toBe('tell');
      expect(own(f).attack, `share ${share}`).toBe(c.attack);
      expect(own(f).chain.length, `share ${share}`).toBe(1);
      expect(Math.abs(own(f).chain[0]!.travel - lane), `share ${share}: the lane told is ${own(f).chain[0]!.travel} L`).toBeLessThanOrEqual(NEAR);
      expect(marks(f), `share ${share}`).toBe(1);
      until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the end of the lunge');
      expect(own(f).phase, `share ${share}`).toBe('recovery');
      // The body ran the lane's length.
      expect(Math.abs(away(bossBody(f).pos, stood) - lane), `share ${share}`).toBeLessThanOrEqual(NEAR);
    }
  });

  it('a lane that the ring wall alone cuts under the width is told as before (the ruling: "The ring wall stays as it is")', () => {
    const f = giant(of);
    const c = inherited(of);
    const b = bossBody(f);
    const ring = f.state.boss!.ring!;
    const body = f.data.number('rider_body_radius_L');
    const lane = (9 / 10) * c.wide;
    beforePlace(f, 0);
    // The giant's front the lane's length from the wall, east; the knight against its body, between it and the wall, in the ring.
    const from = { x: ring.x + ring.r - lane - b.hurtRadius, y: ring.y };
    const knight = { x: from.x + b.radius + body, y: ring.y };
    expect(away(knight, ring) + body).toBeLessThanOrEqual(ring.r);
    b.pos = { ...from };
    b.prev = { ...from };
    f.state.field.solids = [];
    rideTo(f, knight);
    rideTo(f, knight);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe(c.attack);
    expect(Math.abs(own(f).chain[0]!.travel - lane), `the lane told is ${own(f).chain[0]!.travel} L`).toBeLessThanOrEqual(NEAR);
    expect(own(f).chain[0]!.travel).toBeLessThan(c.wide);
    expect(marks(f)).toBe(1);
  });

  it.each(STILL)('the giant so refused is not stalled: the knight standing still, it lays a lunge again, of the width or more where a solid cuts it, and never walks into the prop (the prop on side %d, the giant %f L off the level line, at the share %f of its pace)', (side, off, slow) => {
    const f = giant(of);
    const c = inherited(of);
    const b = bossBody(f);
    beforePlace(f, 0);
    const prop = cut(f, c.wide / 2, c.to / 2, side, off);
    b.slowMult = slow;
    tick(f);
    expect(own(f).phase).toBe('approach');
    expect(marks(f)).toBe(0);
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    let ticks = 0;
    let least = Infinity;
    let far = 0;
    while (!(own(f).phase === 'tell' && isLunge(own(f).attack))) {
      expect(ticks, 'no lunge was told in a level\'s length').toBeLessThan(limit);
      b.slowMult = slow;
      tick(f);
      ticks += 1;
      least = Math.min(least, solidGap(prop.shape, b.pos.x, b.pos.y, b.radius));
      // While it backs off in a rest it takes no step nearer him: it backs, and where the way has opened it
      // stands until the loop's next place begins.
      const d = away(b.pos, f.state.rider.pos);
      if (own(f).phase === 'rest' && own(f).backs === true) expect(d, `tick ${ticks}: it stepped nearer him in the rest it backs off in`).toBeGreaterThanOrEqual(far);
      far = d;
    }
    const l = own(f).chain[0]!;
    console.log(`GIANT-LUNGE-SHORT-LANE: the giant made of the ${of} (the prop on side ${side}, ${off} L off the level line, at ${slow} of its pace), refused for a lane of half its mark's width, told a lunge again (${own(f).attack}) after ${ticks} ticks (${(ticks / f.data.stepHz).toFixed(2)} s), its lane ${l.travel.toFixed(3)} L; nearest to the prop ${least.toFixed(3)} L`);
    expect(least).toBeGreaterThan(-NEAR);
    // The lane it tells then is not one the prop cuts under its width: the body, run along it, does not meet
    // the prop short of the width (the step of the look is the test's own).
    const wide = own(f).attack === c.attack ? c.wide : added(f, of).wide;
    let touch = Infinity;
    for (let s = 0; s < wide && touch === Infinity; s += NEAR) if (solidGap(prop.shape, l.x + Math.cos(l.aim) * s, l.y + Math.sin(l.aim) * s, b.radius) <= 0) touch = s;
    expect(touch, 'the prop cuts the lane told under its width').toBe(Infinity);
  });
});

describe.each<Behaviour>(['Pack Flanker', 'Charger'])('the added lunge of the giant made of the %s: a first lane a prop cuts under its mark\'s width', (of) => {
  it('under the width: the card is not begun, and its plain lunge along the same lane is not begun either: the land\'s rest stands in the place and no mark is laid', () => {
    for (const share of SHORT) {
      const f = giant(of);
      const c = added(f, of);
      const lane = share * c.wide;
      expect(lane, `share ${share}`).toBeGreaterThan(c.long / f.ctx.ticks(c.travelS));
      beforePlace(f, 2);
      cut(f, lane, c.at);
      tick(f);
      expect(own(f).phase, `share ${share}`).toBe('rest');
      expect(own(f).attack, `share ${share}`).toBe('');
      expect(marks(f), `share ${share}`).toBe(0);
    }
  });

  it('so refused with its slow whole (slowMult 0), it stands on every tick of the rest it backs off in, and every place is a number; unslowed, the same rest backs it off', () => {
    // The manager's BUILD-53, 7 (d), in the lead's words of Dec 4, 2026, 8:47 AM MT: "each place of yours that
    // scales with a share takes a test at 0"; src/sim/contract/types.ts, "A root lasts until this tick. The
    // weapons write it, with slowMult 0 while it lasts". The place: index.ts, giveGround, its stride away from
    // the rider. Its stride toward the ring's middle is asked at 0 in tests/sim/boss/still-knight.test.ts.
    /**
     * The rest that stands in the added card's place, the knight still behind a prop that cuts the lane to
     * half its width, ridden at a share of the giant's pace: the ticks it backed off in, the way it went in
     * them, and whether every place was a number.
     */
    const rest = (slow: number): { ticks: number; went: number; finite: boolean } => {
      const f = giant(of);
      const c = added(f, of);
      const b = bossBody(f);
      beforePlace(f, 2);
      cut(f, c.wide / 2, c.at);
      // The rest ends by its own clock (the land's rest); the level's length bounds the loop beside it.
      const limit = f.ctx.ticks(f.data.number('level_length_s'));
      let ticks = 0;
      let went = 0;
      let finite = true;
      for (let i = 0; i < limit; i++) {
        const before = { ...b.pos };
        b.slowMult = slow;
        tick(f);
        if (!(own(f).phase === 'rest' && own(f).gives === true && own(f).backs === true)) break;
        ticks += 1;
        went += away(b.pos, before);
        if (!Number.isFinite(b.pos.x) || !Number.isFinite(b.pos.y)) finite = false;
      }
      return { ticks, went, finite };
    };
    const free = rest(1);
    const rooted = rest(0);
    // The control: unslowed, the same rest backs it off.
    expect(free.ticks, 'unslowed: ticks it backs off in').toBeGreaterThan(0);
    expect(free.went, 'unslowed: it backs off').toBeGreaterThan(0);
    expect(rooted.ticks, 'rooted: ticks it would back off in').toBeGreaterThan(0);
    expect(rooted.went, 'rooted: it stands').toBe(0);
    expect(rooted.finite && free.finite, 'every place a number').toBe(true);
    console.log(`READING a whole slow in the rest a refused giant backs off in (the giant made of the ${of}): rooted ${rooted.ticks} ticks, ${rooted.went} L; unslowed ${free.ticks} ticks, ${free.went.toFixed(2)} L`);
  });

  it('of the width and more: the card is told with its first lane clipped, as before', () => {
    for (const share of LONG) {
      const f = giant(of);
      const c = added(f, of);
      const lane = share * c.wide;
      expect(lane, `share ${share}`).toBeLessThan(c.long);
      beforePlace(f, 2);
      cut(f, lane, c.at);
      tick(f);
      expect(own(f).phase, `share ${share}`).toBe('tell');
      expect(own(f).attack, `share ${share}`).toBe(c.attack);
      expect(Math.abs(own(f).chain[0]!.travel - lane), `share ${share}: the lane told is ${own(f).chain[0]!.travel} L`).toBeLessThanOrEqual(NEAR);
      expect(marks(f), `share ${share}`).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('the Pounce Chain (card G2): a later lane a prop cuts under its width', () => {
  it('is cancelled with the ones after it, and the recovery starts after the last lunge (l.641); a later lane of the width and more is told from the end of the last, clipped', () => {
    for (const share of [...SHORT, ...LONG]) {
      const f = giant('Pack Flanker');
      const b = bossBody(f);
      const ring = f.state.boss!.ring!;
      const T = (s: number) => f.ctx.ticks(s);
      const long = g2('Tell', 'long_L');
      const wide = g2('Tell', 'wide_L');
      const lane = share * wide;
      expect(lane, `share ${share}`).toBeGreaterThan(long / T(f.data.number('giant.pounce.travel_s')));
      expect(lane, `share ${share}`).toBeLessThan(long);
      const apart = T(f.data.number('giant.pounce.travel_s')) + T(g2('Timeline', 'for_s'));
      // The first lane: from the lane's length west of the ring's middle, at a knight as far east of it, on a clear floor.
      beforePlace(f, 2);
      const from = { x: ring.x - long, y: ring.y };
      b.pos = { ...from };
      b.prev = { ...from };
      f.state.field.solids = [];
      rideTo(f, { x: ring.x + long, y: ring.y });
      rideTo(f, { x: ring.x + long, y: ring.y });
      tick(f);
      expect(own(f).phase, `share ${share}`).toBe('tell');
      expect(own(f).attack, `share ${share}`).toBe('pounce');
      expect(own(f).chain.length, `share ${share}`).toBe(1);
      expect(Math.abs(own(f).chain[0]!.travel - long), `share ${share}: the first lane is whole`).toBeLessThanOrEqual(NEAR);
      const t0 = f.state.clock.tick;
      until(f, () => f.state.clock.tick === t0 + apart - 1, 'the tick before the second lane shows');
      // The second lane: from the end of the first, square to it, at a knight a lane's length off; the prop
      // beside it on the side away from the first lane, so that the first lunge runs clear of it.
      const end = { x: from.x + long, y: from.y };
      const knight = { x: end.x, y: end.y + long };
      const prop = beside(f, end, Math.PI / 2, lane, -1);
      for (let s = 0; s <= long; s += long / T(f.data.number('giant.pounce.travel_s'))) expect(solidGap(prop.shape, from.x + s, from.y, b.radius), `share ${share}: the first lunge at ${s} L`).toBeGreaterThan(0);
      expect(solidGap(prop.shape, knight.x, knight.y, f.data.number('rider_body_radius_L'))).toBeGreaterThan(0);
      f.state.field.solids = [prop];
      rideTo(f, knight);
      rideTo(f, knight);
      tick(f);
      if (share < 1) {
        expect(own(f).chain.length, `share ${share}`).toBe(1);
        expect(own(f).chainOff, `share ${share}`).toBe(true);
        expect(marks(f), `share ${share}`).toBe(1);
        const h = f.state.hazards.find((x) => x.id === own(f).chain[0]!.hazard)!;
        until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the end of the first lunge');
        expect(f.state.clock.tick, `share ${share}`).toBe(h.endAt);
        expect(own(f).phase, `share ${share}`).toBe('recovery');
        expect(own(f).chain.length, `share ${share}`).toBe(1);
        expect(f.state.hazards.filter((x) => x.card === 'G2').length, `share ${share}`).toBe(1);
      } else {
        expect(own(f).chain.length, `share ${share}`).toBe(2);
        expect(own(f).chainOff, `share ${share}`).toBe(false);
        expect(Math.abs(own(f).chain[1]!.travel - lane), `share ${share}: the second lane told is ${own(f).chain[1]!.travel} L`).toBeLessThanOrEqual(NEAR);
        expect(away(own(f).chain[1]!, end), `share ${share}: from the end of the first`).toBeLessThanOrEqual(NEAR);
      }
    }
  });
});
