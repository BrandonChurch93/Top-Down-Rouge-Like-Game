// What the lords of lands 5 to 8 share (src/sim/boss/lords/late.ts): the lines a probe of cuts of Dec 11,
// 2026, 1:16 to 1:29 AM MT found held by no test of the 17 files of tests/sim/boss/lords it ran every cut
// against (the late lords' own files, archon-cards.test.ts left out for its length; each cut laid in the
// working tree, the files run, the file put back; nothing of src committed; the other files of the folder
// were not run against the cuts, so a test of theirs may hold a line too). No fault of the module was
// found: the tests hold what is. These hold:
//  1. base: a card of these lords made of its heading alone is no call (game-plan/ENEMIES-lords.md l.41,
//     the post-call rest is a call card's; frame.ts, LordCard.call, "True when the card calls helpers");
//  2. firstLegal: a mark kept from the card before counts with a placement that has as many shapes as there
//     are kept marks (l.30, "Try the card's legal placement, then mirror and nearest legal rotation"; l.33,
//     "Recheck LR29 at the follow-up lock against the full current mark");
//  3. curveOf: a handle at the very start or the very end of the time stands inside it, and each handle
//     outside it is refused alone (game-plan/ENEMIES-animation.md l.49).
// No number of the game stands here: the shares of a ring and of a time are the test's own places.
import { describe, expect, it, vi } from 'vitest';
import type { AnyShape, Vec } from '../../../../src/sim/contract/index';
import { hold, lay } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import { curveOf, firstLegal } from '../../../../src/sim/boss/lords/late';
import { enter, hazards, kit, lordFixture, rideTo } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000"). These tests ride the lord's fixture to the tick his ring locks. A limit of
 * the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lands whose lords read late.ts: the fifth to the eighth (late.ts, its first line). */
const LATE_LANDS = [5, 6, 7, 8];

describe('the lords of lands 5 to 8: which of their cards is a call (ENEMIES-lords.md l.41; frame.ts, LordCard.call)', () => {
  // late.ts l.17. The older tests read the rest after a card by the card's own word `call`, so a card that
  // said it wrongly was held by none.
  it.each(LATE_LANDS)('land %i: a lord with no helpers has no call among his cards; one with helpers has a single call, which hurts nobody', (land) => {
    const f = lordFixture({ land });
    const lord = lordOf(f.ctx, land);
    const calls = Object.values(lord.cards).filter((card) => card.call);
    expect(Object.values(lord.cards).length).toBeGreaterThan(0);
    if (lord.helpers === null) {
      expect(calls.map((card) => card.code)).toEqual([]);
      return;
    }
    expect(calls).toHaveLength(['the call'].length);
    expect(calls[0]!.cls).toBeNull();
    // Every card that hurts is no call.
    for (const card of Object.values(lord.cards)) if (card.cls !== null) expect(card.call, card.code).toBe(false);
  });

  it('at least one of these lords has helpers and at least one has none: both sides of the test above are asked', () => {
    const with_ = LATE_LANDS.filter((land) => lordOf(lordFixture({ land }).ctx, land).helpers !== null);
    expect(with_.length).toBeGreaterThan(0);
    expect(with_.length).toBeLessThan(LATE_LANDS.length);
  });
});

describe('firstLegal: "the first of a card\'s placements that leaves room to answer", a mark kept from the card before counted with each (late.ts; ENEMIES-lords.md l.30, l.33)', () => {
  // late.ts l.44: the count of a placement's shapes and of the kept marks together. The older tests ask it
  // through the cards, where no placement has as many shapes as marks are kept and no room.
  const circle = (p: Vec, r: number): AnyShape => ({ kind: 'circle', x: p.x, y: p.y, r });

  /**
   * A lord's fight at the tick his ring locks, his marks taken away, the rider a quarter of the ring's radius
   * from its middle on the side away from the lord's body; one small mark of a card of his that hurts laid
   * half the radius from the middle on the lord's side and kept past its card (frame.ts, `hold`).
   */
  function scene(land: number): { f: LordFixture; c: CardCtx; card: LordCard; strikeAt: number; none: AnyShape[]; some: AnyShape[] } {
    const f = lordFixture({ land });
    const body = enter(f);
    const fight = f.state.boss!;
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, land) };
    for (const h of hazards(f)) h.phase = 'spent';
    f.state.hazards.length = 0;
    c.own.hazards = [];
    c.own.held = [];
    c.own.mem = {};
    const ring = fight.ring!;
    const d = Math.hypot(ring.x - body.pos.x, ring.y - body.pos.y);
    // The way from the lord's body through the ring's middle; the gate's own way down where he stands on it.
    const away: Vec = d > 0 ? { x: (ring.x - body.pos.x) / d, y: (ring.y - body.pos.y) / d } : { x: 0, y: 1 };
    rideTo(f, { x: ring.x + (away.x * ring.r) / 4, y: ring.y + (away.y * ring.r) / 4 });
    const card = Object.values(c.lord.cards).find((x) => x.cls !== null)!;
    c.own.card = card.code;
    const strikeAt = f.state.clock.tick + f.ctx.ticks(card.tellS);
    const small = c.kit.riderBodyR;
    const mark = lay(c, card, circle({ x: ring.x - (away.x * ring.r) / 2, y: ring.y - (away.y * ring.r) / 2 }, small), strikeAt, 1);
    hold(c, mark, strikeAt + 1);
    return {
      f, c, card, strikeAt,
      // One shape over the whole ring and more: no room to answer.
      none: [circle({ x: ring.x, y: ring.y }, ring.r * 2)],
      // One small shape beside the middle, across the way: the rider stands clear of it and of the kept mark.
      some: [circle({ x: ring.x - (away.y * ring.r) / 2, y: ring.y + (away.x * ring.r) / 2 }, small)],
    };
  }

  it.each(LATE_LANDS)('land %i: with one mark kept, a placement of one shape that leaves no room is passed over for the next that leaves it; the first is taken where it leaves room, and where none does', (land) => {
    const { c, strikeAt, none, some } = scene(land);
    expect(c.own.held).toHaveLength(none.length);
    expect(firstLegal(c, strikeAt, [none, some])).toBe([none, some].indexOf(some));
    expect(firstLegal(c, strikeAt, [some, none])).toBe([some, none].indexOf(some));
    expect(firstLegal(c, strikeAt, [none, none, some])).toBe([none, none, some].indexOf(some));
    // "the first when none does, and the frame then takes the fallback".
    expect(firstLegal(c, strikeAt, [none, none])).toBe(0);
  });

  it.each(LATE_LANDS)('land %i: a placement of no shape is legal unasked where no mark is kept, and is asked with the kept mark where one is', (land) => {
    const { f, c, strikeAt, none } = scene(land);
    // The kept mark alone leaves room: the empty placement is the first legal one.
    expect(firstLegal(c, strikeAt, [none, []])).toBe([none, []].length - 1);
    // With no mark kept and none to lay there is nothing to answer: the way out is not asked at all.
    for (const h of hazards(f)) h.phase = 'spent';
    c.own.held = [];
    c.own.way = null;
    expect(firstLegal(c, strikeAt, [[], none])).toBe(0);
    expect(c.own.way).toBeNull();
  });
});

describe('a timing curve by its two handles, at the ends of the time (late.ts, curveOf; ENEMIES-animation.md l.49)', () => {
  // late.ts l.76: queen-cards.test.ts refuses the first handle before the time and the second after it,
  // and lays one handle at the very start; the other ends and the other two refusals were held by none.
  const STEPS = 100;
  const shares = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);

  it.each<[string, number, number]>([['both at the start', 0, 0], ['both at the end', 1, 1], ['the first at the start, the second at the end', 0, 1], ['the first at the end, the second at the start', 1, 0]])('handles %s of the time stand inside it: the curve is made, runs from nothing to the whole and never goes back', (_name, x1, x2) => {
    const curve = curveOf(x1, 0, x2, 1);
    expect(curve(0)).toBe(0);
    expect(curve(1)).toBe(1);
    let last = 0;
    for (const s of shares) {
      expect(curve(s)).toBeGreaterThanOrEqual(last);
      last = curve(s);
    }
  });

  it('each handle outside the time is refused alone, before it and after it', () => {
    const BEFORE = -1 / 10;
    const AFTER = 11 / 10;
    const INSIDE = 1 / 2;
    for (const [x1, x2] of [[BEFORE, INSIDE], [AFTER, INSIDE], [INSIDE, BEFORE], [INSIDE, AFTER]] as const) {
      expect(() => curveOf(x1, 0, x2, 1), `handles at ${x1} and ${x2}`).toThrow(/outside the time/);
    }
  });
});
