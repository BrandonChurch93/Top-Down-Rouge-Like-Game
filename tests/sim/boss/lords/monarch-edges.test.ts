// THE EDGES OF THE ASHEN MONARCH'S CARDS (src/sim/boss/lords/monarch.ts), held after a sweep of the file
// (Dec 11, 2026, 11:12 AM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see
// whether a test goes red, and write tests for the changes that stood"). Ninety-nine lines were changed one
// at a time; under twelve of them the whole of tests/sim/boss/lords stayed green. All twelve change what the
// file says. Ten are held here, each by a clause that goes red under it; two (the second and the last of
// the pairs A7 tries) are held in monarch-tries.test.ts beside this file.
// The cards are the Monarch's own, taken from his lord, and their tells and strikes are called by hand on
// him in his ring. The places, the ticks and the hairs are the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { byName, wordByName } from '../../../../src/sim/boss/lords/by-name';
import { followedBy, laid, lordOf, lordOwn, spend } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { TURN, along, dist, unitOf, wrap } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { MONARCH_LAND } from '../../../../src/sim/boss/lords/monarch';
import { enter, lordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The width of the arithmetic, as a share: of the test alone, no measure of the game. */
const HAIR = 2 ** -30;
/** A bearing of the test's own, on no axis of the plan. */
const ASLANT = TURN / 7;

interface Bed { c: CardCtx; card: LordCard; heading: string; strikeAt: number; fresh: () => Hazard[] }

/**
 * The Monarch in his ring with no mark standing (the marks of the tell he came in on are spent, the frame's
 * own way), a card of his by its code, a tick a tell of his fallback's length would strike on, and the
 * marks laid since, spent or not.
 */
function bed(code: string): Bed {
  const f = lordFixture({ land: MONARCH_LAND });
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

describe('A1 Furnace Lance with no room to run: his boot past the wall\'s inside, his lance out of the ring', () => {
  /** He stands half his own radius past the inside of the wall and aims out of the ring. */
  const cornered = (): Bed => {
    const b = bed('A1');
    const ring = b.c.fight.ring!;
    b.c.own.aim = ASLANT;
    put(b.c.body.pos, along(ring, ASLANT, ring.r - b.c.body.radius / 2));
    return b;
  };

  it('a run of no length still takes one tick: the lance\'s front is live on it, and the spark fan the tick after, for its own time', () => {
    const b = cornered();
    const of = b.card.tell(b.c, b.strikeAt);
    expect(b.c.own.mem['travel'], 'the length he may run').toBe(0);
    expect(of, 'the ticks of the strike').toBe(1 + b.c.ctx.ticks(byName(b.heading, 'sparks_s')));
    b.card.strike(b.c, 0, of);
    expect(part(b, 'lane').phase, 'the lane on the tick of his run').toBe('live');
    expect(part(b, 'sparks').phase, 'the fan on the tick of his run').not.toBe('live');
    b.card.strike(b.c, 1, of);
    expect(laid(b.c), 'the lane after his run').not.toContain(part(b, 'lane'));
    expect(part(b, 'sparks').phase, 'the fan after his run').toBe('live');
  });

  it('his run holds him in the ring: after its first tick his body stands inside the wall by its own radius', () => {
    const b = cornered();
    const ring = b.c.fight.ring!;
    const of = b.card.tell(b.c, b.strikeAt);
    expect(dist(b.c.body.pos, ring), 'before the run').toBeGreaterThan(ring.r - b.c.body.radius);
    b.card.strike(b.c, 0, of);
    expect(dist(b.c.body.pos, ring), 'after the first tick of the run').toBeLessThanOrEqual((ring.r - b.c.body.radius) * (1 + HAIR));
  });
});

describe('A1 Furnace Lance cast twice', () => {
  it('the second cast wakes no mark of the first: its lane and its fan stay spent', () => {
    const b = bed('A1');
    b.c.own.aim = ASLANT;
    const once = (): void => {
      const of = b.card.tell(b.c, b.strikeAt);
      for (let t = 0; t < of; t += 1) b.card.strike(b.c, t, of);
      for (const h of laid(b.c)) spend(b.c, h);
    };
    once();
    const first = b.fresh();
    expect(first.length, 'the marks of the first cast').toBeGreaterThan(0);
    once();
    for (const h of first) expect(h.phase, `the first cast's ${String(h.own['part'])}`).toBe('spent');
  });
});

describe('A2 Iron Thurible', () => {
  it('is ready with the rider at its distance to the bit, and not a hair beyond', () => {
    const b = bed('A2');
    const within = byName(b.heading, 'within_L');
    const from = b.c.body.pos;
    const u = unitOf(ASLANT);
    const away = (d: number): Vec => ({ x: from.x + u.x * d, y: from.y + u.y * d });
    const d = toTheBit(within, (x) => dist(away(x), from) === within);
    expect(d, 'a place at the distance to the bit').not.toBeNull();
    put(b.c.state.rider.pos, away(d!));
    expect(b.card.ready(b.c), 'at the distance').toBe(true);
    put(b.c.state.rider.pos, away(within * (1 + 2 ** -20)));
    expect(dist(b.c.state.rider.pos, from), 'the place beyond').toBeGreaterThan(within);
    expect(b.card.ready(b.c), 'a hair beyond').toBe(false);
  });

  it('a strike of one tick stands where a longer strike ends: the ball at the far border of its fan', () => {
    const [short, whole] = [bed('A2'), bed('A2')];
    for (const b of [short, whole]) b.c.own.aim = ASLANT;
    short.card.tell(short.c, short.strikeAt);
    short.card.strike(short.c, 0, 1);
    const of = whole.card.tell(whole.c, whole.strikeAt);
    expect(of, 'the ticks of the card\'s own strike').toBeGreaterThan(1);
    whole.card.strike(whole.c, of - 1, of);
    expect(short.fresh()[0]!.shape).toEqual(whole.fresh()[0]!.shape);
    expect(short.fresh()[0]!.phase).toBe('live');
  });
});

describe('A4 Rake the Furnace by the wall', () => {
  it('a rider by the wall who steers off it: the gash begins at the wall behind him, not past it', () => {
    const b = bed('A4');
    const ring = b.c.fight.ring!;
    const long = byName(b.heading, 'long_L');
    /** How near the wall he stands: of the test, under half the gash. */
    const near = ring.r / 16;
    expect(long / 2, 'half the gash, against his room behind').toBeGreaterThan(near);
    put(b.c.state.rider.pos, along(ring, ASLANT, ring.r - near));
    const inward = unitOf(ASLANT + TURN / 2);
    b.c.state.rider.steer = { x: inward.x, y: inward.y };
    b.card.tell(b.c, b.strikeAt);
    const h = b.fresh()[0]!;
    const from = { x: h.own['x'] as number, y: h.own['y'] as number };
    expect(dist(from, ring), 'the gash\'s beginning from the ring\'s middle').toBeLessThanOrEqual(ring.r * (1 + HAIR));
    expect(Math.abs(dist(from, ring) - ring.r), 'the gash\'s beginning from the wall').toBeLessThan(ring.r * HAIR);
    expect(h.own['travel'] as number, 'its length').toBeLessThan(near + long / 2 + ring.r * HAIR);
  });
});

describe('A5 Ember Litany with another card than its follow-up after it', () => {
  it('keeps no ring past its strike: the dotted ring lingers for the named follow-up alone', () => {
    const b = bed('A5');
    const followUp = wordByName(b.heading, 'followUp');
    const before = b.c.own.held.length;
    /** The slots tried: of the test, more than a loop is long. */
    const slot = [0, 1, 2, 3, 4, 5, 6, 7].find((s) => { b.c.own.slot = s; return followedBy(b.c) !== followUp; });
    expect(slot, 'a slot another card follows').toBeDefined();
    b.c.own.slot = slot!;
    const of = b.card.tell(b.c, b.strikeAt);
    for (let t = 0; t < of; t += 1) b.card.strike(b.c, t, of);
    expect(b.fresh().some((h) => h.own['dotted'] === true), 'a dotted ring was laid').toBe(true);
    expect(b.c.own.held.length, 'the marks kept past the card').toBe(before);
  });
});

describe('A6 Hung Chain', () => {
  it('a strike that ends on the tick its sweep begins stands where a longer strike ends: the head at the far border of its fan', () => {
    const [short, whole] = [bed('A6'), bed('A6')];
    for (const b of [short, whole]) b.c.own.aim = ASLANT;
    const on = short.c.ctx.ticks(byName(short.heading, 'sweepOn_s'));
    short.card.tell(short.c, short.strikeAt);
    short.card.strike(short.c, on, on + 1);
    const of = whole.card.tell(whole.c, whole.strikeAt);
    expect(of - 1, 'the last tick of the card\'s own strike, against the sweep\'s first').toBeGreaterThan(on);
    whole.card.strike(whole.c, of - 1, of);
    expect(part(short, 'sweep').shape).toEqual(part(whole, 'sweep').shape);
    expect(part(short, 'sweep').phase).toBe('live');
  });
});

describe('A7 Last Draught with the rider on the ring\'s very middle', () => {
  it('the first draught comes from behind the Monarch: its axis is his aim turned about', () => {
    const b = bed('A7');
    const ring = b.c.fight.ring!;
    b.c.own.aim = ASLANT;
    put(b.c.state.rider.pos, ring);
    b.card.tell(b.c, b.strikeAt);
    const axis = part(b, 'first').own['axis'] as number;
    expect(Math.abs(wrap(axis - (ASLANT + TURN / 2))), 'the first draught\'s axis from his aim turned about').toBeLessThan(HAIR);
  });
});
