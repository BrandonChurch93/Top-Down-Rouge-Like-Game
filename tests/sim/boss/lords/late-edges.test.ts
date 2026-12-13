// THE EDGES OF WHAT THE LATE LORDS SHARE (src/sim/boss/lords/late.ts, by-name.ts), held after a sweep of the
// two files (Dec 11, 2026, 2:24 AM MT; the lead's order ld9: "in a scratch copy change one rule line at a time,
// see whether a test goes red, and write tests for the changes that stood"). Thirty lines were changed one
// at a time; under eleven of them the whole of tests/sim/boss/lords stayed green. Each of the eleven changes
// what a file says, and each is held here by a clause that goes red under it.
// The angles, the shares and the handles are the test's own: parts of a turn and of the time. No number of
// the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { views } from '../../../../src/data/index';
import type { LordNumberName, LordWordName } from '../../../../src/data/index';
import type { Hazard, Shape } from '../../../../src/sim/contract/index';
import { byName, wordByName } from '../../../../src/sim/boss/lords/by-name';
import { nameOf } from '../../../../src/sim/boss/lords/cards';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { TURN } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { QUARTER, base, crossing, curveOf, firstLegal } from '../../../../src/sim/boss/lords/late';
import { enter, lordFixture, rideTo } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A word no card of the data bears. */
const NO_CARD = 'No card of the test';

/** A lord in his ring, the rider across the ring from him, and the tick a card of the fallback's tell would strike. */
function bed(): { c: CardCtx; strikeAt: number; all: Shape; small: Shape } {
  const f = lordFixture();
  const body = enter(f);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
  const ring = fight.ring!;
  const at = { x: ring.x, y: ring.y - ring.r / 2 };
  body.pos = { ...at };
  body.prev = { ...at };
  rideTo(f, { x: ring.x, y: ring.y + ring.r / 2 });
  const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
  return {
    c,
    strikeAt: f.state.clock.tick + Math.round(tellS * f.ctx.data.stepHz),
    // A mark over all the ground he can reach, and one about the lord's own feet.
    all: { kind: 'circle', x: ring.x, y: ring.y, r: 4 * ring.r },
    small: { kind: 'circle', x: at.x, y: at.y, r: c.kit.safeGapL },
  };
}

/** Keep a mark from the card before, as the frame's list holds one. */
function keep(c: CardCtx, shape: Shape): void {
  const id = 1 + Math.max(0, ...c.state.hazards.map((h) => h.id));
  c.state.hazards.push({ id, phase: 'live', shape } as unknown as Hazard);
  c.own.held.push({ id, card: 'A card of the test', until: c.state.clock.tick + 1 });
}

describe('late.ts, what every card has on its heading', () => {
  it('says of no card that it calls helpers: a hand whose card calls says so itself', () => {
    // The headings of the view `base` answers for: an attack card's (cards.ts, nameOf) whose Tell names its
    // time (timesOf). The others name a section, or a card its own hand makes whole.
    const made = Object.keys(views.lordNumbers.cards).flatMap((heading) => {
      try { return [{ heading, card: base('X', heading) }]; } catch { return []; }
    });
    expect(made.length).toBeGreaterThan(0);
    for (const { heading, card } of made) expect([card.name, card.call], heading).toEqual([nameOf(heading), false]);
  });
});

describe('late.ts, the first placement that leaves room to answer', () => {
  it('a placement of no mark is the first legal one where no mark is kept', () => {
    const { c, strikeAt, all } = bed();
    expect(firstLegal(c, strikeAt, [[all], []])).toBe(1);
  });

  it('a mark kept from the card before counts with a placement of no mark too: with no room beside it, none is legal and the first is given', () => {
    const { c, strikeAt, all, small } = bed();
    keep(c, all);
    expect(firstLegal(c, strikeAt, [[small], []])).toBe(0);
  });
});

describe('late.ts, a wedge that crosses a fan', () => {
  const at = { x: 0, y: 0 };
  const dir = QUARTER / 3;
  const full = QUARTER / 2;
  const reach = 1;

  it('a wedge wider than its fan is clipped to the fan\'s borders: it is the fan, and stands still', () => {
    for (const share of [0, 1 / 2, 1]) {
      const w = crossing(at, dir, full, QUARTER, reach, share, 1);
      expect([w.halfAngle, w.dir], `share ${share}`).toEqual([full / 2, dir]);
    }
  });

  it('a share before the crossing began is its first edge, a share past its end is its last', () => {
    const wedge = full / 4;
    for (const turn of [1, -1] as const) {
      expect(crossing(at, dir, full, wedge, reach, 0 - 1 / 2, turn)).toEqual(crossing(at, dir, full, wedge, reach, 0, turn));
      expect(crossing(at, dir, full, wedge, reach, 1 + 1 / 2, turn)).toEqual(crossing(at, dir, full, wedge, reach, 1, turn));
    }
    // The two edges are apart, so the clause above says something.
    expect(crossing(at, dir, full, wedge, reach, 0, 1).dir).not.toBe(crossing(at, dir, full, wedge, reach, 1, 1).dir);
    expect(TURN).toBeGreaterThan(full);
  });
});

describe('late.ts, a timing curve by its two handles', () => {
  it('handles on the very edges of the time are inside it: both at its end, both at its start', () => {
    for (const x of [0, 1]) {
      const curve = curveOf(x, 0, x, 1);
      expect([curve(0), curve(1)], `handles at ${x}`).toEqual([0, 1]);
      const shares = [1 / 4, 1 / 2, 3 / 4].map((s) => curve(s));
      expect([...shares].sort((a, b) => a - b), `handles at ${x}`).toEqual(shares);
    }
  });

  it('at the end of the time and past it the whole way is done, to the bit', () => {
    const curve = curveOf(1 / 4, 0, 1 / 4, 1 / 2);
    expect(curve(1)).toBe(1);
    expect(curve(2)).toBe(1);
    expect(curve(1 / 2)).toBeLessThan(1);
  });
});

describe('by-name.ts, a heading the data\'s view does not hold', () => {
  it('a number asked of it is refused in the door\'s own words', () => {
    const real = Object.keys(views.lordNumbers.cards)[0]! as keyof typeof views.lordNumbers.cards;
    const name = Object.keys(views.lordNumbers.cards[real].numbers)[0]! as LordNumberName;
    expect(byName(real, name)).toBe(views.lordNumbers.cards[real].numbers[name]);
    expect(() => byName(NO_CARD, name)).toThrow(`"${NO_CARD}" is no card of the data's view of the lords' numbers`);
  });

  it('a word asked of it is refused in the door\'s own words', () => {
    const real = Object.keys(views.lordWords.cards)[0]! as keyof typeof views.lordWords.cards;
    const name = Object.keys(views.lordWords.cards[real].words)[0]! as LordWordName;
    expect(wordByName(real, name)).toBe(views.lordWords.cards[real].words[name]);
    expect(() => wordByName(NO_CARD, name)).toThrow(`"${NO_CARD}" is no card of the data's view of the lords' words`);
  });
});
