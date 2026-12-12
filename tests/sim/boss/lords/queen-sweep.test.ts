// THE GLOAMING QUEEN'S CARDS AT THEIR EDGES (the lead's ld9: "in a scratch copy change one rule line at a time,
// see whether a test goes red, and write tests for the changes that stood"). Each clause here holds one line of
// src/sim/boss/lords/queen.ts that stood changed with every test that reaches her green.
//
// The fight is the stub rider's of LA7.10 (helpers.ts, lordFixture); a card is asked by hand in a phase, as
// archon-sweep.test.ts asks it. A clause named "by hand" holds a state the game may never reach: the line is
// held all the same, since the file's own words name the guard. No number of the game is typed: each is read
// from the plan's own line (plan-lords.ts) or from the data's kit.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Vec } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { followedBy } from '../../../../src/sim/boss/lords/frame';
import { along, dist } from '../../../../src/sim/boss/lords/geometry';
import type { LordProp } from '../../../../src/sim/boss/lords/seam';
import { COPY, queen } from '../../../../src/sim/boss/lords/queen';
import { NEAR, at, enter, events, hazards, kit, lordFixture, rideTo, toPhase, view } from './helpers';
import type { LordFixture } from './helpers';
import { take, takeWords } from './plan-lords';

/**
 * The data's attack cards with the test's hand on them: the real card unless a clause names a heading whose
 * card is to name no tell. So the guard of queen.ts (tellOf) can be asked for what it says of such a card.
 */
const dataHand = vi.hoisted(() => ({ noTell: undefined as string | undefined }));
vi.mock('../../../../src/data/index', async (orig) => {
  const real = await orig<typeof import('../../../../src/data/index')>();
  return {
    ...real,
    attackCard: (...args: Parameters<typeof real.attackCard>): ReturnType<typeof real.attackCard> => {
      const card = real.attackCard(...args);
      return args[1] === dataHand.noTell ? { ...card, tell_s: undefined } : card;
    },
  };
});

/**
 * The way-out check with the test's hand on it: the real check (frame.ts, wayOut) unless a clause sets an
 * answer. With an answer set, each try a card shows the check is written down (the bearings of its first two
 * sectors and the rule of places it hands over) and answered by its place in the row. So the row of tries
 * G8 makes is held without a scene that needs the real check to refuse a try (the pick of lot 13).
 */
const search = vi.hoisted(() => ({
  answer: undefined as ((n: number) => boolean) | undefined,
  tries: [] as { axes: number[]; counts: ((p: { x: number; y: number }) => boolean) | undefined }[],
}));
vi.mock('../../../../src/sim/boss/lords/frame', async (orig) => {
  const real = await orig<typeof import('../../../../src/sim/boss/lords/frame')>();
  return {
    ...real,
    wayOut: (...args: Parameters<typeof real.wayOut>): boolean => {
      if (search.answer === undefined) return real.wayOut(...args);
      search.tries.push({ axes: args[1].slice(0, 2).map((s) => (s as { dir: number }).dir), counts: args[3] });
      return search.answer(search.tries.length - 1);
    },
  };
});

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop). A limit of the
 * clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const G1 = 'G1. Thorn Courtesy, The Gloaming Queen';
const G2 = 'G2. Mirror Court, The Gloaming Queen';
const G5 = 'G5. Kindly Lie, The Gloaming Queen';
const G6 = 'G6. Thorn Through Glass, The Gloaming Queen';
const G7 = 'G7. Silver Footfall, The Gloaming Queen';
const G8 = 'G8. Last Court, The Gloaming Queen';
const LAND = 7;
const EAST = 0;
const WEST = Math.PI;
const TURN = 2 * Math.PI;
const QUARTER = Math.PI / 2;
/** The fineness of her search for a legal turn (queen.ts: "by 32nds of a turn"): a fineness of the search, no number of the game. */
const TURN_STEPS = 32;
/** Words of the plan's prose for a count and for a place in a row: words of English, no numbers of the game. */
const COUNTS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];
const PLACES = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
/** The phases as the plan writes them. */
const ROMAN = ['', 'I', 'II', 'III'];
/** The moments of her copies (contract 3, V3). */
const APPEAR = 'figuresAppear';
const FOLD = 'figuresFold';
const VANISH = 'figureVanishes';
/** A card's code and a prop's kind that are none of hers: of the test. */
const STRANGE_CARD = 'no card of hers';
const STRANGE_KIND = 'no copy';

const ringOf = (f: LordFixture) => f.state.boss!.ring!;
const gate = (f: LordFixture): number => view(f).gate;
const bearingOf = (from: Vec, to: Vec): number => Math.atan2(to.y - from.y, to.x - from.x);
const said = (f: LordFixture, moment: string): number => events(f, 'bossBeat').filter((e) => e.moment === moment).length;
const copiesOf = (c: CardCtx, card?: string): LordProp[] => c.own.props.filter((p) => p.kind === COPY && (card === undefined || p.card === card));
const placeOf = (p: LordProp): Vec => ({ x: (p.shape as { x: number }).x, y: (p.shape as { y: number }).y });
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/** Her body set at a place by hand. */
const stand = (c: CardCtx, p: Vec): void => {
  c.body.pos = { ...p };
  c.body.prev = { ...p };
};
/** The floor a copy may stand on: her own body's middle inside the wall (queen.ts, legalFloor). */
const floorR = (c: CardCtx): number => c.fight.ring!.r - c.body.radius;

beforeEach(() => {
  dataHand.noTell = undefined;
  search.answer = undefined;
  search.tries = [];
});

/** A card asked by hand in a phase of the stub rider's fight, as archon-sweep.test.ts has it (hand): the bag's props are emptied with its marks. */
function hand(phase: number): { f: LordFixture; c: CardCtx; ask: (card: LordCard, p: Vec, ticks: number, aim?: number) => number } {
  const f = lordFixture({ land: LAND });
  const body = enter(f);
  toPhase(f, phase);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, LAND) };
  return {
    f,
    c,
    ask(card, p, ticks, aim) {
      for (const h of hazards(f)) h.phase = 'spent';
      f.state.hazards.length = 0;
      c.own.hazards = [];
      c.own.held = [];
      c.own.mem = {};
      c.own.props = [];
      rideTo(f, p);
      c.own.aim = aim ?? bearingOf(body.pos, p);
      return card.tell(c, f.state.clock.tick + ticks);
    },
  };
}

/** Mirror Court asked by hand in Phase I with the rider half the ring out, a quarter turn from the gate: two copies stand. */
function mirrorCourt(): { f: LordFixture; c: CardCtx; card: LordCard; strikeAt: number; of: number } {
  const [, tellS] = take(G2, 'Tell', '^True NUM L wide Bolt line from the queen to the rim, NUM s');
  const h = hand(ROMAN.indexOf('I'));
  const card = h.c.lord.cards['G2']!;
  const tellTicks = h.f.ctx.ticks(tellS!);
  const strikeAt = h.f.state.clock.tick + tellTicks;
  const of = h.ask(card, at(ringOf(h.f), gate(h.f) + QUARTER, ringOf(h.f).r / 2), tellTicks);
  h.c.own.card = 'G2';
  expect(copiesOf(h.c, 'G2')).toHaveLength(2);
  return { f: h.f, c: h.c, card, strikeAt, of };
}

/** A prop set in the bag by hand. */
const propOf = (c: CardCtx, card: string, kind: string): LordProp =>
  ({ card, kind, shape: { kind: 'circle', x: c.body.pos.x, y: c.body.pos.y, r: c.body.radius }, from: c.state.clock.tick, until: c.state.clock.tick + 1, solid: false }) as LordProp;

describe('her copies in the bag (queen.ts, copyAt, foldAt, showFigures, copiesTold, foldCopies, fold)', () => {
  const [recoveryS] = take(G2, 'Recovery', '^NUM s\\.');

  it('a copy stands as a circle as wide as her own body, from the tick its card is told ("A copy of hers stands at a place")', () => {
    const { f, c } = mirrorCourt();
    for (const p of copiesOf(c)) {
      expect(p.shape).toMatchObject({ kind: 'circle', r: c.body.radius });
      expect(p.from).toBe(f.state.clock.tick);
    }
  });

  it('a copy is told to stand to the end of its card\'s plain recovery: the strike\'s tick, the strike\'s ticks and the recovery\'s ("the two copies fold", l.579)', () => {
    const { f, c, strikeAt, of } = mirrorCourt();
    expect(of).toBeGreaterThan(0);
    expect(f.ctx.ticks(recoveryS!)).toBeGreaterThan(0);
    for (const p of copiesOf(c)) expect(p.until).toBe(strikeAt + of + f.ctx.ticks(recoveryS!));
  });

  it('by hand, a prop of another kind in her bag is no figure of the fight (B14 "the false figures standing now")', () => {
    const { f, c } = mirrorCourt();
    c.own.props.push(propOf(c, 'G2', STRANGE_KIND));
    c.lord.shown!(c);
    expect(f.state.boss!.figures).toHaveLength(2);
    for (const g of f.state.boss!.figures!) expect(g.kind).toBe(COPY);
  });

  it('by hand, the tell that stands says the copies of its own card and no other\'s: a copy of another card carries no word of its end', () => {
    const { c, card } = mirrorCourt();
    const other = propOf(c, STRANGE_CARD, COPY);
    c.own.props.push(other);
    card.told!(c);
    for (const p of copiesOf(c, 'G2')) expect(p.sinks).toBe(FOLD);
    expect(other.sinks).toBeUndefined();
  });

  it('by hand, a tell that stands with none of its copies on the floor says no figure appears ("Omit each copy that cannot use legal floor", l.575)', () => {
    const { f, c, card } = mirrorCourt();
    c.own.props = [propOf(c, STRANGE_CARD, COPY)];
    const before = said(f, APPEAR);
    card.told!(c);
    expect(said(f, APPEAR)).toBe(before);
  });

  it('by hand, her own tend takes off copies alone: a prop of another kind stands on', () => {
    const { c } = mirrorCourt();
    const other = propOf(c, STRANGE_CARD, STRANGE_KIND);
    c.own.props.push(other);
    c.own.step = 'tell';
    c.lord.tend!(c);
    expect(c.own.props).toContain(other);
    expect(copiesOf(c, 'G2')).toHaveLength(2);
  });

  it('by hand, a card\'s end folds the copies of that card alone', () => {
    const { c, card } = mirrorCourt();
    const other = propOf(c, STRANGE_CARD, COPY);
    c.own.props.push(other);
    card.done!(c);
    expect(copiesOf(c, 'G2')).toHaveLength(0);
    expect(c.own.props).toContain(other);
  });
});

describe('her copies stand to the end of their card\'s plain recovery, card by card (queen.ts, foldAt at each tell)', () => {
  const cards: [string, string, string][] = [
    ['G2', G2, '^NUM s\\.'],
    ['G5', G5, '^NUM s plain'],
    ['G6', G6, '^NUM s\\.'],
    ['G7', G7, '^NUM s\\.'],
    ['G8', G8, '^NUM s plain'],
  ];
  it.each(cards)('%s, asked by hand: each copy is told to stand to the strike\'s tick, the strike\'s ticks and the plain recovery\'s', (code, heading, pattern) => {
    const [recoveryS] = take(heading, 'Recovery', pattern);
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const card = c.lord.cards[code]!;
    const ring = ringOf(f);
    stand(c, { x: ring.x, y: ring.y });
    const tellTicks = f.ctx.ticks(card.tellS);
    const strikeAt = f.state.clock.tick + tellTicks;
    const of = ask(card, at(ring, gate(f) + QUARTER, ring.r / 2), tellTicks);
    expect(f.ctx.ticks(recoveryS!)).toBeGreaterThan(0);
    expect(copiesOf(c, code).length).toBeGreaterThan(0);
    for (const p of copiesOf(c, code)) expect(p.until).toBe(strikeAt + of + f.ctx.ticks(recoveryS!));
  });
});

describe('the measures of her cards (queen.ts, the cards\' own fields)', () => {
  it('of her eight cards G4 alone is a call ("G4 calls them once", l.558), and a card has an open recovery where its Recovery names one and nowhere else', () => {
    const { c } = hand(ROMAN.indexOf('I'));
    const codes = Object.keys(c.lord.cards).sort();
    expect(codes).toHaveLength(COUNTS.indexOf('six') + COUNTS.indexOf('two'));
    for (const code of codes) {
      const card = c.lord.cards[code]!;
      expect(card.call, code).toBe(code === 'G4');
      const [recovery] = takeWords(c.lord.section.cardHeading[code]!, 'Recovery', '^(.*)$');
      expect(card.openS !== null, code).toBe(/\bopen\b/.test(recovery!));
    }
  });

  it('by hand, a Mirror Court whose card in the data names no tell is no card: she is not built, and the words name the card', () => {
    const { f, c } = hand(ROMAN.indexOf('I'));
    const heading = c.lord.section.cardHeading['G2']!;
    expect(() => queen(f.ctx, c.lord.section, c.kit)).not.toThrow();
    dataHand.noTell = heading;
    expect(() => queen(f.ctx, c.lord.section, c.kit)).toThrow(heading);
  });
});

describe('G1 Thorn Courtesy at its range', () => {
  const [within] = take(G1, 'When', '^Within NUM L on its slot');

  it('by hand, it is ready with the rider\'s middle exactly its range from hers, and not a little beyond ("Within", l.564)', () => {
    const { f, c } = hand(ROMAN.indexOf('I'));
    const card = c.lord.cards['G1']!;
    stand(c, { x: 0, y: 0 });
    rideTo(f, { x: within!, y: 0 });
    expect(dist(f.state.rider.pos, c.body.pos)).toBe(within);
    expect(card.ready(c)).toBe(true);
    rideTo(f, { x: within! + NEAR, y: 0 });
    expect(card.ready(c)).toBe(false);
  });
});

describe('G2 Mirror Court at its edges', () => {
  const [beside, copyR] = take(G2, 'When', 'Place one translucent copy NUM degrees to each side of the line from arena center to the Queen, at radius NUM L');
  const [, tellS] = take(G2, 'Tell', '^True NUM L wide Bolt line from the queen to the rim, NUM s');
  /** A turn off the gate axis for her place: of the test. */
  const OFF_AXIS = QUARTER / 2;
  /** The degrees of a whole turn: of geometry. */
  const DEG_PER_TURN = 360;

  it('with her body off the gate axis the copies stand either side of the line from the arena\'s middle to her, not of the gate axis ("to each side of the line from arena center to the Queen", l.575)', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const ring = ringOf(f);
    const toHer = gate(f) + OFF_AXIS;
    stand(c, at(ring, toHer, ring.r / 3));
    ask(c.lord.cards['G2']!, at(ring, gate(f) + QUARTER + OFF_AXIS, ring.r / 2), f.ctx.ticks(tellS!));
    const places = copiesOf(c, 'G2').map(placeOf);
    expect(places).toHaveLength(2);
    for (const side of [-1, 1]) {
      const turn = (side * beside! * TURN) / DEG_PER_TURN;
      expect(places.some((q) => away(q, at(ring, toHer + turn, copyR!)) < NEAR), `the copy ${side} of the line to her`).toBe(true);
      expect(places.some((q) => away(q, at(ring, gate(f) + turn, copyR!)) < NEAR), `no copy ${side} of the gate axis`).toBe(false);
    }
  });

  it('by hand, a line of no length still strikes: with her foot beyond the wall the strike has a tick ("strike duration is the marked length divided by that pace", l.578)', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('I'));
    const ring = ringOf(f);
    const out = gate(f) + QUARTER;
    stand(c, at(ring, out, ring.r));
    const of = ask(c.lord.cards['G2']!, at(ring, out, 2 * ring.r), f.ctx.ticks(tellS!), out);
    expect(hazards(f)).toHaveLength(1);
    expect(of).toBeGreaterThan(0);
  });
});

describe('G5 Kindly Lie: where the reflected queen stands', () => {
  const [aside] = take(G5, 'When', 'reflected queen NUM L left or right of the real one');
  const [, tellS] = take(G5, 'Tell', '^One real NUM L radius Landing ring, NUM s');

  it('by hand, with the rider as far from her left as from her right the copy stands on the left of the screen (queen.ts, the PICK of l.608: "the left when they are as far")', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('II'));
    const ring = ringOf(f);
    stand(c, { x: ring.x, y: ring.y });
    const here = { ...c.body.pos };
    // The rider on her own middle: the two places are as far from him as each other, to the last digit.
    expect(dist(along(here, EAST, aside!), here)).toBe(dist(along(here, WEST, aside!), here));
    ask(c.lord.cards['G5']!, here, f.ctx.ticks(tellS!), EAST);
    const places = copiesOf(c, 'G5').map(placeOf);
    expect(places).toHaveLength(1);
    expect(away(places[0]!, at(here, WEST, aside!))).toBeLessThan(NEAR);
  });

  it('by hand, "rotate to legal fit" (l.608): with the first place beyond the wall and a 32nd of a turn to either side legal, the copy stands a 32nd on with the growing angle', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('II'));
    const ring = ringOf(f);
    // She stands east of the arena's middle and the rider on it: her right is the farther side.
    const here = { x: ring.x + aside!, y: ring.y };
    stand(c, here);
    // The wall drawn in by hand: the floor ends between her right-hand place and the places a 32nd of a turn off it.
    const first = away(at(here, EAST, aside!), ring);
    const next = away(at(here, TURN / TURN_STEPS, aside!), ring);
    expect(next).toBeLessThan(first - NEAR);
    ring.r = (first + next) / 2 + c.body.radius;
    expect(floorR(c)).toBeLessThan(first - NEAR);
    expect(floorR(c)).toBeGreaterThan(next + NEAR);
    ask(c.lord.cards['G5']!, { x: ring.x, y: ring.y }, f.ctx.ticks(tellS!), WEST);
    const places = copiesOf(c, 'G5').map(placeOf);
    expect(places).toHaveLength(1);
    expect(away(places[0]!, at(here, TURN / TURN_STEPS, aside!))).toBeLessThan(NEAR);
  });

  it('by hand, the turn goes the whole way round: with her far side alone on legal floor the copy stands there, half a turn from the first place', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('II'));
    const ring = ringOf(f);
    // The floor drawn in by hand so that, from a place on its edge, only the place straight back across the
    // middle is floor: the place a 32nd of a turn short of it lies beyond the edge.
    const floor = aside! / 2 / Math.cos(TURN / TURN_STEPS / 2);
    ring.r = floor + c.body.radius;
    const here = { x: ring.x + floor, y: ring.y };
    stand(c, here);
    const last = TURN / 2 - TURN / TURN_STEPS;
    expect(away(at(here, WEST, aside!), ring)).toBeLessThan(floorR(c) - NEAR);
    for (const side of [-1, 1]) expect(away(at(here, side * last, aside!), ring)).toBeGreaterThan(floorR(c) + NEAR);
    ask(c.lord.cards['G5']!, { x: ring.x, y: ring.y }, f.ctx.ticks(tellS!), WEST);
    const places = copiesOf(c, 'G5').map(placeOf);
    expect(places).toHaveLength(1);
    expect(away(places[0]!, at(here, WEST, aside!))).toBeLessThan(NEAR);
  });
});

describe('G6 Thorn Through Glass: the side of the false silhouette', () => {
  const [, , aside] = take(G6, 'When', 'lock a NUM L Bolt line up to NUM L toward the rider or rim\\. Form one pale false silhouette at a legal NUM L offset across the line');
  const [tellS] = take(G6, 'Tell', '^One true Bolt line, NUM s');

  it('by hand, with the side of the growing angle beyond the wall the copy stands on the other side of the line ("at a legal 2.2 L offset across the line", l.619)', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('II'));
    const ring = ringOf(f);
    const out = gate(f) + QUARTER;
    // She stands half the offset inside the floor's edge and aims along the wall: the first side is outward.
    const here = at(ring, out, floorR(c) - aside! / 2);
    stand(c, here);
    const aim = out - QUARTER;
    expect(away(at(here, aim + QUARTER, aside!), ring)).toBeGreaterThan(floorR(c) + NEAR);
    expect(away(at(here, aim - QUARTER, aside!), ring)).toBeLessThan(floorR(c) - NEAR);
    ask(c.lord.cards['G6']!, at(here, aim, aside!), f.ctx.ticks(tellS!), aim);
    const places = copiesOf(c, 'G6').map(placeOf);
    expect(places).toHaveLength(1);
    expect(away(places[0]!, at(here, aim - QUARTER, aside!))).toBeLessThan(NEAR);
  });

  it('by hand, "a legal 2.2 L offset": a copy whose place lies exactly on the edge of the floor her own body may stand on is on legal floor, and stands there', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('II'));
    const ring = ringOf(f);
    // She stands on the line east of the rosette and aims a quarter turn back from east: the first side is due east.
    const aim = EAST - QUARTER;
    const here = { x: ring.x + floorR(c) - aside!, y: ring.y };
    stand(c, here);
    const first = along(here, aim + QUARTER, aside!);
    // The place the card tries first lies on the floor's edge to the last digit.
    expect(dist(first, ring)).toBe(floorR(c));
    ask(c.lord.cards['G6']!, along(here, aim, aside!), f.ctx.ticks(tellS!), aim);
    const places = copiesOf(c, 'G6').map(placeOf);
    expect(places).toHaveLength(1);
    expect(away(places[0]!, first)).toBeLessThan(NEAR);
  });
});

describe('G7 Silver Footfall: the keys of a tell of another length (ENEMIES-animation.md l.46 to l.48, by name from the data)', () => {
  const [stepFirst, stepLast] = takeWords(G7, 'Wind-up', 'Ease movement between the (\\w+) and (\\w+) keys');
  const [keyCount] = takeWords(G7, 'Keys', '^(\\w+) wind-up keys');
  const keys = COUNTS.indexOf(keyCount!.toLowerCase());
  /** A share of a tell far under a tick's and far over the rounding of a share: of the test. */
  const EDGE = NEAR ** 2;

  /**
   * Her step asked by hand with a tell of so many ticks, from the arena's middle toward a rider half the ring
   * out, and held tick by tick against the keys of a count: before the earlier key she stands, between the two
   * she is on her way, from the later one she stands on the disk's middle. Gives the ticks she was on her way.
   */
  function stepHeld(tellTicks: (f: LordFixture, every: number) => number, countOf: (tellS: number, least: number, every: number) => number, leastLeaned?: number): number {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    if (leastLeaned !== undefined) {
      // The data's view leaned by the test's hand: the game's least count of keys alone, every other number the data's own.
      const real = f.ctx.data.number;
      const leaned = Object.create(f.ctx.data) as typeof f.ctx.data;
      Object.defineProperty(leaned, 'number', { value: (name: Parameters<typeof real>[0]) => (name === 'tell_keys_min' ? leastLeaned : real(name)) });
      (f.ctx as { data: typeof f.ctx.data }).data = leaned;
    }
    const number = f.ctx.data.number;
    const card = c.lord.cards['G7']!;
    const ring = ringOf(f);
    const start = { x: ring.x, y: ring.y };
    stand(c, start);
    const n = tellTicks(f, number('tell_key_every_s'));
    const count = countOf(n / f.ctx.data.stepHz, number('tell_keys_min'), number('tell_key_every_s'));
    const stepFrom = (number('tell_last_key_share') * PLACES.indexOf(stepFirst!)) / (count - 1);
    const stepTo = (number('tell_last_key_share') * PLACES.indexOf(stepLast!)) / (count - 1);
    expect(stepFrom).toBeLessThan(stepTo);
    const from = f.state.clock.tick;
    ask(card, at(ring, gate(f) + QUARTER, ring.r / 2), n);
    const disk = hazards(f)[0]!.shape as unknown as Vec;
    const travel = away(start, disk);
    expect(travel).toBeGreaterThan(NEAR);
    let onWay = 0;
    for (let t = 0; t < n; t++) {
      f.state.clock.tick = from + t;
      card.tend!(c);
      const told = (t + 1) / n;
      const moved = away(c.body.pos, start);
      if (told < stepFrom - EDGE) expect(moved, `tick ${t} of ${n}, before the ${stepFirst} key`).toBe(0);
      else if (told > stepTo + EDGE) expect(away(c.body.pos, disk), `tick ${t} of ${n}, from the ${stepLast} key`).toBeLessThan(NEAR);
      else if (told > stepFrom + EDGE && told < stepTo - EDGE) {
        expect(moved, `tick ${t} of ${n}, between the keys`).toBeGreaterThan(0);
        expect(moved, `tick ${t} of ${n}, between the keys`).toBeLessThan(travel);
        onWay += 1;
      }
    }
    return onWay;
  }

  it('by hand, a tell longer than her five keys reach has as many keys as its length asks, a begun key counted whole ("n = max(3, ceil(T / 0.35))", ENEMIES-animation.md l.46): her step lies between the second and the fourth of those', () => {
    let asked = 0;
    const onWay = stepHeld(
      // The card's keys and one more, and half a key over: of the test.
      (f, every) => f.ctx.ticks(every * (keys + 1) + every / 2),
      (tellS, least, every) => {
        asked = Math.ceil(tellS / every);
        expect(Math.floor(tellS / every)).toBeLessThan(asked);
        expect(Math.floor(tellS / every)).toBeGreaterThan(Math.max(keys, least));
        return asked;
      },
    );
    expect(asked).toBeGreaterThan(keys);
    expect(onWay).toBeGreaterThan(0);
  });

  it('by hand, a tell shorter than her five keys ask still has her five ("The card\'s own count wins if larger", ENEMIES-animation.md l.46)', () => {
    const onWay = stepHeld(
      // A key and a half: of the test.
      (f, every) => f.ctx.ticks(every + every / 2),
      (tellS, least, every) => {
        expect(Math.max(least, Math.ceil(tellS / every))).toBeLessThan(keys);
        return keys;
      },
    );
    expect(onWay).toBeGreaterThan(0);
  });

  it('by hand, with the game\'s least count of keys leaned above her five, a short tell has that least count ("n = max(3, ceil(T / 0.35))", ENEMIES-animation.md l.46): her step lies between the second and the fourth of those', () => {
    // Two keys more than her card's own: of the test.
    const leaned = keys + 2;
    const onWay = stepHeld(
      // A key and a half: of the test.
      (f, every) => f.ctx.ticks(every + every / 2),
      (tellS, least, every) => {
        expect(least).toBe(leaned);
        expect(Math.max(keys, Math.ceil(tellS / every))).toBeLessThan(least);
        return least;
      },
      leaned,
    );
    expect(onWay).toBeGreaterThan(0);
  });
});

describe('her own tend, step by step (queen.ts, tend)', () => {
  /** A count of ticks of the test's own, to set an end apart from another. */
  const f7 = 7;
  it('by hand, in the tell of a card a copy of another card is gone and its own stand ("a copy of a card that is not under way ... is gone")', () => {
    const { c } = mirrorCourt();
    const other = propOf(c, STRANGE_CARD, COPY);
    c.own.props.push(other);
    c.own.step = 'tell';
    c.lord.tend!(c);
    expect(c.own.props).not.toContain(other);
    expect(copiesOf(c, 'G2')).toHaveLength(2);
  });

  it('by hand, in a rest no card is under way: the copies of the card last played are gone', () => {
    const { c } = mirrorCourt();
    c.own.step = 'rest';
    c.lord.tend!(c);
    expect(copiesOf(c)).toHaveLength(0);
  });

  it('by hand, in the recovery a copy stands to the recovery\'s own end, the open one\'s when it is open ("the two copies fold" in the recovery, l.579)', () => {
    const { c } = mirrorCourt();
    c.own.step = 'recovery';
    c.own.until = c.state.clock.tick + f7;
    c.lord.tend!(c);
    expect(copiesOf(c, 'G2').map((p) => p.until)).toEqual([c.own.until, c.own.until]);
  });

  it('by hand, in the recovery a prop of another kind keeps its own end', () => {
    const { c } = mirrorCourt();
    const other = propOf(c, 'G2', STRANGE_KIND);
    const was = other.until;
    c.own.props.push(other);
    c.own.step = 'recovery';
    c.own.until = was + f7;
    c.lord.tend!(c);
    expect(other.until).toBe(was);
  });

  it('by hand, in the strike the copies keep the end their tell gave them', () => {
    const { c } = mirrorCourt();
    const was = copiesOf(c, 'G2').map((p) => p.until);
    c.own.step = 'strike';
    c.own.until = Math.max(...was) + f7;
    c.lord.tend!(c);
    expect(copiesOf(c, 'G2').map((p) => p.until)).toEqual(was);
  });

  it('by hand, a copy of G6 that was never said to appear goes at her first hit without a word ("It vanishes on the Queen\'s first hit", l.626; the word of an end is its tell\'s to give)', () => {
    const { f, c } = hand(ROMAN.indexOf('II'));
    c.own.card = 'G6';
    c.own.step = 'strike';
    c.own.mem = { hp: c.body.hp + 1 };
    c.own.props = [propOf(c, 'G6', COPY)];
    const before = said(f, VANISH) + said(f, FOLD);
    c.lord.tend!(c);
    expect(copiesOf(c)).toHaveLength(0);
    expect(said(f, VANISH) + said(f, FOLD)).toBe(before);
  });
});

describe('G7 Silver Footfall: her stop and her copies (l.628)', () => {
  const [farL] = take(G7, 'When', 'Choose a legal destination up to NUM L toward the locked rider');
  const [asideL] = take(G7, 'When', 'track parallel at fixed NUM L left and right offsets');
  const [, tellS] = take(G7, 'Tell', '^One real NUM L Landing ring, NUM s');
  const markAt = (f: LordFixture): Vec => {
    const s = hazards(f)[0]!.shape as { x: number; y: number };
    return { x: s.x, y: s.y };
  };

  it('by hand, "shorten to nearest legal stop": aimed at a wall nearer than her step is long, the disk\'s middle lies on the edge of the floor her body may stand on', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    stand(c, along(ring, EAST, floorR(c) - farL! / 2));
    ask(c.lord.cards['G7']!, along(ring, WEST, floorR(c) / 2), f.ctx.ticks(tellS!), EAST);
    expect(Math.abs(dist(markAt(f), ring) - floorR(c))).toBeLessThan(NEAR);
  });

  it('by hand, "left and right offsets, normal to the selected path": with her step off the gate line the two copies stand square to her step, not to the gate line', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    stand(c, { x: ring.x, y: ring.y });
    const here = { ...c.body.pos };
    const aim = gate(f) + QUARTER / 2;
    ask(c.lord.cards['G7']!, along(ring, aim, floorR(c) / 2), f.ctx.ticks(tellS!), aim);
    const places = copiesOf(c, 'G7').map(placeOf);
    expect(places).toHaveLength(2);
    for (const side of [-1, 1]) {
      const want = along(here, aim + side * QUARTER, asideL!);
      expect(Math.min(...places.map((p) => away(p, want)))).toBeLessThan(NEAR);
    }
  });

  it('by hand, "Omit each copy whose swept path is not entirely legal": with her stop at the edge of her floor each copy would end beyond it, and none stands, though each would start on it', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    stand(c, along(ring, EAST, floorR(c) - farL!));
    const here = { ...c.body.pos };
    // Each copy's start is on her floor; its end, beside her stop, is not.
    for (const side of [-1, 1]) {
      expect(dist(along(here, EAST + side * QUARTER, asideL!), ring)).toBeLessThan(floorR(c));
      expect(dist(along(along(here, EAST, farL!), EAST + side * QUARTER, asideL!), ring)).toBeGreaterThan(floorR(c));
    }
    ask(c.lord.cards['G7']!, along(ring, WEST, floorR(c) / 2), f.ctx.ticks(tellS!), EAST);
    expect(Math.abs(dist(markAt(f), ring) - floorR(c))).toBeLessThan(NEAR);
    expect(copiesOf(c, 'G7')).toHaveLength(0);
  });

  it('by hand, a copy that has moved with her is still as wide as her body ("A copy of hers")', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    stand(c, { x: ring.x, y: ring.y });
    const card = c.lord.cards['G7']!;
    const strikeAt = f.state.clock.tick + f.ctx.ticks(tellS!);
    ask(card, along(ring, EAST, floorR(c) / 2), f.ctx.ticks(tellS!), EAST);
    const was = copiesOf(c, 'G7').map(placeOf);
    f.state.clock.tick = strikeAt - 1;
    card.tend!(c);
    const now = copiesOf(c, 'G7');
    expect(now).toHaveLength(2);
    now.forEach((p, i) => {
      expect(away(placeOf(p), was[i]!)).toBeGreaterThan(NEAR);
      expect((p.shape as { r: number }).r).toBe(c.body.radius);
    });
  });

  it('by hand, "over the actual marked distance": tended on the tell\'s first tick she stands where she stood; tended long after its last she stands on the disk\'s middle and no farther', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    stand(c, { x: ring.x, y: ring.y });
    const here = { ...c.body.pos };
    const card = c.lord.cards['G7']!;
    const from = f.state.clock.tick;
    const ticks = f.ctx.ticks(tellS!);
    ask(card, along(ring, EAST, floorR(c) / 2), ticks, EAST);
    const stop = markAt(f);
    expect(away(stop, here)).toBeGreaterThan(NEAR);
    card.tend!(c);
    expect(away(c.body.pos, here)).toBeLessThan(NEAR);
    f.state.clock.tick = from + 2 * ticks;
    card.tend!(c);
    expect(away(c.body.pos, stop)).toBeLessThan(NEAR);
  });

  it('by hand, "If followed by G1 the disk itself remains live": on the strike\'s last tick the disk is kept when the next slot is G1\'s, and not kept when it is another card\'s', () => {
    const [followUp] = takeWords(G7, 'Strike', 'If followed by (\\w+) the disk itself remains live');
    const keptWith = (next: (code: string) => boolean): number => {
      const { f, c, ask } = hand(ROMAN.indexOf('III'));
      const ring = ringOf(f);
      stand(c, { x: ring.x, y: ring.y });
      const card = c.lord.cards['G7']!;
      const of = ask(card, along(ring, EAST, floorR(c) / 2), f.ctx.ticks(tellS!), EAST);
      c.own.card = 'G7';
      const slots = c.lord.section.order[c.own.phase - 1]!.length;
      let found = false;
      for (let slot = 0; slot < slots && !found; slot++) {
        c.own.slot = slot;
        found = next(followedBy(c));
      }
      expect(found).toBe(true);
      card.strike!(c, of - 1, of);
      return c.own.held.length;
    };
    expect(keptWith((code) => code === followUp)).toBe(1);
    expect(keptWith((code) => code !== followUp)).toBe(0);
  });

  it('by hand, a body the card finds beyond the edge of her floor, aimed outward, has no way to go, and her tend sets her back on the floor\'s edge (queen.ts, tend: the ring holds her body)', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    // On the wall's own line, east of the rosette: her body's radius beyond where she may stand.
    stand(c, along(ring, EAST, ring.r));
    const card = c.lord.cards['G7']!;
    // The rider across the rosette; her aim is set outward by hand.
    ask(card, along(ring, WEST, ring.r / 2), f.ctx.ticks(tellS!), EAST);
    expect(away(markAt(f), along(ring, EAST, ring.r))).toBeLessThan(NEAR);
    card.tend!(c);
    expect(away(c.body.pos, along(ring, EAST, floorR(c)))).toBeLessThan(NEAR);
  });
});

describe('G8 Last Court: which seam counts as a way out (l.641)', () => {
  const [fullDeg, , apartDeg, refugeL] = take(G8, 'When', 'lock two NUM-degree sectors to radius NUM L, axes NUM degrees apart, with center refuge radius NUM L');
  const [narrowDeg, seamFromL] = take(G8, 'When', 'the NUM-degree seam counts only from NUM L from the rosette outward');
  const rad = (deg: number): number => (deg * Math.PI) / 180;
  /** The card with its two axes set by hand either side of the bearing `mid`, the narrow seam between them. */
  const locked = (mid: number): { c: CardCtx; says: (bearing: number, out: number) => boolean } => {
    const { f, c } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    c.own.mem = { first: mid - rad(apartDeg!) / 2, second: mid + rad(apartDeg!) / 2 };
    return { c, says: (bearing, out) => c.lord.cards['G8']!.refuge!(c, along(ring, bearing, out)) };
  };

  it('the plan\'s own figures agree: the narrow seam is what the two sectors leave of the angle between their axes', () => {
    expect(apartDeg! - fullDeg!).toBe(narrowDeg!);
    expect(seamFromL!).toBeGreaterThan(refugeL!);
  });

  it('by hand, "the 35-degree seam counts only from 3.5 L from the rosette outward": in the middle of the narrow seam a place nearer the rosette is no way out, a place farther is one', () => {
    const { says } = locked(QUARTER);
    expect(says(QUARTER, (refugeL! + seamFromL!) / 2)).toBe(false);
    expect(says(QUARTER, seamFromL! + NEAR)).toBe(true);
  });

  it('by hand, "with center refuge": on the same bearing a place inside the refuge is a way out, though it lies nearer the rosette than the seam counts from', () => {
    const { says } = locked(QUARTER);
    expect(says(QUARTER, refugeL! / 2)).toBe(true);
  });

  it('by hand, "the 105-degree seam along its whole length": across the rosette from the narrow seam a place nearer than that radius is a way out', () => {
    const { says } = locked(QUARTER);
    expect(says(QUARTER + TURN / 2, (refugeL! + seamFromL!) / 2)).toBe(true);
  });

  it('by hand, the rule is of the narrow seam alone: a place under a sector, nearer than that radius, is left to the sector\'s own mark', () => {
    const { says } = locked(QUARTER);
    // A quarter of a sector in from its edge on the narrow seam, on either side of the seam.
    const off = rad(narrowDeg!) / 2 + rad(fullDeg!) / 4;
    expect(says(QUARTER + off, (refugeL! + seamFromL!) / 2)).toBe(true);
    expect(says(QUARTER - off, (refugeL! + seamFromL!) / 2)).toBe(true);
  });

  it('by hand, a card that has locked no axes has no seam and refuses no place', () => {
    const { c, says } = locked(QUARTER);
    c.own.mem = {};
    expect(says(QUARTER, (refugeL! + seamFromL!) / 2)).toBe(true);
  });

  it('by hand, "from 3.5 L from the rosette outward": a place in the narrow seam exactly that far out is a way out', () => {
    const { c, says } = locked(EAST);
    const ring = c.fight.ring!;
    // The place the card is asked of lies that far out to the last digit.
    expect(dist(along(ring, EAST, seamFromL!), ring)).toBe(seamFromL!);
    expect(says(EAST, seamFromL!)).toBe(true);
  });
});

describe('G8 Last Court: where the two axes point (queen.ts, the PICK of l.641)', () => {
  const [tellS] = take(G8, 'Tell', '^Two real Cone marks, NUM s');
  /** How far two bearings lie apart, the short way round. */
  const apartOf = (a: number, b: number): number => Math.abs(((((a - b) % TURN) + TURN + TURN / 2) % TURN) - TURN / 2);
  const axisOf = (f: LordFixture, part: string): number => (hazards(f).find((h) => h.own['part'] === part)!.shape as { dir: number }).dir;

  it('by hand, with the rider on the rosette itself, where he has no bearing, the first sector points away from her locked aim', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    stand(c, along(ring, WEST, floorR(c) / 2));
    const aim = QUARTER / 2;
    ask(c.lord.cards['G8']!, { x: ring.x, y: ring.y }, f.ctx.ticks(tellS!), aim);
    expect(dist(f.state.rider.pos, ring)).toBe(0);
    expect(apartOf(axisOf(f, 'first'), aim + TURN / 2)).toBeLessThan(NEAR);
  });

  it('by hand, "with center refuge": a rider who stands in the refuge, clear of both sectors by the safe gap, with no time to ride, has his way out where he stands', () => {
    const [, , , refugeL] = take(G8, 'When', 'lock two NUM-degree sectors to radius NUM L, axes NUM degrees apart, with center refuge radius NUM L');
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    stand(c, along(ring, WEST, floorR(c)));
    const k = kit(f);
    // Half as far out as a place may lie and still keep the safe gap to a sector that begins at the refuge's rim.
    const out = (refugeL! - k.safeGapL / 2) / 2;
    expect(out).toBeGreaterThan(0);
    const from = along(ring, EAST, out);
    // The tell is the read time alone: he rides nowhere, and half the clear disk does not reach out of the refuge.
    expect(out + k.wayOutClearL / 2).toBeLessThan(refugeL!);
    ask(c.lord.cards['G8']!, from, f.ctx.ticks(k.reachMarginS), EAST);
    expect(c.own.way).not.toBeNull();
    expect(away(c.own.way!.place, from)).toBeLessThan(NEAR);
    expect(apartOf(axisOf(f, 'first'), EAST)).toBeLessThan(NEAR);
  });

  /** G8 asked by hand with the rider half the ring out on a bearing, the check answering each try by its place in the row. */
  const shown = (answer: (n: number) => boolean): { f: LordFixture; c: CardCtx; tries: typeof search.tries } => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    stand(c, along(ring, HIS + TURN / 2, floorR(c)));
    search.tries = [];
    search.answer = answer;
    ask(c.lord.cards['G8']!, along(ring, HIS, ring.r / 2), f.ctx.ticks(tellS!), HIS);
    search.answer = undefined;
    return { f, c, tries: search.tries };
  };
  /** The rider's bearing from the rosette in these clauses: off every axis of the floor. */
  const HIS = QUARTER / 3;
  const [, , apartDeg] = take(G8, 'When', 'lock two NUM-degree sectors to radius NUM L, axes NUM degrees apart, with center refuge radius NUM L');
  const apart = (apartDeg! * Math.PI) / 180;

  it('the check in the test\'s hand, "axes 145 degrees apart": the first try has the first sector on his bearing and the second that far on with the growing angle; the next try has the second to the other side', () => {
    const { tries } = shown(() => false);
    expect(apartOf(tries[0]!.axes[0]!, HIS)).toBeLessThan(NEAR);
    expect(apartOf(tries[0]!.axes[1]!, HIS + apart)).toBeLessThan(NEAR);
    expect(apartOf(tries[1]!.axes[0]!, HIS)).toBeLessThan(NEAR);
    expect(apartOf(tries[1]!.axes[1]!, HIS - apart)).toBeLessThan(NEAR);
  });

  it('the check in the test\'s hand, "Rotate to keep a reachable clear seam": after those two tries the pair is turned by 32nds of a turn, the nearer turn first, with the growing angle before against it, the second sector that far on each time', () => {
    const { tries } = shown(() => false);
    for (let i = 1; i <= TURN_STEPS / 2; i++) {
      const turn = (TURN * i) / TURN_STEPS;
      const [withIt, against] = [tries[2 * i]!, tries[2 * i + 1]!];
      expect(apartOf(withIt.axes[0]!, HIS + turn), `turn ${i}, with the growing angle`).toBeLessThan(NEAR);
      expect(apartOf(withIt.axes[1]!, HIS + turn + apart), `turn ${i}, with the growing angle`).toBeLessThan(NEAR);
      expect(apartOf(against.axes[0]!, HIS - turn), `turn ${i}, against it`).toBeLessThan(NEAR);
      expect(apartOf(against.axes[1]!, HIS - turn + apart), `turn ${i}, against it`).toBeLessThan(NEAR);
    }
  });

  it('the check in the test\'s hand, the turns go as far as the half turn and no farther: the last tries have the first sector straight across the rosette from his bearing', () => {
    const { tries } = shown(() => false);
    // Two tries on his bearing, then one each way for every 32nd of a turn up to the half turn.
    expect(tries).toHaveLength(2 + TURN_STEPS);
    for (const last of tries.slice(-2)) expect(apartOf(last.axes[0]!, HIS + TURN / 2)).toBeLessThan(NEAR);
  });

  it('the check in the test\'s hand: the sectors are laid as the first try the check takes has them; with every try refused they are laid as the first try of the row has them', () => {
    // A try of each kind: the second to the other side, and a turned pair.
    for (const taken of [1, 2 + TURN_STEPS / 4]) {
      const { f, tries } = shown((n) => n === taken);
      expect(tries).toHaveLength(taken + 1);
      expect(apartOf(axisOf(f, 'first'), tries[taken]!.axes[0]!)).toBeLessThan(NEAR);
      expect(apartOf(axisOf(f, 'second'), tries[taken]!.axes[1]!)).toBeLessThan(NEAR);
      expect(apartOf(tries[taken]!.axes[0]!, tries[0]!.axes[0]!) + apartOf(tries[taken]!.axes[1]!, tries[0]!.axes[1]!)).toBeGreaterThan(NEAR);
    }
    const { f, tries } = shown(() => false);
    expect(apartOf(axisOf(f, 'first'), tries[0]!.axes[0]!)).toBeLessThan(NEAR);
    expect(apartOf(axisOf(f, 'second'), tries[0]!.axes[1]!)).toBeLessThan(NEAR);
  });

  it('the check in the test\'s hand, "the 35-degree seam counts only from 3.5 L from the rosette outward": each try is shown with the rule of its own narrow seam, so a place in the middle of that seam nearer the rosette is refused, and a place as near across the rosette, in the wide seam, is not', () => {
    const [, , , refugeL] = take(G8, 'When', 'lock two NUM-degree sectors to radius NUM L, axes NUM degrees apart, with center refuge radius NUM L');
    const [, seamFromL] = take(G8, 'When', 'the NUM-degree seam counts only from NUM L from the rosette outward');
    const { f, tries } = shown(() => false);
    const ring = ringOf(f);
    const out = (refugeL! + seamFromL!) / 2;
    // The first try, the second to the other side, and a turned pair.
    for (const n of [0, 1, 2 + TURN_STEPS / 4]) {
      const { axes, counts } = tries[n]!;
      // The narrow seam lies between the two axes, the short way round from the one to the other.
      const narrow = axes[0]! + (((axes[1]! - axes[0]! + TURN + TURN / 2) % TURN) - TURN / 2) / 2;
      expect(counts, `try ${n}`).toBeDefined();
      expect(counts!(along(ring, narrow, out)), `try ${n}, the narrow seam`).toBe(false);
      expect(counts!(along(ring, narrow + TURN / 2, out)), `try ${n}, the wide seam`).toBe(true);
    }
  });

  it('by hand, "with center refuge radius 1.65 L": a place of the narrow seam exactly on the refuge\'s rim is in the refuge and is a way out', () => {
    const [, , , refugeL] = take(G8, 'When', 'lock two NUM-degree sectors to radius NUM L, axes NUM degrees apart, with center refuge radius NUM L');
    const { f, c } = hand(ROMAN.indexOf('III'));
    const ring = ringOf(f);
    // The two axes either side of the bearing east, the narrow seam between them.
    c.own.mem = { first: EAST - apart / 2, second: EAST + apart / 2 };
    const rim = along(ring, EAST, refugeL!);
    // The place the card is asked of lies that far out to the last digit.
    expect(dist(rim, ring)).toBe(refugeL!);
    expect(c.lord.cards['G8']!.refuge!(c, rim)).toBe(true);
    // A hair farther out it is the narrow seam, nearer than it counts.
    expect(c.lord.cards['G8']!.refuge!(c, along(ring, EAST, refugeL! + NEAR))).toBe(false);
  });
});
