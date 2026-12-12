// Break the Square, Never (game-plan/boss-cards/LA8-dawnreach-terrace.md l.173): "the open side is never
// inside a live mark when the square re-forms". A side lies in a live mark at its middle or at either end
// (src/sim/boss/warlord-la8.ts, inLiveMark), and a mark is any shape of the contract: a circle, a ring, a
// sector, a capsule or a box (src/sim/contract/types.ts, AnyShape).
//
// WHAT THIS FILE HOLDS: where each shape ends. tests/sim/boss/warlord-la8-live-mark.test.ts lays a small
// circle on the place and asks which effect holds a side; no test laid another shape, or a circle whose edge
// alone reaches the place. A sweep of single changed lines (the lead's sb33 of Dec 10, 2026) found every
// line of the reader of the four other shapes changed with no test red. Each clause here lays one live mark
// that reaches the middle of the side most away from the knight by one rule alone, and asks where the call
// opens the square: an edge counts in (the rider's reader counts a touch so, src/sim/rider/geometry.ts).
//
// The helpers are the ways of tests/sim/boss/warlord-la8-live-mark.test.ts. Every number of the game is read
// from the data by its name; the lengths of a made mark are parts of the square's half, and its steps are a
// right triangle of sides three, four and five, so that a place on an edge is on it to the last bit.
import { describe, expect, it, vi } from 'vitest';
import { addHazard, buildData } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard } from '../../../src/sim/contract/index';
import { warlord } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { breakTheSquare, squareOwn } from '../../../src/sim/boss/warlord-la8';
import { NEAR, rideTo, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, unnamed, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

// The made marks' measures, as parts of the square's half `h` (no measure of the game): the step from the
// place to a mark's middle is (3, 4) sixteenths of `h` over and down, five sixteenths long, so a mark of
// that reach about that middle has the place on its edge and each end of the side (a whole `h` off) outside.
const PART = 16;
const [THREE, FOUR, FIVE] = [3, 4, 5] as const;
/** A quarter of a whole turn and an eighth of it: the half arcs of the made sectors. */
const QUARTER_TURN = Math.PI / 2;
const SLIM = Math.PI / 4;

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
const [N, E, SOUTH, W] = [0, 1, 2, 3] as const;

const sq = (f: F) => squareOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const half = (f: F) => n(f, 'hierarch.square_L') / 2;
const keep = (f: F) => (unnamed('warlord.keep_L') ? half(f) + half(f) : n(f, 'warlord.keep_L'));

/** The Hierarch: the Warlord's role with the Terrace's signature, stood in the ring's middle. */
function hierarch(): F {
  const f = landFixture((frame) => warlord(frame, [breakTheSquare()]), LAND, 'Warlord', false, DATA);
  f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.prev = { ...f.body.pos };
  return f;
}

/**
 * The same Hierarch in a ring whose middle lies off both axes of the ground (a stage of the test): the ring
 * moved three and four halves of the square over and down, the fight's bag emptied and the fight begun on it,
 * as tests/sim/boss/warlord-la8-standard.test.ts begins a fight on a field of its own (lockedOn). About a
 * middle on an axis the three places of a side mirror one another, and a reader that mistook a sign would
 * find the mirrored place and answer the same.
 */
function hierarchOffTheAxes(): F {
  const f = hierarch();
  const ring = f.fight.ring!;
  ring.x += THREE * half(f);
  ring.y += FOUR * half(f);
  f.body.pos = { x: ring.x, y: ring.y };
  f.body.prev = { ...f.body.pos };
  f.fight.own = {};
  delete f.fight.standard;
  f.role.begin(f.state, f.ctx, f.fight, f.body);
  return f;
}

/** The middle of a side of the square about the standard's place, so far out of its line. */
function by(f: F, side: number, out: number): P {
  const o = OUT[side]!;
  const c = sq(f).place ?? f.body.pos;
  return { x: c.x + o.x * (half(f) + out), y: c.y + o.y * (half(f) + out) };
}

/** The knight well outside a side of the square, as far from the Hierarch as it keeps him: it stands where it is. */
function stand(f: F, side: number): void {
  const pos = by(f, side, Math.max(half(f), keep(f) - half(f)));
  rideTo(f, pos);
  rideTo(f, pos);
}

/** A live hazard of the test's own, one that hurts, of the shape given. */
function liveMark(f: F, shape: AnyShape): Hazard {
  return addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'a mark of the test', class: 'Graze', phase: 'live', shape,
    liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(n(f, 'level_length_s')), once: false, own: {},
  });
}

type Made = { over: number; down: number; reach: number; unit: number };
const made = (f: F): Made => {
  const unit = half(f) / PART;
  return { over: THREE * unit, down: FOUR * unit, reach: FIVE * unit, unit };
};

/**
 * The cases at the middle of the east side: a name, the mark as a shape about the place `p`, and whether it
 * holds the side. Where it holds, it reaches no other place of the side than the one named.
 */
type Case = readonly [string, (p: P, m: Made) => AnyShape, boolean];
const CASES: readonly Case[] = [
  // A circle.
  ['a circle whose edge passes through the place', (p, m) => ({ kind: 'circle', x: p.x + m.over, y: p.y + m.down, r: m.reach }), true],
  ['a circle that ends a hair short of the place', (p, m) => ({ kind: 'circle', x: p.x + m.over, y: p.y + m.down, r: m.reach - NEAR }), false],
  // A ring: the ground between two circles.
  ['a ring whose outer edge passes through the place', (p, m) => ({ kind: 'ring', x: p.x + m.over, y: p.y + m.down, rInner: m.reach / 2, rOuter: m.reach }), true],
  ['a ring whose inner edge passes through the place', (p, m) => ({ kind: 'ring', x: p.x + m.over, y: p.y + m.down, rInner: m.reach, rOuter: m.reach + m.reach }), true],
  ['a ring with the place in its hole', (p, m) => ({ kind: 'ring', x: p.x, y: p.y, rInner: m.reach, rOuter: m.reach + m.reach }), false],
  ['a ring that ends a hair short of the place', (p, m) => ({ kind: 'ring', x: p.x + m.over, y: p.y + m.down, rInner: m.reach / 2, rOuter: m.reach - NEAR }), false],
  // A sector: a slice of a ring about a direction.
  ['a sector whose outer arc passes through the place', (p, m) => ({ kind: 'sector', x: p.x + m.over, y: p.y + m.down, rInner: m.reach / 2, rOuter: m.reach, dir: Math.atan2(-m.down, -m.over), halfAngle: SLIM }), true],
  ['a sector whose inner arc passes through the place', (p, m) => ({ kind: 'sector', x: p.x + m.over, y: p.y + m.down, rInner: m.reach, rOuter: m.reach + m.reach, dir: Math.atan2(-m.down, -m.over), halfAngle: SLIM }), true],
  ['a sector that points away from the place', (p, m) => ({ kind: 'sector', x: p.x + m.over, y: p.y + m.down, rInner: m.reach / 2, rOuter: m.reach, dir: Math.atan2(m.down, m.over), halfAngle: SLIM }), false],
  ['a sector of no width whose one line passes through the place', (p, m) => ({ kind: 'sector', x: p.x - m.reach, y: p.y, rInner: 0, rOuter: m.reach + m.reach, dir: 0, halfAngle: 0 }), true],
  ['a sector whose point is the place', (p, m) => ({ kind: 'sector', x: p.x, y: p.y, rInner: 0, rOuter: m.reach, dir: 0, halfAngle: SLIM }), true],
  // A half disc about a slanted direction (three over, four down), the place a quarter turn and less from it.
  ['a half disc about a slanted direction with the place in its near half', (p, m) => ({ kind: 'sector', x: p.x + m.reach, y: p.y - m.reach, rInner: 0, rOuter: m.reach + m.reach, dir: Math.atan2(m.down, m.over), halfAngle: QUARTER_TURN }), true],
  // A capsule: a round body about a line between two ends.
  ['a slanted capsule whose side passes through the place', (p, m) => ({ kind: 'capsule', x0: p.x + m.over - FOUR * m.unit, y0: p.y + m.down + THREE * m.unit, x1: p.x + m.over + FOUR * m.unit, y1: p.y + m.down - THREE * m.unit, r: m.reach }), true],
  ['a slanted capsule that ends a hair short of the place', (p, m) => ({ kind: 'capsule', x0: p.x + m.over - FOUR * m.unit, y0: p.y + m.down + THREE * m.unit, x1: p.x + m.over + FOUR * m.unit, y1: p.y + m.down - THREE * m.unit, r: m.reach - NEAR }), false],
  ['a capsule of no length whose edge passes through the place', (p, m) => ({ kind: 'capsule', x0: p.x + m.over, y0: p.y + m.down, x1: p.x + m.over, y1: p.y + m.down, r: m.reach }), true],
  ['an upright capsule whose side passes through the place', (p, m) => ({ kind: 'capsule', x0: p.x + m.reach, y0: p.y - m.unit, x1: p.x + m.reach, y1: p.y + m.unit, r: m.reach }), true],
  ['an upright capsule that ends a hair short of the place', (p, m) => ({ kind: 'capsule', x0: p.x + m.reach, y0: p.y - m.unit, x1: p.x + m.reach, y1: p.y + m.unit, r: m.reach - NEAR }), false],
  // A box: a middle, the half length along its long side as a vector, the half width across.
  ['a slanted box whose end passes through the place', (p, m) => ({ kind: 'box', x: p.x + m.over, y: p.y + m.down, hx: m.over, hy: m.down, w: m.unit }), true],
  ['a slanted box whose end falls short of the place by its own half length', (p, m) => ({ kind: 'box', x: p.x + m.over + m.over, y: p.y + m.down + m.down, hx: m.over, hy: m.down, w: m.unit }), false],
  ['a slanted box whose long side passes through the place', (p, m) => ({ kind: 'box', x: p.x + m.over, y: p.y + m.down, hx: FOUR * m.unit, hy: -THREE * m.unit, w: m.reach }), true],
  ['a slanted box whose long side lies a hair short of the place', (p, m) => ({ kind: 'box', x: p.x + m.over, y: p.y + m.down, hx: FOUR * m.unit, hy: -THREE * m.unit, w: m.reach - NEAR }), false],
];

/** The cases at the south end of the east side, a whole half of the square down from its middle, in a ring off the ground's axes. */
const AT_THE_END: readonly Case[] = [
  ['a ring whose outer edge passes through the end', (p, m) => ({ kind: 'ring', x: p.x + m.over, y: p.y + m.down, rInner: m.reach / 2, rOuter: m.reach }), true],
  ['a sector whose outer arc passes through the end', (p, m) => ({ kind: 'sector', x: p.x + m.over, y: p.y + m.down, rInner: m.reach / 2, rOuter: m.reach, dir: Math.atan2(-m.down, -m.over), halfAngle: SLIM }), true],
  ['a capsule of no length whose edge passes through the end', (p, m) => ({ kind: 'capsule', x0: p.x + m.over, y0: p.y + m.down, x1: p.x + m.over, y1: p.y + m.down, r: m.reach }), true],
];

describe('Break the Square, Never (LA8 l.173): where a live mark of each shape ends', () => {
  it.each(CASES)('at a call, %s', (_name, shape, holds) => {
    const f = hierarch();
    stand(f, W);
    liveMark(f, shape(by(f, E, 0), made(f)));
    until(f, () => sq(f).formed, 'the square forms');
    // The side most away from a knight in the west is the east one (l.170).
    if (holds) expect(sq(f).open).not.toBe(E);
    else expect(sq(f).open).toBe(E);
  });

  it.each(AT_THE_END)('at a call in a ring off the ground\'s axes, %s of the side', (_name, shape, holds) => {
    const f = hierarchOffTheAxes();
    stand(f, W);
    const mid = by(f, E, 0);
    const end = { x: mid.x, y: mid.y + half(f) };
    // The scene would prove nothing where the square's middle lay on an axis of the ground.
    expect(sq(f).place).toEqual({ x: f.fight.ring!.x, y: f.fight.ring!.y });
    expect(mid.x * mid.y).not.toBe(0);
    liveMark(f, shape(end, made(f)));
    until(f, () => sq(f).formed, 'the square forms');
    expect(sq(f).open !== E).toBe(holds);
  });

  // The three places of a side (l.173: its middle or either end). The side most away from a knight in the
  // west is the east one, whose ends lie up and down the ground; from a knight in the north it is the south
  // one, whose ends lie across it.
  it.each([
    ['the north end of the east side', W, E, { x: 0, y: -1 }],
    ['the south end of the east side', W, E, { x: 0, y: 1 }],
    ['the west end of the south side', N, SOUTH, { x: -1, y: 0 }],
    ['the east end of the south side', N, SOUTH, { x: 1, y: 0 }],
  ] as const)('at a call in a ring off the ground\'s axes, a small mark on %s holds that side', (_name, knight, side, along) => {
    const f = hierarchOffTheAxes();
    stand(f, knight);
    const mid = by(f, side, 0);
    liveMark(f, { kind: 'circle', x: mid.x + along.x * half(f), y: mid.y + along.y * half(f), r: NEAR });
    until(f, () => sq(f).formed, 'the square forms');
    expect(sq(f).open).not.toBe(side);
  });

  it.each([
    ['west', W, E], ['north', N, SOUTH], ['east', E, W], ['south', SOUTH, N],
  ] as const)('with no mark at all in a ring off the ground\'s axes, a knight in the %s is given the side across from him', (_name, knight, side) => {
    const f = hierarchOffTheAxes();
    stand(f, knight);
    until(f, () => sq(f).formed, 'the square forms');
    expect(sq(f).open).toBe(side);
  });

  // The PICK of awaySides (l.170 names no rule between sides that face equally away): the side open now
  // before another. A knight on the standard's own place is no way off it at all, so no side faces him more
  // than another, and a square that never stood has its first side open: north.
  it('with no mark at all, a knight on the standard\'s own place faces no side: the call opens the first side, north', () => {
    const f = hierarch();
    const c = sq(f).place!;
    rideTo(f, { x: c.x, y: c.y });
    rideTo(f, { x: c.x, y: c.y });
    until(f, () => sq(f).formed, 'the square forms');
    expect(f.state.rider.pos).toEqual({ x: c.x, y: c.y });
    expect(sq(f).open).toBe(N);
  });
});
