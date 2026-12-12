// Break the Square, the signature of land 8 (game-plan/boss-cards/LA8-dawnreach-terrace.md l.170 to l.173;
// kit/addenda/014-the-hierarchs-standard.md, rules 1, 2 and 8): the square on a ring that does not lie at
// the floor's own nought, a thin solid through the square, two places as far in two rings of the search's
// net, and the first square of a fight with the knight on its diagonal.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/warlord-la8.ts was changed at a time; where its six test files stayed green the place was
// read. What they did not stand on:
// - every fixture's ring lies at 0,0 and the standard's place with it, so a line that adds the place's x or
//   y where it should take it away answered the same. Held here by a twin: the same fight on a ring moved
//   off, the knight ridden the same way about the place, says the same square tick for tick; and rule 2's
//   test and rule 1's search give the same answer on a field moved whole;
// - rule 2, "no solid has any part inside the square": every long solid of the tests before was deep enough
//   to fail by its nearness to a corner alone, so whether its spine crosses the square never decided. Held
//   here by a solid a hair deep, judged by looking along it;
// - rule 1's PICK, "Of two as far, the more northern": where the more southern of the two lies on the edge
//   of a ring of the net and the more northern in the same ring, a search that reaches a place too far in a
//   row found the wrong one. Held here in the four corners;
// - rule 1, a ring with little room: the place a step off the middle of a ring that holds the square with
//   less than one square length to spare;
// - l.170's PICK at awaySides ("the side that is open now before another; then the first round the compass
//   from north"): at a fight's first square no side is open yet;
// - l.170 at `called`: every side in a live mark, the square takes the side most away from the knight;
// - the PICK at `called` ("a square whose last guard is dead stands no longer"): the knight inside it then
//   is inside no square;
// - l.171, "comes in through the open side", where one stride crosses the open side's line and the next
//   side's at the square's corner: every test before came in square over a side, so how far along the
//   line the stride crosses it never decided, and no test came in over the north side or the south. Held
//   here at both ends of all four sides, on the ring at nought and on the ring moved off;
// - l.170 with the knight inside the square, less than a length from its middle, when it forms;
// - rule 2 with a solid in the square as deep as the rule's own width or deeper.
//
// Every number of the game is read from the data by its name. The fields are stages of the tests.
import { describe, expect, it, vi } from 'vitest';
import { addHazard, buildData, solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { BossRing, Bounds, Enemy, Hazard, Shape, Solid, SolidShape } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { breakTheSquare, squareOwn, standardFits, standardPlace, standardStep } from '../../../src/sim/boss/warlord-la8';
import { NEAR, rideTo, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, turns, unnamed, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). The searches by looking walk a whole net of
// places. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;
type P = { x: number; y: number };

const LAND = 8;
const real = buildData();
/** The stand-ins (a stage of the test, as in warlord-la8.test.ts): the open stand's seconds for the swing, a post's offset for the re-form, the breaking length for the post's clear ground. */
const DATA = withStandIns({
  'hierarch.align_s': real.number('hierarch.broken_open_s'),
  'hierarch.reform_s': real.number('hierarch.post_offset_L'),
  'hierarch.post_clear_L': real.number('hierarch.inside_L'),
});

/** The sides as the player sees them, the screen's y growing downward: north, east, south, west. */
const OUT: readonly P[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
const [N, E, SOUTH, W] = [0, 1, 2, 3] as const;
const next = (side: number) => (side + 1) % OUT.length;
/** toBeCloseTo's count of digits after the point: two lengths that are one but for the rounding. */
const CLOSE = 9;

const own = (f: F) => warlordOwn(f.fight);
const sq = (f: F) => squareOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const half = (f: F) => n(f, 'hierarch.square_L') / 2;
const clearL = (f: F) => n(f, 'way_out_clear_L');
const propR = (f: F) => n(f, 'rider_body_radius_L');
const ringOf = (f: F): BossRing => f.fight.ring!;
const solidsOfTest = (shapes: SolidShape[]): Solid[] => shapes.map((shape, id) => ({ id, class: 'small', shape }));

/** The Hierarch stood on its ring's middle. */
function centred<T extends F>(f: T): T {
  f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.prev = { ...f.body.pos };
  return f;
}
/** The Hierarch: the Warlord's role with the Terrace's signature, stood in the ring's middle. */
const hierarch = (): F => centred(landFixture((frame) => warlord(frame, [breakTheSquare()]), LAND, 'Warlord', false, DATA));

/**
 * How far the twin's ring is moved (a stage of the test): the square's own length east and the rule's
 * width north, two lengths of the data standing in, neither a whole count of the other.
 */
const shift = (f: F): P => ({ x: n(f, 'hierarch.square_L'), y: -clearL(f) });
/**
 * The same fight on a ring moved off (a stage of the test): the ring is moved before a tick has gone and
 * the fight begun again on it, as the tests of addendum 014 begin one on a field of their own.
 */
function movedHierarch(): F {
  const f = landFixture((frame) => warlord(frame, [breakTheSquare()]), LAND, 'Warlord', false, DATA);
  const by = shift(f);
  f.fight.ring!.x += by.x;
  f.fight.ring!.y += by.y;
  f.state.rider.pos = { x: f.state.rider.pos.x + by.x, y: f.state.rider.pos.y + by.y };
  f.state.rider.prev = { ...f.state.rider.pos };
  centred(f);
  f.fight.own = {};
  f.role.begin(f.state, f.ctx, f.fight, f.body);
  return f;
}

/** The square's middle (addendum 014, rule 8): the standard's place. */
const middle = (f: F): P => sq(f).place!;
/** A place by a side of the square: so far out of its line (inward below nought), so far along it with the clock. */
function by(f: F, side: number, out: number, along = 0): P {
  const o = OUT[side]!;
  const t = OUT[next(side)]!;
  const c = middle(f);
  return { x: c.x + o.x * (half(f) + out) + t.x * along, y: c.y + o.y * (half(f) + out) + t.y * along };
}
/** The knight stands at a place and stood there the tick before. */
function stand(f: F, pos: P): void {
  rideTo(f, pos);
  rideTo(f, pos);
}
/** A stride of the knight's, as long as his speed gives in a tick. */
const stride = (f: F) => n(f, 'knight_ride_speed_L_s') / f.ctx.ticks(1);
/** The length the Warlord keeps from the knight in its rest, from the data set that names it on. */
const keep = (f: F) => (unnamed('warlord.keep_L') ? half(f) + half(f) : n(f, 'warlord.keep_L'));
/** How far out of a side's line the knight stands well outside it: the Hierarch stays where it is. */
const well = (f: F) => Math.max(half(f), keep(f) - half(f));
/** Run to the tick the square forms, the knight outside a side of it, so far along it. */
function formed(f: F, knight: number, along = 0): F {
  stand(f, by(f, knight, well(f), along));
  until(f, () => sq(f).formed, 'the square forms');
  return f;
}
/** One stride of the knight's from outside a side over its line, so far along it, and the tick that sees it. */
function comeIn(f: F, side: number, along = 0): void {
  stand(f, by(f, side, stride(f) / 2, along));
  tick(f);
  rideTo(f, by(f, side, -stride(f) / 2, along));
  tick(f);
}
/** Ride on inward, a stride a tick, to a length from the Hierarch's middle. */
function rideIn(f: F, to: number): void {
  for (const go = turns(f); go(); ) {
    const p = f.state.rider.pos;
    const d = far(p, f.body.pos);
    if (d <= to) return;
    const step = Math.min(stride(f), d - to);
    rideTo(f, { x: p.x + ((f.body.pos.x - p.x) / d) * step, y: p.y + ((f.body.pos.y - p.y) / d) * step });
    tick(f);
  }
}
/** The guards this Hierarch called whose bodies live. */
const guards = (f: F): Enemy[] => own(f).guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!).filter((e) => e && !e.gone);
/** A live mark of the test's own over a place. */
function liveMark(f: F, at: P): Hazard {
  const shape: Shape = { kind: 'circle', x: at.x, y: at.y, r: NEAR };
  return addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'a mark of the test', class: 'Graze', phase: 'live', shape,
    liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(n(f, 'level_length_s')), once: false, own: {},
  });
}

/** What the square says on a tick, every place of it told from the standard's place. */
function said(f: F): string {
  const c = middle(f);
  const s = sq(f);
  const from = (p: P) => [Number((p.x - c.x).toFixed(CLOSE)) + [].length, Number((p.y - c.y).toFixed(CLOSE)) + [].length];
  return JSON.stringify({
    formed: s.formed, open: s.open, within: s.within, through: s.through, broke: s.broke, turns: s.turns,
    posts: s.posts.map((p) => ({ at: from(p), clear: p.clear })), stands: f.fight.open, phase: own(f).phase, body: from(f.body.pos),
  });
}

/** The rides of the twin test: each a name and what the knight does; the square is asked after each step of it. */
const RIDES: readonly { name: string; needs: string; ride: (f: F, log: () => void) => void }[] = [
  {
    name: 'in through the open side by its end, then on to the Hierarch: broken',
    needs: '"stands":true',
    ride: (f, log) => {
      formed(f, W);
      log();
      comeIn(f, E, half(f) - NEAR);
      log();
      rideIn(f, n(f, 'hierarch.inside_L') + NEAR);
      log();
      rideIn(f, n(f, 'hierarch.inside_L') - NEAR);
      log();
    },
  },
  {
    name: 'over the open side\'s line past its end, then in over the north side: inside, not through',
    needs: '"within":true,"through":false',
    ride: (f, log) => {
      formed(f, W);
      stand(f, by(f, E, stride(f) / 2, -half(f) - stride(f)));
      tick(f);
      rideTo(f, by(f, E, -stride(f) / 2, -half(f) - stride(f)));
      tick(f);
      log();
      rideTo(f, by(f, E, -stride(f) / 2, -half(f) + stride(f)));
      tick(f);
      log();
      rideIn(f, n(f, 'hierarch.inside_L') / 2);
      log();
    },
  },
  {
    name: 'one stride over the open side\'s line beyond its end and in by the corner: in by the other side',
    needs: '"within":true,"through":false',
    ride: (f, log) => {
      formed(f, W);
      const s = stride(f) / 5;
      stand(f, by(f, E, s, -half(f) - s - s));
      tick(f);
      rideTo(f, by(f, E, -s - s, -half(f) + s));
      tick(f);
      log();
    },
  },
  {
    name: 'the same stride mirrored, over the line between its ends: through',
    needs: '"within":true,"through":true',
    ride: (f, log) => {
      formed(f, W);
      const s = stride(f) / 5;
      stand(f, by(f, E, s, -half(f) + s + s));
      tick(f);
      rideTo(f, by(f, E, -s - s, -half(f) + s + s + s));
      tick(f);
      log();
    },
  },
  ...[N, SOUTH, W].map((side) => ({
    name: `in by another side (${side}), off its middle: inside, not through`,
    needs: '"within":true,"through":false',
    ride: (f: F, log: () => void) => {
      formed(f, W);
      comeIn(f, side, half(f) / 2);
      log();
    },
  })),
  ...[N, E, SOUTH, W].flatMap((side) => [1, -1].map((hand) => ({
    name: `the square forms with the knight off a side (${side}), to a hand of its middle line (${hand}): the side most away from him`,
    needs: `"formed":true,"open":${(side + 2) % OUT.length},`,
    ride: (f: F, log: () => void) => {
      formed(f, side, (hand * half(f)) / 2);
      log();
    },
  }))),
  {
    name: 'the knight ridden round to the north, off its middle line: at the chime the door turns south',
    needs: `"open":${SOUTH},`,
    ride: (f, log) => {
      formed(f, W);
      log();
      stand(f, by(f, N, well(f), half(f) / 2));
      until(f, () => sq(f).align !== null, 'the rings begin to swing');
      until(f, () => sq(f).align === null, 'the rings stand in line');
      log();
    },
  },
];

describe('Break the Square on a ring moved off the floor\'s nought (LA8 l.170, l.171; addendum 014, rule 8)', () => {
  it('the stage holds: the twin\'s ring, its standard\'s place and its Hierarch lie the shift off, both parts of it far from nought', () => {
    const f = hierarch();
    const g = movedHierarch();
    const s = shift(f);
    expect(Math.abs(s.x)).toBeGreaterThan(propR(f));
    expect(Math.abs(s.y)).toBeGreaterThan(propR(f));
    expect(Math.abs(s.x)).not.toBe(Math.abs(s.y));
    expect(ringOf(f)).toMatchObject({ x: [].length, y: [].length });
    expect(middle(g)).toEqual({ x: middle(f).x + s.x, y: middle(f).y + s.y });
    expect(g.fight.standard).toEqual(middle(g));
    expect(g.body.pos).toEqual(middle(g));
  });

  it.each(RIDES.map((r) => [r.name, r] as const))('%s: the same square, tick for tick, as on the ring at nought', (_name, r) => {
    const tell = (f: F): string[] => {
      const lines: string[] = [];
      r.ride(f, () => lines.push(said(f)));
      return lines;
    };
    const plainly = tell(hierarch());
    // The stage holds: the ride does what its name says on the ring at nought.
    expect(plainly.some((line) => line.includes(r.needs)), plainly.join('\n')).toBe(true);
    expect(tell(movedHierarch())).toEqual(plainly);
  });
});

/** Is a place in the square about `c`, its edge counted in? The test's own look. */
const inside = (c: P, h: number, p: P) => Math.abs(p.x - c.x) <= h && Math.abs(p.y - c.y) <= h;
/** How far a place lies out of the square about `c`: the test's own measure, side by side. */
function outOf(c: P, h: number, p: P): number {
  const dx = Math.abs(p.x - c.x) - h;
  const dy = Math.abs(p.y - c.y) - h;
  if (dx <= 0 && dy <= 0) return 0;
  if (dx <= 0) return dy;
  if (dy <= 0) return dx;
  return Math.sqrt(dx * dx + dy * dy);
}
/** How many places along a thin solid's spine are looked at: a count of the test, no number of the game. */
const LOOKS = 400;
/** How many places a side of the net of thin solids has to either hand of the square's middle: a count of the test. */
const NET = 6;

describe('addendum 014, rule 2 on a field moved off nought, and a solid a hair deep', () => {
  it('"no solid has any part inside the square": a solid a hair deep whose spine crosses the square fails the place, at every turn and at both lengths; one that lies clear of it by more than way_out_clear_L passes; judged by looking along the spine', () => {
    const f = hierarch();
    const s = shift(f);
    const h = half(f);
    const ring: BossRing = { ...ringOf(f), x: ringOf(f).x + s.x, y: ringOf(f).y + s.y };
    const c = { x: ring.x + propR(f), y: ring.y - propR(f) / 2 };
    const deep = NEAR + NEAR;
    expect(standardFits(f.ctx, ring, [], null, c)).toBe(true);
    const seen = { through: 0, clear: 0, near: 0 };
    for (const long of [n(f, 'hierarch.square_L'), n(f, 'hierarch.square_L') + n(f, 'hierarch.square_L') + n(f, 'hierarch.square_L')]) {
      const kinds: ((x: number, y: number) => SolidShape)[] = [];
      const TURNS = 12;
      for (let turn = 0; turn < TURNS; turn++) kinds.push((x, y) => solidCapsule(x, y, long, deep, (turn * Math.PI) / TURNS + NEAR));
      // Straight along an axis, no part of the spine's step off it.
      kinds.push((x, y) => ({ kind: 'capsule', x, y, hx: (long - deep) / 2, hy: [].length, r: deep / 2 }));
      kinds.push((x, y) => ({ kind: 'capsule', x, y, hx: [].length, hy: (long - deep) / 2, r: deep / 2 }));
      const mesh = (h + clearL(f) + long / 2) / NET;
      for (const kind of kinds) {
        for (let a = -NET; a <= NET; a++) {
          for (let b = -NET; b <= NET; b++) {
            const shape = kind(c.x + a * mesh + NEAR, c.y + b * mesh - NEAR);
            if (shape.kind !== 'capsule') throw new Error('a long solid is a capsule');
            let least = Infinity;
            let within = false;
            for (let k = 0; k <= LOOKS; k++) {
              const t = (k + k) / LOOKS - 1;
              const p = { x: shape.x + shape.hx * t, y: shape.y + shape.hy * t };
              if (inside(c, h, p)) within = true;
              least = Math.min(least, outOf(c, h, p));
            }
            const fine = (long / LOOKS) + shape.r + NEAR;
            const fits = standardFits(f.ctx, ring, solidsOfTest([shape]), null, c);
            if (within) {
              expect(fits, JSON.stringify(shape)).toBe(false);
              seen.through += 1;
            } else if (least - fine > clearL(f)) {
              expect(fits, JSON.stringify(shape)).toBe(true);
              seen.clear += 1;
            } else seen.near += 1;
          }
        }
      }
    }
    // The stage holds: many of each were judged.
    expect(seen.through).toBeGreaterThan(LOOKS);
    expect(seen.clear).toBeGreaterThan(LOOKS);
  });

  it('a spine through the square\'s middle, both its ends far outside and no deeper than a hair: no corner is near it, and it fails the place all the same', () => {
    const f = hierarch();
    const s = shift(f);
    const ring: BossRing = { ...ringOf(f), x: ringOf(f).x + s.x, y: ringOf(f).y + s.y };
    const c = { x: ring.x, y: ring.y };
    const long = n(f, 'hierarch.square_L') + n(f, 'hierarch.square_L') + n(f, 'hierarch.square_L');
    for (const turn of [[].length, Math.PI / 2, NEAR, Math.PI / 2 + NEAR]) {
      const shape = solidCapsule(c.x, c.y, long, NEAR + NEAR, turn);
      // The stage holds: every corner lies farther from the spine than the rule's width and the solid's depth.
      expect(half(f) - NEAR - NEAR).toBeGreaterThan(clearL(f));
      expect(standardFits(f.ctx, ring, solidsOfTest([shape]), null, c)).toBe(false);
    }
  });

  /** The fields of the twin test of rule 2 and rule 1 (stages of the test), told from the ring's middle. */
  const fields = (f: F): { name: string; shapes: (o: P) => SolidShape[]; bounds: (o: P) => Bounds | null }[] => {
    const h = half(f);
    const w = clearL(f);
    const step = standardStep(f.ctx);
    return [
      { name: 'a round prop on the middle', shapes: (o) => [solidCircle(o.x, o.y, propR(f))], bounds: () => null },
      { name: 'a round prop off the middle, to the south-east', shapes: (o) => [solidCircle(o.x + h, o.y + h / 2, propR(f))], bounds: () => null },
      { name: 'a short long solid on the middle, askew', shapes: (o) => [solidCapsule(o.x + propR(f) / 2, o.y - propR(f) / 2, propR(f) * 3, propR(f) + propR(f), Math.PI / 5)], bounds: () => null },
      { name: 'walls of the map too near to the west and the north', shapes: () => [], bounds: (o) => ({ x0: o.x - h - w + step * 3.5, y0: o.y - h - w + step * 5.5, x1: null, y1: null }) },
      { name: 'walls of the map too near to the east and the south', shapes: () => [], bounds: (o) => ({ x0: null, y0: null, x1: o.x + h + w - step * 2.5, y1: o.y + h + w - step * 4.5 }) },
      { name: 'a wall to the north and a prop to the west', shapes: (o) => [solidCircle(o.x - h - w + step / 2, o.y, propR(f))], bounds: (o) => ({ x0: null, y0: o.y - h - w + step * 1.5, x1: null, y1: null }) },
    ];
  };

  it('rule 2 and rule 1 on a field moved whole: the place found lies the shift from the place found on the field at nought, on fields of props, of long solids and of walls; and rule 2 says the same of every place about the two', () => {
    const f = hierarch();
    const s = shift(f);
    const o = ringOf(f);
    const moved: BossRing = { ...o, x: o.x + s.x, y: o.y + s.y };
    const step = standardStep(f.ctx);
    for (const field of fields(f)) {
      const at = standardPlace(f.ctx, o, solidsOfTest(field.shapes(o)), field.bounds(o));
      const twin = standardPlace(f.ctx, moved, solidsOfTest(field.shapes(moved)), field.bounds(moved));
      if (!at || !twin) throw new Error(`${field.name}: no place`);
      // The stage holds: the middle fails, the place lies off it.
      expect(far(at, o), field.name).toBeGreaterThan(step / 2);
      expect(twin.x - s.x, field.name).toBeCloseTo(at.x, CLOSE);
      expect(twin.y - s.y, field.name).toBeCloseTo(at.y, CLOSE);
      // Rule 2 about the two places: a net of places a step apart, each asked on both fields.
      let passes = 0;
      let fails = 0;
      for (let i = -NET; i <= NET; i++) {
        for (let j = -NET; j <= NET; j++) {
          const here = standardFits(f.ctx, o, solidsOfTest(field.shapes(o)), field.bounds(o), { x: at.x + i * step, y: at.y + j * step });
          const there = standardFits(f.ctx, moved, solidsOfTest(field.shapes(moved)), field.bounds(moved), { x: twin.x + i * step, y: twin.y + j * step });
          expect(there, `${field.name} ${i} ${j}`).toBe(here);
          if (here) passes += 1;
          else fails += 1;
        }
      }
      expect(passes, field.name).toBeGreaterThan([].length);
      expect(fails, field.name).toBeGreaterThan([].length);
    }
  });
});

/**
 * Rule 1 by looking, with no line of the search: every place of the net a step apart about the ring's
 * middle, as far as the ring reaches, asked of rule 2; of those that pass the nearest in whole steps, of
 * two as far the more northern, of two as far and as far north the more western.
 */
function placeByLooking(f: F, ring: BossRing, solids: Solid[], bounds: Bounds | null): { at: P; i: number; j: number } | null {
  const step = standardStep(f.ctx);
  const most = Math.ceil(ring.r / step);
  let best: { at: P; i: number; j: number } | null = null;
  for (let j = -most; j <= most; j++) {
    for (let i = -most; i <= most; i++) {
      const farther = best !== null && i * i + j * j >= best.i * best.i + best.j * best.j;
      if (farther) continue;
      const at = { x: ring.x + i * step, y: ring.y + j * step };
      if (standardFits(f.ctx, ring, solids, bounds, at)) best = { at, i, j };
    }
  }
  return best;
}

/** How many steps off the square's corner the far prop of the corner test stands along each axis: a count of the test. */
const OFF = 40;

describe('addendum 014, rule 1: the search, where the net\'s rings and the ring\'s room decide', () => {
  it('the look of the test finds what the search finds on the fields of the twin test, on the ring moved off nought', () => {
    const f = hierarch();
    const s = shift(f);
    const o = ringOf(f);
    const moved: BossRing = { ...o, x: o.x + s.x, y: o.y + s.y };
    const h = half(f);
    const w = clearL(f);
    const step = standardStep(f.ctx);
    const fields: { shapes: SolidShape[]; bounds: Bounds | null }[] = [
      { shapes: [solidCircle(moved.x, moved.y, propR(f))], bounds: null },
      { shapes: [solidCircle(moved.x + h, moved.y + h / 2, propR(f))], bounds: null },
      { shapes: [], bounds: { x0: moved.x - h - w + step * 3.5, y0: moved.y - h - w + step * 5.5, x1: null, y1: null } },
      { shapes: [], bounds: { x0: null, y0: null, x1: moved.x + h + w - step * 2.5, y1: moved.y + h + w - step * 4.5 } },
    ];
    for (const field of fields) {
      const looked = placeByLooking(f, moved, solidsOfTest(field.shapes), field.bounds);
      expect(looked).not.toBeNull();
      expect(standardPlace(f.ctx, moved, solidsOfTest(field.shapes), field.bounds)).toEqual(looked!.at);
    }
  });

  it('"Of two as far, the more northern", where the two lie in one ring of the net and a place as far lies on the ring before it: a far round prop off each corner in turn leaves two places as far, and the place is the more northern of them', () => {
    const f = hierarch();
    const o = ringOf(f);
    const h = half(f);
    const step = standardStep(f.ctx);
    // The prop stands OFF steps beyond the corner of the middle's square on both axes. A place i, j steps
    // off the middle clears it where (i - OFF)^2 + (j - OFF)^2 is no less than the square of the prop's
    // reach in steps; the reach is set between that of 3, 3 steps toward the far corner (which fails) and
    // that of 2, 4 and of 4, 2 (which pass): the two nearest that pass, and as far.
    const reach = step * Math.sqrt(OFF * OFF + OFF * OFF + (OFF + OFF) * (3 + 3) + (3 * 3 + 3 * 3 + 2 * 2 + 4 * 4) / 2);
    const r = reach - clearL(f);
    expect(r).toBeGreaterThan([].length);
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
      const prop = solidsOfTest([solidCircle(o.x + sx * (h + OFF * step), o.y + sy * (h + OFF * step), r)]);
      const one = { x: o.x - sx * 2 * step, y: o.y - sy * 4 * step };
      const other = { x: o.x - sx * 4 * step, y: o.y - sy * 2 * step };
      // The stage holds: the two pass, the place between them and nearer does not, nor does the middle.
      expect(standardFits(f.ctx, o, prop, null, one)).toBe(true);
      expect(standardFits(f.ctx, o, prop, null, other)).toBe(true);
      expect(standardFits(f.ctx, o, prop, null, { x: o.x - sx * 3 * step, y: o.y - sy * 3 * step })).toBe(false);
      expect(standardFits(f.ctx, o, prop, null, o)).toBe(false);
      const looked = placeByLooking(f, o, prop, null);
      expect(looked).not.toBeNull();
      expect(looked!.i * looked!.i + looked!.j * looked!.j).toBe(2 * 2 + 4 * 4);
      const northern = one.y < other.y ? one : other;
      expect(looked!.at.x).toBeCloseTo(northern.x, CLOSE);
      expect(looked!.at.y).toBeCloseTo(northern.y, CLOSE);
      expect(standardPlace(f.ctx, o, prop, null), `${sx} ${sy}`).toEqual(looked!.at);
    }
  });

  it('a ring with less than a length of room to spare for the square: a wall of the map half a step too near the middle\'s square, and the place is the next of the net', () => {
    const f = hierarch();
    const o = ringOf(f);
    const h = half(f);
    const step = standardStep(f.ctx);
    // The room the search reckons (the square of the ring's inner radius less that of the square's half
    // diagonal) is set to a half: more than none, less than one. A share of the test's own.
    const ROOM = 1 / 2;
    const small: BossRing = { ...o, r: clearL(f) + Math.sqrt(h * h + h * h + ROOM) };
    const wall: Bounds = { x0: o.x - h - clearL(f) + step / 2, y0: null, x1: null, y1: null };
    expect(standardFits(f.ctx, small, [], null, o)).toBe(true);
    expect(standardFits(f.ctx, small, [], wall, o)).toBe(false);
    const found = standardPlace(f.ctx, small, [], wall);
    expect(found).toEqual({ x: o.x + step, y: o.y });
    expect(placeByLooking(f, small, [], wall)!.at).toEqual(found);
  });
});

describe('Break the Square, the side a call takes (LA8 l.170, l.173)', () => {
  it('a fight\'s first square, the knight on its diagonal: no side is open yet, and of the two that face as far away it takes the first round the compass from north', () => {
    // The knight to the south-west: north and east face away alike; to the north-west: east and south;
    // to the north-east: south and west; to the south-east: west and north.
    const cases: readonly (readonly [number, number, number])[] = [[-1, 1, N], [-1, -1, E], [1, -1, SOUTH], [1, 1, N]];
    for (const [x, y, open] of cases) {
      const f = hierarch();
      const c = middle(f);
      const out = half(f) + well(f);
      stand(f, { x: c.x + x * out, y: c.y + y * out });
      until(f, () => sq(f).formed, 'the square forms');
      expect(sq(f).open, `${x} ${y}`).toBe(open);
    }
  });

  it('every side in a live mark when the guards step out: the square takes the side most away from the knight, as with no mark', () => {
    for (const knight of [N, E, SOUTH, W]) {
      const f = hierarch();
      stand(f, by(f, knight, well(f)));
      for (const side of [N, E, SOUTH, W]) liveMark(f, by(f, side, [].length));
      until(f, () => sq(f).formed, 'the square forms');
      expect(sq(f).open).toBe((knight + 2) % OUT.length);
    }
  });

  it('the last guard dead with the knight inside the square, in through its open side: no square stands, and he is inside none and through none', () => {
    const f = formed(hierarch(), W);
    comeIn(f, E, half(f) - NEAR);
    expect(far(f.state.rider.pos, f.body.pos)).toBeGreaterThan(n(f, 'hierarch.inside_L'));
    expect(sq(f)).toMatchObject({ formed: true, within: true, through: true });
    for (const g of guards(f)) {
      g.hp = [].length;
      g.gone = true;
    }
    tick(f);
    expect(sq(f)).toMatchObject({ formed: false, posts: [], within: false, through: false });
    expect(sq(f).broke).toBeLessThan([].length);
    expect(f.fight.open).toBe(false);
  });
});

describe('Break the Square, the way in at a corner (LA8 l.171 "comes in through the open side")', () => {
  it.each([['at nought', hierarch], ['moved off', movedHierarch]] as const)('the ring %s: one stride from outside a side\'s line and past its end to inside the square is through that side where it crosses the line between the side\'s ends, and not where it crosses it past the end, at both ends of all four sides', (_name, make) => {
    for (const side of [N, E, SOUTH, W]) {
      for (const end of [1, -1]) {
        for (const through of [true, false]) {
          const f = formed(make(), (side + 2) % OUT.length);
          expect(sq(f).open).toBe(side);
          // A quarter stride outside the line and a quarter stride past the end; then a quarter stride
          // inside the line, and along it past the end's own place by a little more than it began short
          // of it, or a little less: the stride meets the line halfway, a sixteenth of a stride inside
          // the end or outside it.
          const part = stride(f) / 4;
          const hair = part / 4;
          stand(f, by(f, side, part, end * (half(f) + part)));
          tick(f);
          expect(sq(f)).toMatchObject({ formed: true, open: side, within: false, through: false });
          const to = by(f, side, -part, end * (half(f) - part + (through ? -hair - hair : hair + hair)));
          // The stage holds: no longer than a stride, and it ends inside the square.
          expect(far(f.state.rider.pos, to)).toBeLessThan(stride(f));
          expect(inside(middle(f), half(f), to)).toBe(true);
          rideTo(f, to);
          tick(f);
          expect(sq(f), `side ${side} end ${end}`).toMatchObject({ formed: true, open: side, within: true, through });
        }
      }
    }
  });
});

describe('Break the Square, the side a call takes with the knight inside (LA8 l.170 "the side away from the rider")', () => {
  it('the knight inside the square, less than a length from its middle, when it forms: the side most away from him opens', () => {
    for (const knight of [N, E, SOUTH, W]) {
      const f = hierarch();
      // Half the square's half inward of the middle of a side: the stage holds, it is under one length
      // from the square's middle and over none.
      stand(f, by(f, knight, -half(f) / 2));
      expect(far(f.state.rider.pos, middle(f))).toBeLessThan(n(f, 'hierarch.square_L') / n(f, 'hierarch.square_L'));
      expect(far(f.state.rider.pos, middle(f))).toBeGreaterThan(NEAR);
      until(f, () => sq(f).formed, 'the square forms');
      expect(sq(f).open, `the knight by side ${knight}`).toBe((knight + 2) % OUT.length);
    }
  });
});

describe('addendum 014, rule 2: a solid in the square as deep as the rule\'s width', () => {
  it('"no solid has any part inside the square": a round solid whose middle lies in the square fails the place, however deep it is', () => {
    const f = hierarch();
    const ring = ringOf(f);
    const c = { x: ring.x, y: ring.y };
    expect(standardFits(f.ctx, ring, [], null, c)).toBe(true);
    for (const r of [clearL(f) - NEAR, clearL(f), clearL(f) + NEAR, clearL(f) + clearL(f)]) {
      for (const [x, y] of [[[].length, [].length], [half(f) - NEAR, [].length], [[].length, NEAR - half(f)], [NEAR - half(f), half(f) - NEAR]] as const) {
        expect(standardFits(f.ctx, ring, solidsOfTest([solidCircle(c.x + x, c.y + y, r)]), null, c), `r ${r} at ${x} ${y}`).toBe(false);
      }
    }
  });
});
