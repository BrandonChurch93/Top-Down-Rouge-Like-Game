// Break the Square (game-plan/boss-cards/LA8-dawnreach-terrace.md l.169 to l.175; addendum 014,
// kit/addenda/014-the-hierarchs-standard.md): the places tests/sim/boss/warlord-la8.test.ts leaves untried.
// Found by changing the source a sign at a time (work/reports/land-8.md, PIECE 7): that file rides a square
// whose middle is the floor's origin, comes in by the east side alone, lays its marks on the south side
// alone, and tries each line a hair to either side and never on it. Here:
//   1. the square about a ring that stands OFF the floor's origin, come into by each of its four sides;
//   2. the lines themselves: the knight exactly on a side's line, a stride exactly over a side's end, a
//      mark's rim exactly through a place, a post exactly its clear length from the knight;
//   3. the marks on the ends of a side that runs north to south, and every shape of a mark about a place
//      that is no middle of anything;
//   4. the seat's reader (`standardFits`) against a second reckoning of the test's own, for long solids at
//      every turn about a square off the origin, and the walls exactly the clear width away.
//
// The helpers are the ways of tests/sim/boss/warlord-la8.test.ts, kept here so that file stays as it is.
// Every number of the game is read from the data by its name. The multiples of NEAR and the turns of a
// spine are the test's own places and directions: no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { addHazard, buildData } from '../../../src/sim/contract/index';
import type { BossRing, Bounds, Hazard, Shape, Solid, SolidShape } from '../../../src/sim/contract/index';
import { dist } from '../../../src/sim/boss/role';
import { warlord } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { breakTheSquare, squareOwn, standardFits, standardPlace, standardStep } from '../../../src/sim/boss/warlord-la8';
import { NEAR, rideTo, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, unnamed, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;
type P = { x: number; y: number };

const LAND = 8;
const real = buildData();
/** The stand-ins of warlord-la8.test.ts (a stage of the test) for the numbers a data set may not name. */
const DATA = withStandIns({
  'hierarch.align_s': real.number('hierarch.broken_open_s'),
  'hierarch.reform_s': real.number('hierarch.post_offset_L'),
  'hierarch.post_clear_L': real.number('hierarch.inside_L'),
});

/** The sides as the player sees them, the screen's y growing downward: north, east, south, west. */
const OUT: readonly P[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
const SIDES = [[0, 'north'], [1, 'east'], [2, 'south'], [3, 'west']] as const;
const [N, E, SOUTH, W] = [0, 1, 2, 3] as const;
const across = (side: number) => (side + 2) % OUT.length;
const next = (side: number) => (side + 1) % OUT.length;
/** How many steps to either side of the ring's middle the last test tries: a count of the test's own. */
const ROUND = 7;

const sq = (f: F) => squareOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const half = (f: F) => n(f, 'hierarch.square_L') / 2;
const clearL = (f: F) => n(f, 'way_out_clear_L');
const keep = (f: F) => (unnamed('warlord.keep_L') ? half(f) + half(f) : n(f, 'warlord.keep_L'));
/** A stride of the knight's, as long as his speed gives in a tick. */
const stride = (f: F) => n(f, 'knight_ride_speed_L_s') / f.ctx.ticks(1);

/** The Hierarch: the Warlord's role with the Terrace's signature, stood in the ring's middle. */
function hierarch(): F {
  const f = landFixture((frame) => warlord(frame, [breakTheSquare()]), LAND, 'Warlord', false, DATA);
  f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.prev = { ...f.body.pos };
  return f;
}

/**
 * The Hierarch in a ring that stands off the floor's origin (a stage of the test): the ring moved east and
 * north by two unlike lengths of the data, the body with it, and the fight begun on it anew, as the role
 * begins it. The place of the square is then the signature's own finding, not the test's.
 */
function away(): F {
  const f = hierarch();
  const ring = f.fight.ring!;
  ring.x = keep(f) + half(f);
  ring.y = -(keep(f) + n(f, 'hierarch.square_L'));
  f.body.pos = { x: ring.x, y: ring.y };
  f.body.prev = { ...f.body.pos };
  f.fight.own = {};
  f.role.begin(f.state, f.ctx, f.fight, f.body);
  return f;
}

/** A place by a side of the square: so far out of its line (inward below nought), so far along it with the clock. */
function by(f: F, side: number, out: number, along = 0): P {
  const o = OUT[side]!;
  const t = OUT[next(side)]!;
  const c = sq(f).place!;
  return { x: c.x + o.x * (half(f) + out) + t.x * along, y: c.y + o.y * (half(f) + out) + t.y * along };
}

/** The knight stands at a place and stood there the tick before. */
function stand(f: F, pos: P): void {
  rideTo(f, pos);
  rideTo(f, pos);
}

/** The knight well outside a side of the square, as far from the Hierarch as it keeps him. */
const outside = (f: F, side: number): P => by(f, side, Math.max(half(f), keep(f) - half(f)));

/** Run to the tick the square forms, the knight outside a side of it. */
function formed(f: F, knight: number): F {
  stand(f, outside(f, knight));
  until(f, () => sq(f).formed, 'the square forms');
  return f;
}

/** One stride of the knight's from a place by a side to another, each [out of its line, along it], and the tick that sees it. */
function ride(f: F, side: number, from: readonly [number, number], to: readonly [number, number]): void {
  stand(f, by(f, side, from[0], from[1]));
  tick(f);
  rideTo(f, by(f, side, to[0], to[1]));
  tick(f);
}

/** A live hazard of the test's own: a dot on a place, its shape then laid by the test. */
function liveMark(f: F, at: P): Hazard {
  const shape: Shape = { kind: 'circle', x: at.x, y: at.y, r: NEAR };
  return addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'a mark of the test', class: 'Graze', phase: 'live', shape,
    liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(n(f, 'level_length_s')), once: false, own: {},
  });
}

/** Run to the tick the rings have stood in line: the swing that was under way, or the next, is over. */
function chime(f: F): void {
  until(f, () => sq(f).align !== null, 'the rings begin to swing');
  until(f, () => sq(f).align === null, 'the rings stand in line');
}

describe('Break the Square about a ring that stands off the floor\'s origin (LA8 l.170; addendum 014, rule 8)', () => {
  it('the place is the ring\'s middle, wherever the ring stands, and the seat\'s reader says it fits there', () => {
    const f = away();
    const ring = f.fight.ring!;
    expect(ring.x).not.toBe(0);
    expect(ring.y).not.toBe(0);
    expect(Math.abs(ring.x)).not.toBe(Math.abs(ring.y));
    expect(sq(f).place).toEqual({ x: ring.x, y: ring.y });
    expect(standardFits(f.ctx, ring, [], null, { x: ring.x, y: ring.y })).toBe(true);
    expect(standardPlace(f.ctx, ring, [], null)).toEqual({ x: ring.x, y: ring.y });
  });

  it.each(SIDES)('the knight outside the side %s (%s): the square forms open on the side across from him, and he is not in it', (side) => {
    const f = formed(away(), side);
    expect(sq(f).open).toBe(across(side));
    expect(sq(f).within).toBe(false);
    // In the square's middle he is in it; a stride outside any side's line he is not.
    stand(f, { ...sq(f).place! });
    tick(f);
    expect(sq(f).within).toBe(true);
    for (const [s] of SIDES) {
      stand(f, by(f, s, stride(f)));
      tick(f);
      expect(sq(f).within).toBe(false);
      stand(f, by(f, s, -stride(f)));
      tick(f);
      expect(sq(f).within).toBe(true);
    }
  });

  // The stride that comes over the open side's line is weighed where it crosses the line (l.171: "through
  // the open side"), not where it began or ended. Three strides, each one tick, on each of the four sides.
  it.each(SIDES)('the open side %s (%s): a slanting stride from beyond its end that crosses the line between its ends is through it', (open) => {
    const f = formed(away(), across(open));
    expect(sq(f).open).toBe(open);
    const s = stride(f);
    // From a stride outside the line and a stride beyond the end, to a stride inside and three along:
    // it crosses the line half way, one stride inside the end.
    ride(f, open, [s, -(half(f) + s)], [-s, -half(f) + s + s + s]);
    expect(sq(f)).toMatchObject({ formed: true, open, within: true, through: true });
  });

  it.each(SIDES)('the open side %s (%s): a stride that begins a hair outside the line near its far end and ends deep inside crosses where it began', (open) => {
    const f = formed(away(), across(open));
    const s = stride(f);
    // A tenth of the way along the stride it crosses, well inside the end; ten times as far along it would not.
    const hair = s / 10;
    ride(f, open, [hair, half(f) - s - s], [-(s - hair), half(f) - s]);
    expect(sq(f)).toMatchObject({ formed: true, open, within: true, through: true });
  });

  it.each(SIDES)('the open side %s (%s): a slanting stride that crosses its line beyond the end and comes in by the corner is not through it', (open) => {
    const f = formed(away(), across(open));
    const s = stride(f);
    // It crosses the open side's line one stride beyond the end, and the next side's line into the square.
    ride(f, open, [s, -(half(f) + s + s + s)], [-s, -half(f) + s]);
    expect(sq(f)).toMatchObject({ formed: true, open, within: true, through: false });
  });
});

describe('Break the Square, on the lines themselves (LA8 l.170, l.171)', () => {
  it.each(SIDES)('the knight exactly on the line of the side %s (%s) is in the square', (side) => {
    const f = formed(hierarch(), W);
    const on = by(f, side, 0);
    // The premise, in the test's own sums: he is the square's half from its middle, to the last digit.
    expect(Math.max(Math.abs(on.x - sq(f).place!.x), Math.abs(on.y - sq(f).place!.y))).toBe(half(f));
    stand(f, by(f, side, stride(f)));
    tick(f);
    expect(sq(f).within).toBe(false);
    stand(f, on);
    tick(f);
    expect(sq(f).within).toBe(true);
  });

  it.each([[-1, 'one end'], [1, 'the other end']] as const)('a straight stride over the open side\'s line exactly at %s (%s) is through it', (end, _name) => {
    const f = formed(hierarch(), W);
    expect(sq(f).open).toBe(E);
    const s = stride(f) / 2;
    ride(f, E, [s, end * half(f)], [-s, end * half(f)]);
    // The premise: he rode along the line of the next side, the square's half from its middle to the last digit.
    expect(Math.abs(f.state.rider.pos.y - sq(f).place!.y)).toBe(half(f));
    expect(Math.abs(f.state.rider.prev.y - sq(f).place!.y)).toBe(half(f));
    expect(sq(f)).toMatchObject({ formed: true, within: true, through: true });
  });

  it('a post exactly its clear length from the knight is not clear of him; a hair farther it is', () => {
    const f = formed(hierarch(), W);
    const L = n(f, 'hierarch.post_clear_L');
    // A place the clear length from a post to the last digit, by the measure the signature reads (the
    // role's `dist`), sought along the four ways from each post.
    let met = 0;
    for (let post = 0; post < sq(f).posts.length; post++) {
      for (const o of OUT) {
        const p = { x: sq(f).posts[post]!.x, y: sq(f).posts[post]!.y };
        const at = { x: p.x + o.x * L, y: p.y + o.y * L };
        if (dist(p, at) !== L) continue;
        stand(f, at);
        tick(f);
        const q = sq(f).posts[post]!;
        // The square stands as it stood: no chime turned it under the test.
        expect({ x: q.x, y: q.y }).toEqual(p);
        expect(q.clear).toBe(false);
        stand(f, { x: at.x + o.x * NEAR, y: at.y + o.y * NEAR });
        tick(f);
        expect(sq(f).posts[post]!.clear).toBe(true);
        met += 1;
      }
    }
    expect(met).toBeGreaterThan([].length);
  });
});

describe('Break the Square, Never (LA8 l.173): the live marks about a side', () => {
  it.each([[-1, 'its north end'], [1, 'its south end']] as const)('a live mark on an end of the east side (%s: %s) holds it at a call; a mark just past the end holds nothing', (end, _name) => {
    const f = hierarch();
    stand(f, outside(f, W));
    liveMark(f, by(f, E, 0, end * half(f)));
    until(f, () => sq(f).formed, 'the square forms');
    // The side most away from a knight in the west is the east one (l.170).
    expect(sq(f).open).not.toBe(E);
    const g = hierarch();
    stand(g, outside(g, W));
    liveMark(g, by(g, E, 0, end * (half(g) + NEAR + NEAR)));
    until(g, () => sq(g).formed, 'the square forms');
    expect(sq(g).open).toBe(E);
  });

  // Every shape of a mark (src/sim/contract/types.ts, AnyShape), laid about the END of the south side of a
  // square off the floor's origin: a place that is the middle of nothing, neither of the floor nor of the
  // square nor of the side. The lengths are the test's own hairs.
  const H = NEAR + NEAR + NEAR + NEAR;
  const SHAPES: readonly (readonly [string, (p: P, c: P, f: F) => unknown, boolean])[] = [
    ['a thin ring about a point beside the place, its line through the place', (p) => ({ kind: 'ring', x: p.x + 3 * NEAR, y: p.y - H, rInner: 5 * NEAR - NEAR / 2, rOuter: 5 * NEAR + NEAR / 2 }), true],
    ['the same ring a hair smaller', (p) => ({ kind: 'ring', x: p.x + 3 * NEAR, y: p.y - H, rInner: H - NEAR / 2, rOuter: H + NEAR / 2 }), false],
    ['a narrow sector from a point beside the place, aimed at the place', (p) => ({ kind: 'sector', x: p.x + 3 * NEAR, y: p.y - H, rInner: H, rOuter: 6 * NEAR, dir: Math.atan2(H, -3 * NEAR), halfAngle: NEAR }), true],
    ['the same sector aimed the other way', (p) => ({ kind: 'sector', x: p.x + 3 * NEAR, y: p.y - H, rInner: H, rOuter: 6 * NEAR, dir: Math.atan2(-H, 3 * NEAR), halfAngle: NEAR }), false],
    ['a wide sector from the square\'s middle aimed a quarter turn off the place, its arc through the place\'s length', (_p, c, f) => ({ kind: 'sector', x: c.x, y: c.y, rInner: half(f) * Math.SQRT2 - NEAR, rOuter: half(f) * Math.SQRT2 + NEAR, dir: -Math.PI / 4, halfAngle: (3 * Math.PI) / 8 }), false],
    ['a capsule along the side, the place at its middle', (p) => ({ kind: 'capsule', x0: p.x - H, y0: p.y, x1: p.x + H, y1: p.y, r: NEAR }), true],
    ['a capsule across the side, the place at its middle', (p) => ({ kind: 'capsule', x0: p.x, y0: p.y - H, x1: p.x, y1: p.y + H, r: NEAR }), true],
    ['a capsule turned an eighth, the place at its middle', (p) => ({ kind: 'capsule', x0: p.x - H, y0: p.y - H, x1: p.x + H, y1: p.y + H, r: NEAR }), true],
    ['a capsule turned an eighth the other way, the place at its middle', (p) => ({ kind: 'capsule', x0: p.x + H, y0: p.y - H, x1: p.x - H, y1: p.y + H, r: NEAR }), true],
    ['a capsule along the side that ends short of the place', (p) => ({ kind: 'capsule', x0: p.x - 3 * H, y0: p.y, x1: p.x - H, y1: p.y, r: NEAR }), false],
    ['a capsule of no length on the place', (p) => ({ kind: 'capsule', x0: p.x, y0: p.y, x1: p.x, y1: p.y, r: NEAR }), true],
    ['a capsule of no length beside the place, past its radius', (p) => ({ kind: 'capsule', x0: p.x + H, y0: p.y, x1: p.x + H, y1: p.y, r: NEAR }), false],
    ['a box turned an eighth, the place on its long line past its length', (p) => ({ kind: 'box', x: p.x + 3 * NEAR, y: p.y + 3 * NEAR, hx: NEAR, hy: NEAR, w: NEAR }), false],
    ['a box turned an eighth, the place on its long line within its length', (p) => ({ kind: 'box', x: p.x + 3 * NEAR, y: p.y + 3 * NEAR, hx: H, hy: H, w: NEAR }), true],
  ];
  it.each(SHAPES)('off the origin, about the end of the south side: %s', (_name, shape, holds) => {
    const f = formed(away(), W);
    expect(sq(f).open).toBe(E);
    stand(f, outside(f, N));
    const end = by(f, SOUTH, 0, half(f));
    expect(half(f)).toBeGreaterThan(8 * H);
    liveMark(f, end).shape = shape(end, sq(f).place!, f) as Hazard['shape'];
    chime(f);
    // The knight in the north: the square would turn its open side south, were no live mark on it.
    expect(sq(f).open).toBe(holds ? E : SOUTH);
  });

  // The rims themselves, about the MIDDLE of the south side of a square on the floor's origin, where the
  // test's own sums are whole: each mark's line runs through the place to the last digit, and a mark's line
  // is of the mark (the rider's reader reads it so, src/sim/rider/geometry.ts).
  const RIMS: readonly (readonly [string, (p: P, c: P, f: F) => unknown])[] = [
    ['a circle, the place on its rim', (p) => ({ kind: 'circle', x: p.x + H, y: p.y, r: H })],
    ['a ring of no width, the place on it', (_p, c, f) => ({ kind: 'ring', x: c.x, y: c.y, rInner: half(f), rOuter: half(f) })],
    ['a sector, the place on its inner arc', (p, c, f) => ({ kind: 'sector', x: c.x, y: c.y, rInner: half(f), rOuter: half(f) + H, dir: Math.atan2(p.y - c.y, p.x - c.x), halfAngle: NEAR })],
    ['a sector, the place on its outer arc', (p, c, f) => ({ kind: 'sector', x: c.x, y: c.y, rInner: half(f) - H, rOuter: half(f), dir: Math.atan2(p.y - c.y, p.x - c.x), halfAngle: NEAR })],
    ['a sector of no width of angle, the place on its one line', (p, c, f) => ({ kind: 'sector', x: c.x, y: c.y, rInner: half(f) - H, rOuter: half(f) + H, dir: Math.atan2(p.y - c.y, p.x - c.x), halfAngle: 0 })],
    ['a capsule of no length, the place on its rim', (p) => ({ kind: 'capsule', x0: p.x + H, y0: p.y, x1: p.x + H, y1: p.y, r: H })],
    ['a box along the side, the place on its end', (p) => ({ kind: 'box', x: p.x + H, y: p.y, hx: H, hy: 0, w: NEAR })],
    ['a box across the side, the place on its long edge', (p) => ({ kind: 'box', x: p.x + NEAR, y: p.y, hx: 0, hy: H, w: NEAR })],
  ];
  it.each(RIMS)('on the origin, about the middle of the south side: %s, is a live mark there', (_name, shape) => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    const mid = by(f, SOUTH, 0);
    expect(mid).toEqual({ x: sq(f).place!.x, y: sq(f).place!.y + half(f) });
    liveMark(f, mid).shape = shape(mid, sq(f).place!, f) as Hazard['shape'];
    chime(f);
    expect(sq(f).open).toBe(E);
  });
});

// Addendum 014, rules 1 to 4 (kit/addenda/014-the-hierarchs-standard.md): where the square may stand. The
// fields are stages of the test: a ring off the floor's origin, solids and walls laid by hand about it.
describe('The seat of the Hierarch\'s standard, off the floor\'s origin and on its lines (addendum 014)', () => {
  const solids = (shapes: SolidShape[]): Solid[] => shapes.map((shape, id) => ({ id, class: 'small', shape }));
  /** The ring of the fixture moved off the floor's origin (a stage of the test). */
  const ringAway = (f: F): BossRing => ({ ...f.fight.ring!, x: keep(f) + half(f), y: -(keep(f) + n(f, 'hierarch.square_L')) });

  // THE SECOND RECKONING, the test's own, by another road than the source's: a long solid is too near when
  // its spine cuts the square (an end in it, or the spine across one of its four sides, by the turn of
  // three points), or else when the nearest of the spine to a corner, or of the square to a spine's end,
  // less its radius, is under the clear width.
  const turn = (a: P, b: P, c: P) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const cuts = (a: P, b: P, c: P, d: P) => turn(a, b, c) * turn(a, b, d) <= 0 && turn(c, d, a) * turn(c, d, b) <= 0;
  const toSpine = (p: P, a: P, b: P) => {
    const len = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    const t = Math.min(1, Math.max(0, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / len));
    return Math.hypot(p.x - (a.x + (b.x - a.x) * t), p.y - (a.y + (b.y - a.y) * t));
  };
  function gapOf(c: P, h: number, a: P, b: P, r: number): number {
    const corners = [{ x: c.x - h, y: c.y - h }, { x: c.x + h, y: c.y - h }, { x: c.x + h, y: c.y + h }, { x: c.x - h, y: c.y + h }];
    const inside = (p: P) => Math.abs(p.x - c.x) <= h && Math.abs(p.y - c.y) <= h;
    const toSquare = (p: P) => Math.hypot(Math.max(Math.abs(p.x - c.x) - h, 0), Math.max(Math.abs(p.y - c.y) - h, 0));
    if (inside(a) || inside(b) || corners.some((k, i) => cuts(a, b, k, corners[(i + 1) % corners.length]!))) return -r;
    return Math.min(toSquare(a), toSquare(b), ...corners.map((k) => toSpine(k, a, b))) - r;
  }

  it('a long solid at every turn and every length off a square off the origin: the seat\'s reader and the test\'s second reckoning say the same', () => {
    const f = hierarch();
    const ring = ringAway(f);
    const c = { x: ring.x, y: ring.y };
    const h = half(f);
    const clear = clearL(f);
    // The turns of the spine (whole steps east and south, the test's own) and how far off the middle it lies.
    const turns: readonly P[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 6, y: 1 }, { x: 1, y: 6 }, { x: 6, y: -1 }, { x: 1, y: -6 }, { x: 1, y: 1 }, { x: 1, y: -1 }, { x: 2, y: 1 }, { x: 1, y: -2 }];
    const offs = [0, h / 2, h, h + clear / 2, h + clear, h + clear + clear, h + h + clear].flatMap((o) => (o === 0 ? [o] : [o, -o]));
    const radii = [NEAR, n(f, 'rider_body_radius_L')];
    let yes = 0;
    let no = 0;
    for (const d of turns) {
      const len = Math.hypot(d.x, d.y);
      const u = { x: d.x / len, y: d.y / len };
      for (const off of offs) for (const r of radii) for (const way of [1, -1]) {
        const mid = { x: c.x - u.y * off, y: c.y + u.x * off };
        const shape: SolidShape = { kind: 'capsule', x: mid.x, y: mid.y, hx: way * u.x * ring.r, hy: way * u.y * ring.r, r };
        const gap = gapOf(c, h, { x: mid.x - shape.hx, y: mid.y - shape.hy }, { x: mid.x + shape.hx, y: mid.y + shape.hy }, r);
        // A spine whose gap is the clear width to within a hair is left to the tests that try a hair each side.
        if (Math.abs(gap - clear) < NEAR) continue;
        const want = gap >= clear;
        expect(standardFits(f.ctx, ring, solids([shape]), null, c), `turn ${d.x} ${d.y}, off ${off}, radius ${r}, way ${way}: gap ${gap}`).toBe(want);
        if (want) yes += 1;
        else no += 1;
      }
    }
    // Both answers are met, and among the noes are spines that cut the square clear of every corner.
    expect(yes).toBeGreaterThan(turns.length);
    expect(no).toBeGreaterThan(turns.length);
  });

  it('a thick long solid through the square\'s middle, its ends far outside, fails it: no radius makes a cut a gap', () => {
    const f = hierarch();
    const ring = ringAway(f);
    const c = { x: ring.x, y: ring.y };
    expect(standardFits(f.ctx, ring, [], null, c)).toBe(true);
    for (const r of [clearL(f) / 2, clearL(f), clearL(f) + clearL(f)]) {
      for (const [hx, hy] of [[ring.r, 0], [0, ring.r], [ring.r, ring.r]] as const) {
        expect(standardFits(f.ctx, ring, solids([{ kind: 'capsule', x: c.x, y: c.y, hx, hy, r }]), null, c)).toBe(false);
      }
    }
  });

  it('a wall of the map exactly the clear width from a side is far enough; so is a round solid exactly that far', () => {
    const f = hierarch();
    const ring = f.fight.ring!;
    const h = half(f);
    const clear = clearL(f);
    const step = standardStep(f.ctx);
    const none: Bounds = { x0: null, y0: null, x1: null, y1: null };
    const radii = [n(f, 'rider_body_radius_L'), n(f, 'hierarch.post_offset_L'), n(f, 'hierarch.inside_L'), h, clear];
    // Places a few steps about the ring's middle are tried until the test's own sums give the clear width
    // to the last digit: the sums are the rule's (the side's line less the wall's, the wall's less the
    // side's). Each wall and the solid are owed one such place at least.
    const met = { x0: 0, x1: 0, y0: 0, y1: 0, solid: 0 };
    for (let k = -ROUND; k <= ROUND; k++) {
      const c = { x: ring.x + k * step, y: ring.y - k * step };
      expect(standardFits(f.ctx, ring, [], none, c)).toBe(true);
      const x0 = c.x - h - clear;
      if (c.x - h - x0 === clear) {
        met.x0 += 1;
        expect(standardFits(f.ctx, ring, [], { ...none, x0 }, c)).toBe(true);
      }
      const x1 = c.x + h + clear;
      if (x1 - (c.x + h) === clear) {
        met.x1 += 1;
        expect(standardFits(f.ctx, ring, [], { ...none, x1 }, c)).toBe(true);
      }
      const y0 = c.y - h - clear;
      if (c.y - h - y0 === clear) {
        met.y0 += 1;
        expect(standardFits(f.ctx, ring, [], { ...none, y0 }, c)).toBe(true);
      }
      const y1 = c.y + h + clear;
      if (y1 - (c.y + h) === clear) {
        met.y1 += 1;
        expect(standardFits(f.ctx, ring, [], { ...none, y1 }, c)).toBe(true);
      }
      // A round solid of each of a few sizes (lengths of the data, stand-ins for a prop's), east and west.
      for (const r of radii) for (const way of [1, -1]) {
        const px = c.x + way * (h + clear + r);
        if (Math.abs(px - c.x) - h - r === clear) {
          met.solid += 1;
          expect(standardFits(f.ctx, ring, solids([{ kind: 'circle', x: px, y: c.y, r }]), none, c)).toBe(true);
        }
      }
    }
    for (const count of Object.values(met)) expect(count).toBeGreaterThan([].length);
  });
});
