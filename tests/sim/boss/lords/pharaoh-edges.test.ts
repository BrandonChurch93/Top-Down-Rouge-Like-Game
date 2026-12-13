// THE EDGES OF THE PHARAOH OF DUST'S CARDS (src/sim/boss/lords/pharaoh.ts), held after a sweep of the file
// (Dec 11, 2026, 12:59 PM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see
// whether a test goes red, and write tests for the changes that stood"). Ninety-seven lines were changed one
// at a time; under twenty-four of them the whole of tests/sim/boss/lords stayed green. Seventeen are held
// here, each by a clause that goes red under it. Six change nothing a state of the game can show: a line that
// only touches the wall (its stretch has no length, and is dropped by the next line); the order the two sand
// disks are named in (one of the two is to his left wherever he aims at the rider); the wall's vector at the
// ring's very middle (read only where the wall is too near, which the middle is not); the leave of the thing
// just stepped off in the search for D7's point (a step straight off a thing leaves it not too near); and
// the two asks of D7 before any tell of it (with no point, no place is at it and none crosses to it). One is
// not held: the last line of the search for D7's point, which speaks only where its last try of all is the
// one that finds the place; no scene of this file needs so many.
// The cards are the Pharaoh's own, taken from his lord, and their tells and strikes are called by hand on
// him in his ring. The places, the ticks and the hairs are the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { hold, laid, lay, lordOf, lordOwn, spend } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { TURN, along, dist, gateAngle, rad, unitOf } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { PHARAOH_LAND } from '../../../../src/sim/boss/lords/pharaoh';
import { keyed, named } from '../../../../src/sim/boss/lords/numbers';
import { enter, lordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The width of the arithmetic, as a share: of the test alone, no measure of the game. */
const HAIR = 2 ** -30;
/** A bearing of the test's own, on no axis of the plan. */
const ASLANT = TURN / 7;
/** A step aside smaller than any the game takes, and still felt by the arithmetic. Of the test alone. */
const NUDGE = 2 ** -34;

interface Bed { c: CardCtx; card: LordCard; heading: string; strikeAt: number; fresh: () => Hazard[] }

/**
 * The Pharaoh in his ring with no mark standing (the marks of the tell he came in on are spent, the frame's
 * own way), a card of his by its code, a tick a tell of his fallback's length would strike on, and the
 * marks laid since, spent or not.
 */
function bed(code: string): Bed {
  const f = lordFixture({ land: PHARAOH_LAND });
  const body = enter(f);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
  for (const h of laid(c)) spend(c, h);
  const old = new Set(f.state.hazards.map((h) => h.id));
  const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
  return {
    c,
    card: c.lord.cards[code]!,
    heading: c.lord.section.cardHeading[code]!,
    strikeAt: f.state.clock.tick + Math.round(tellS * f.ctx.data.stepHz),
    fresh: () => f.state.hazards.filter((h) => !old.has(h.id)),
  };
}

const put = (at: Vec, to: Vec): void => { at.x = to.x; at.y = to.y; };
const part = (b: Bed, name: string): Hazard => b.fresh().find((h) => h.own['part'] === name)!;

/** A number moved on by so many of the smallest steps a number of its size can take. Of the test alone. */
function hairs(x: number, n: number): number {
  const f = new Float64Array([x]);
  const bits = new BigInt64Array(f.buffer);
  bits[0] = bits[0]! + BigInt(x > 0 ? n : -n);
  return f[0]!;
}

/** The first of a number and its nearest neighbours that a rule holds of to the bit, or null. */
function toTheBit(near: number, holds: (x: number) => boolean): number | null {
  for (const n of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
    const x = hairs(near, n);
    if (holds(x)) return x;
  }
  return null;
}

describe('D1 Twin Pillar Sight by the wall, his aim half way between out of the ring and along the wall', () => {
  it('the stone that stands outside the wall, the ring behind it on its line, lays no line; the other lays its own', () => {
    const b = bed('D1');
    const ring = b.c.fight.ring!;
    const aim = ASLANT + TURN / 8;
    b.c.own.aim = aim;
    put(b.c.body.pos, along(ring, ASLANT, ring.r - b.c.body.radius));
    const abreast = keyed(b.heading, 'seam_L') / 2 + keyed(b.heading, 'wide_L') / 2;
    const stones = [-1, 1].map((side) => along(b.c.body.pos, aim + (side * TURN) / 4, abreast));
    const out = stones.filter((p) => dist(p, ring) > ring.r);
    expect(out, 'the stones outside the wall').toHaveLength(1);
    // The ring lies behind that stone: a step back along its line brings it nearer the ring's middle.
    expect(dist(along(out[0]!, aim + TURN / 2, abreast), ring), 'a step back along its line').toBeLessThan(dist(out[0]!, ring));
    b.card.tell(b.c, b.strikeAt);
    expect(b.fresh(), 'the marks of the tell').toHaveLength(1);
  });
});

describe('D2 Sandstorm Wall, the rider as far from the gate as from the back rim', () => {
  it('the bank starts at the gate and travels to the back', () => {
    const b = bed('D2');
    const ring = b.c.fight.ring!;
    const gate = along(ring, gateAngle(), ring.r);
    const back = along(ring, gateAngle() + TURN / 2, ring.r);
    // A place on the line through the ring's middle square to the gate-to-back axis, as far from the one as
    // from the other to the bit.
    const off = toTheBit(ring.r / 2, (x) => {
      const p = along(ring, gateAngle() + TURN / 4, x);
      return dist(p, gate) === dist(p, back);
    });
    expect(off, 'a place as far from the gate as from the back rim, to the bit').not.toBeNull();
    put(b.c.state.rider.pos, along(ring, gateAngle() + TURN / 4, off!));
    b.card.tell(b.c, b.strikeAt);
    expect({ x: b.c.own.mem['x'], y: b.c.own.mem['y'] }, 'where the bank starts').toEqual(gate);
    expect(b.c.own.mem['dir'], 'the way it travels').toBe(gateAngle() + TURN / 2);
  });
});

describe('D3 Beneath the Crown, his travel of the seam', () => {
  it('tended before any tell of it, he stands where he stood', () => {
    const b = bed('D3');
    const was = { x: b.c.body.pos.x, y: b.c.body.pos.y };
    expect(b.c.own.mem['toX'], 'the seam\'s end before a tell').toBeUndefined();
    b.card.tend!(b.c);
    expect(b.c.body.pos).toEqual(was);
  });

  /** The tell stands: the seam from where he is to a place by the rider, the tell from `from` to `until`. */
  const told = (from: number, until: number): { b: Bed; at: Vec; to: Vec } => {
    const b = bed('D3');
    const ring = b.c.fight.ring!;
    put(b.c.body.pos, along(ring, ASLANT, ring.r / 4));
    put(b.c.state.rider.pos, along(ring, ASLANT + TURN / 2, ring.r / 4));
    put(b.c.state.rider.vel, { x: 0, y: 0 });
    b.card.tell(b.c, b.strikeAt);
    const at = { x: b.c.own.mem['fromX'] as number, y: b.c.own.mem['fromY'] as number };
    const to = { x: b.c.own.mem['toX'] as number, y: b.c.own.mem['toY'] as number };
    expect(dist(at, to), 'the length of the seam').toBeGreaterThan(0);
    b.c.own.step = 'tell';
    b.c.own.from = from;
    b.c.own.until = until;
    return { b, at, to };
  };

  it('a tell tended past its last tick leaves him at the seam\'s end, no farther', () => {
    const now = bed('D3').c.state.clock.tick;
    const { b, at, to } = told(now - 2, now - 1);
    expect(b.c.state.clock.tick, 'the tick').toBe(now);
    b.card.tend!(b.c);
    expect(dist(b.c.body.pos, to), 'how far he stands from the seam\'s end').toBeLessThanOrEqual(dist(at, to) * HAIR);
  });

  it('a tell of no length, tended on its own tick, leaves him at the seam\'s start', () => {
    const now = bed('D3').c.state.clock.tick;
    const { b, at } = told(now, now);
    b.card.tend!(b.c);
    expect(b.c.body.pos).toEqual(at);
  });
});

describe('D5 Crossed Horizons, where a wedge counts as the way out', () => {
  it('before any tell of it there is no crossing, and every place counts', () => {
    const b = bed('D5');
    expect(b.c.own.mem['x'], 'the crossing before a tell').toBeUndefined();
    expect(b.card.refuge!(b.c, { x: b.c.body.pos.x, y: b.c.body.pos.y }), 'his own place').toBe(true);
  });

  it('a place at the named distance from the crossing, to the bit, counts; a hair nearer does not', () => {
    const b = bed('D5');
    b.c.own.aim = ASLANT;
    b.card.tell(b.c, b.strikeAt);
    const at = { x: b.c.own.mem['x'] as number, y: b.c.own.mem['y'] as number };
    const from = named(b.heading, 'When', 'from_L');
    const just = toTheBit(from, (x) => dist(along(at, ASLANT, x), at) === from);
    expect(just, 'a place at the named distance, to the bit').not.toBeNull();
    expect(b.card.refuge!(b.c, along(at, ASLANT, just!)), 'at the named distance').toBe(true);
    expect(b.card.refuge!(b.c, along(at, ASLANT, from * (1 - HAIR))), 'a hair nearer').toBe(false);
  });
});

describe('D6 The Two Sand Glasses, the two disks as near to him as each other but for a hair', () => {
  /** The near disk's middle: the rider rides ASLANT through the ring's middle, the Pharaoh on his travel line, a hair to one side of it. */
  const near = (ahead: boolean, side: number): Vec => {
    const b = bed('D6');
    const ring = b.c.fight.ring!;
    put(b.c.state.rider.pos, ring);
    put(b.c.state.rider.vel, unitOf(ASLANT));
    const on = along(ring, ahead ? ASLANT : ASLANT + TURN / 2, ring.r / 3);
    put(b.c.body.pos, along(on, ASLANT + TURN / 4, side * NUDGE));
    b.c.own.aim = ahead ? ASLANT + TURN / 2 : ASLANT;
    const away = keyed(b.heading, 'away_L');
    const one = dist(along(ring, ASLANT + TURN / 4, away), b.c.body.pos);
    const other = dist(along(ring, ASLANT + TURN / 4, -away), b.c.body.pos);
    expect(one, 'the one disk from him, against the other').not.toBe(other);
    expect(Math.abs(one - other), 'the difference').toBeLessThanOrEqual(NUDGE + NUDGE);
    b.card.tell(b.c, b.strikeAt);
    const s = part(b, 'near').shape;
    if (s.kind !== 'circle') throw new Error('the near disk is no circle');
    return { x: s.x, y: s.y };
  };

  for (const [name, ahead] of [['behind the rider', false], ['ahead of the rider', true]] as const) {
    it(`he stands ${name}: the same disk falls first whichever side the hair is on`, () => {
      expect(near(ahead, 1)).toEqual(near(ahead, -1));
    });
  }

  it('the disk that falls first is on the one hand of his: when he faces the rider from the other side, it is the other disk', () => {
    for (const side of [-1, 1]) expect(near(true, side), `the hair on side ${side}`).not.toEqual(near(false, side));
  });
});

describe('D6 The Two Sand Glasses, the far disk', () => {
  /** A still rider on the line square to the gate-to-back axis through the ring's middle, the Pharaoh on that line beyond the middle: the disk farther out is the far one. */
  const outward = (b: Bed, x: number): void => {
    const ring = b.c.fight.ring!;
    const across = gateAngle() + TURN / 4;
    put(b.c.state.rider.vel, { x: 0, y: 0 });
    put(b.c.state.rider.pos, along(ring, across, x));
    put(b.c.body.pos, along(ring, across + TURN / 2, ring.r / 2));
    b.c.own.aim = across;
  };

  it('is laid where it touches the wall from within, to the bit', () => {
    const b = bed('D6');
    const ring = b.c.fight.ring!;
    const across = gateAngle() + TURN / 4;
    const away = keyed(b.heading, 'away_L');
    const want = ring.r - named(b.heading, 'When', 'radius_L');
    const x = toTheBit(want - away, (v) => {
      const at = along(ring, across, v);
      return dist(along({ x: at.x, y: at.y }, across, away), ring) === want;
    });
    expect(x, 'a place of the rider that sets the far disk there to the bit').not.toBeNull();
    outward(b, x!);
    b.card.tell(b.c, b.strikeAt);
    expect(b.fresh().map((h) => h.own['part'])).toEqual(['near', 'far']);
  });

  it('is taken off where the two disks and a mark kept from the card before leave the rider no way out', () => {
    const far = (kept: boolean): Hazard => {
      const b = bed('D6');
      const ring = b.c.fight.ring!;
      outward(b, 0);
      if (kept) {
        // A mark of the card before over all the ring, kept past its own strike (the frame's `hold`).
        const before = b.c.lord.cards[b.c.lord.section.fallback]!;
        const all = lay(b.c, before, { kind: 'circle', x: ring.x, y: ring.y, r: ring.r + ring.r }, b.strikeAt, 1);
        hold(b.c, all, b.strikeAt + 1);
      }
      b.card.tell(b.c, b.strikeAt);
      const h = b.fresh().find((x) => x.own['part'] === 'far');
      expect(h, 'the far disk, laid').toBeDefined();
      return h!;
    };
    expect(far(false).phase, 'with no mark kept').toBe('tell');
    expect(far(true).phase, 'with the ring under a kept mark').toBe('spent');
  });
});

describe('D7 Pillars of the Last Door, the second corridor', () => {
  it('each line of the second pair runs the named turn on from the first pair\'s, the way of its box and all', () => {
    const b = bed('D7');
    b.c.own.aim = ASLANT;
    put(b.c.state.rider.pos, b.c.fight.ring!);
    put(b.c.body.pos, along(b.c.fight.ring!, ASLANT + TURN / 2, b.c.fight.ring!.r / 2));
    b.card.tell(b.c, b.strikeAt);
    const turn = rad(keyed(b.heading, 'turn_deg'));
    for (const [name, way] of [['first', ASLANT], ['second', ASLANT + turn]] as const) {
      const lines = b.fresh().filter((h) => h.own['part'] === name);
      expect(lines, `the ${name} pair`).toHaveLength(2);
      for (const h of lines) {
        if (h.shape.kind !== 'box') throw new Error('a line of the set is no box');
        const long = Math.hypot(h.shape.hx, h.shape.hy);
        const u = unitOf(way);
        expect((h.shape.hx * u.x + h.shape.hy * u.y) / long, `a line of the ${name} pair along its way`).toBeGreaterThan(1 - HAIR);
      }
    }
  });
});

describe('D7 Pillars of the Last Door, the legal point by the wall', () => {
  it('a rider pressed between the wall and the Pharaoh\'s own body, the two straight across him but for a hair: no corner between them, no legal point, the card does not fit', () => {
    const b = bed('D7');
    const ring = b.c.fight.ring!;
    const half = b.c.kit.wayOutClearL / 2;
    // On the axis of x from the ring's middle: the rider half the disk's half from the wall, his body's rim
    // where the wall's own step lays the point, his body's middle a hair off the axis. The wall and his body
    // then lead off the point in all but one line.
    put(b.c.state.rider.pos, { x: ring.x + ring.r - half / 2, y: ring.y });
    put(b.c.body.pos, { x: ring.x + ring.r - half - b.c.body.radius, y: ring.y + NUDGE });
    expect(b.card.fits!(b.c)).toBe(false);
  });

  /**
   * The rider too near the wall, the point the wall's step lays too near his body, and the corner of the two
   * at a place the test chose: `q`. With `third`, a small solid stands so that the clear disk at `q` is over
   * it by a quarter of its half, on the side the wall and his body close on.
   */
  const cornered = (third: boolean): { b: Bed; q: Vec; solid: { x: number; y: number; r: number } } => {
    const b = bed('D7');
    const ring = b.c.fight.ring!;
    const half = b.c.kit.wayOutClearL / 2;
    const inside = ring.r - half;
    const reach = b.c.body.radius + half;
    const tilt = TURN / 36;
    const q = along(ring, ASLANT, inside);
    put(b.c.body.pos, along(q, ASLANT + TURN / 4 + tilt, reach));
    // The rider: on from `q` round the ring, three quarters of the reach of his body, half the disk's half too near the wall.
    const bearing = ASLANT + (reach * 3) / 4 / inside;
    put(b.c.state.rider.pos, along(ring, bearing, inside + half / 2));
    // The way that leads off the wall and off his body alike lies between the two; the solid stands against it.
    const r = half / 16;
    const mid = along(q, ASLANT + TURN / 8 + tilt / 2, r + half - half / 4);
    const solid = { x: mid.x, y: mid.y, r };
    if (third) {
      b.c.state.field.solids = [{ id: 1, class: 'small', shape: { kind: 'circle', ...solid } }];
      expect(dist(along(ring, bearing, inside), solid), 'the point the wall\'s step lays, from the solid').toBeGreaterThan(r + half);
    }
    return { b, q, solid };
  };

  it('with the wall and his body alone the point is the corner where the clear disk touches both', () => {
    const { b, q } = cornered(false);
    expect(b.card.fits!(b.c)).toBe(true);
    b.card.tell(b.c, b.strikeAt);
    expect(dist({ x: b.c.own.mem['x'] as number, y: b.c.own.mem['y'] as number }, q)).toBeLessThanOrEqual(b.c.kit.wayOutClearL * HAIR);
  });

  it('a third thing too near that corner: the search goes on and finds a point clear of all three', () => {
    const { b, q, solid } = cornered(true);
    const ring = b.c.fight.ring!;
    const half = b.c.kit.wayOutClearL / 2;
    expect(dist(q, solid), 'the corner from the solid').toBeLessThan(solid.r + half);
    expect(b.card.fits!(b.c)).toBe(true);
    b.card.tell(b.c, b.strikeAt);
    const at = { x: b.c.own.mem['x'] as number, y: b.c.own.mem['y'] as number };
    expect(ring.r - dist(at, ring), 'from the wall').toBeGreaterThanOrEqual(half * (1 - HAIR));
    expect(dist(at, b.c.body.pos) - b.c.body.radius, 'from his body').toBeGreaterThanOrEqual(half * (1 - HAIR));
    expect(dist(at, solid) - solid.r, 'from the solid').toBeGreaterThanOrEqual(half * (1 - HAIR));
  });
});

describe('D7 Pillars of the Last Door, the route in the pivot', () => {
  /** The seconds of the pause, from the first pair's end to the second's start. */
  const pauseS = (b: Bed): number => keyed(b.heading, 'secondAt_s') - keyed(b.heading, 'firstEnd_s');
  /** A tell in which a knight rides so far, after his time to read. */
  const tellFor = (b: Bed, ride: number): number => b.c.kit.reachMarginS + ride / b.c.kit.rideLs;

  it('before any tell of it there is no set, and no route', () => {
    const b = bed('D7');
    expect(b.c.own.mem['x'], 'the point before a tell').toBeUndefined();
    expect(b.card.orElse!(b.c, tellFor(b, b.c.kit.wayOutClearL), [])).toBe(false);
  });

  /** The set laid about the rider's own place in the open, his first corridor ASLANT; then the rider so far along that corridor's middle line. */
  const along1 = (far: (b: Bed) => number): { b: Bed; point: Vec; foot: number } => {
    const b = bed('D7');
    const ring = b.c.fight.ring!;
    b.c.own.aim = ASLANT;
    put(b.c.body.pos, ring);
    const point = along(ring, ASLANT + TURN / 4, b.c.body.radius + b.c.kit.wayOutClearL);
    put(b.c.state.rider.pos, point);
    b.card.tell(b.c, b.strikeAt);
    expect({ x: b.c.own.mem['x'], y: b.c.own.mem['y'] }, 'the point of the set').toEqual(point);
    const foot = far(b);
    put(b.c.state.rider.pos, along(point, ASLANT, foot));
    expect(dist(b.c.state.rider.pos, ring), 'the rider from the ring\'s middle').toBeLessThan(ring.r - b.c.kit.wayOutClearL / 2);
    return { b, point, foot };
  };

  // The two below stand on the search's fineness as it is, eight places from the rider's foot to the point.
  it('a rider a little too far along the corridor for the pause, with a tell to ride one step of the search toward the point: the route', () => {
    const { b, foot } = along1((g) => (pauseS(g) * g.c.kit.rideLs * 16) / 15);
    expect(foot, 'his way to the point, against the pause\'s ride').toBeGreaterThan(pauseS(b) * b.c.kit.rideLs);
    expect(b.card.orElse!(b.c, tellFor(b, foot / 8), []), 'with the time to ride an eighth of the way').toBe(true);
  });

  it('a mark kept from the card before over all the corridor but its last step to the point: the route is the place nearest the point', () => {
    const { b, point, foot } = along1((g) => g.c.kit.wayOutClearL * 2);
    // No place beyond a line of the first pair lies within what he rides in the tell.
    expect(foot + b.c.kit.wayOutClearL / 2, 'his reach').toBeLessThan(keyed(b.heading, 'corridor_L') / 2 + keyed(b.heading, 'wide_L') + b.c.kit.safeGapL / 2);
    expect(foot / 8, 'the last step to the point, against the pause\'s ride').toBeLessThan(pauseS(b) * b.c.kit.rideLs);
    // The kept mark's rim crosses the middle line between the place nearest the point and the next.
    const rim = b.c.kit.safeGapL / 2 + (foot * 3) / 16;
    const r = foot * 2;
    const mid = along(point, ASLANT, rim + r);
    const kept = { kind: 'circle' as const, x: mid.x, y: mid.y, r };
    expect(dist(b.c.state.rider.pos, mid), 'the rider under the kept mark').toBeLessThan(r);
    expect(b.card.orElse!(b.c, tellFor(b, foot), [kept]), 'with the mark kept').toBe(true);
    // The same mark a quarter of the way nearer the point leaves no place of the line.
    const nearer = along(point, ASLANT, rim + r - foot / 4);
    expect(b.card.orElse!(b.c, tellFor(b, foot), [{ ...kept, x: nearer.x, y: nearer.y }]), 'with the mark nearer the point').toBe(false);
  });
});

describe('his cards of two parts, cast one after another', () => {
  for (const [code, after] of [['D5', 'D5'], ['D5', 'D7'], ['D6', 'D6']] as const) {
    it(`${after} after ${code} wakes no spent mark of the cast before, on any tick of its strike`, () => {
      const b = bed(code);
      b.c.own.aim = ASLANT;
      put(b.c.state.rider.pos, b.c.fight.ring!);
      put(b.c.body.pos, along(b.c.fight.ring!, ASLANT + TURN / 2, b.c.fight.ring!.r / 2));
      const cast = (card: LordCard, each: (t: number) => void): void => {
        const of = card.tell(b.c, b.strikeAt);
        for (let t = 0; t < of; t += 1) {
          card.strike(b.c, t, of);
          each(t);
        }
        for (const h of laid(b.c)) spend(b.c, h);
      };
      cast(b.card, () => undefined);
      // What the first cast left spent (a mark it keeps for the card after it is not).
      const spent = b.fresh().filter((h) => h.phase === 'spent');
      expect(spent.length, 'the spent marks of the first cast').toBeGreaterThan(0);
      cast(b.c.lord.cards[after]!, (t) => {
        for (const h of spent) expect(h.phase, `the first cast's ${String(h.own['part'])} on tick ${t} of the second strike`).toBe('spent');
      });
    });
  }
});
