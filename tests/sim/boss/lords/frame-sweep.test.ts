// THE LORDS' FRAME AT ITS EDGES (the lead's ld9: "in a scratch copy change one rule line at a time, see whether
// a test goes red, and write tests for the changes that stood"). Each clause here holds one line of
// src/sim/boss/lords/frame.ts that stood changed with the whole folder green.
//
// The fight is the stub rider's of LA7.10 (helpers.ts, lordFixture); the frame's own tools are asked by hand
// in a phase, with a card of hers named where a tool asks one. A clause named "by hand" holds a state the game
// may never reach: the line is held all the same, since the frame's own words name the guard. No number of the
// game is typed: a count of ticks or a width here is the test's own and is named so.
import { describe, expect, it, vi } from 'vitest';
import { atan2, cos, sin } from '../../../../src/core/math';
import { moveRound, noteDeparture, shapeBox, solidCircle, solidGap } from '../../../../src/sim/contract/index';
import type { AnyShape, Hazard, ShoveWay, Solid, Vec } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn, lordSection, lordView } from '../../../../src/sim/boss/lords/index';
import { blocks, callHelpers, endNeutral, followedBy, hasLord, heldMarks, helperBodies, hold, laid, lay, liveNeutral, lordRest, neutralMark, paceHelper, ridesOn, sinkProps, standProp, wayOut } from '../../../../src/sim/boss/lords/frame';
import { hpGrowth } from '../../../../src/sim/director/plan-of-level';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { enter, events, hazards, hit, kit, lordBody, lordFixture, regular, rideTo, tick, toGate, toPhase, until, untilStep, warn } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop). A limit of the
 * clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 7;
/** The phases as the plan writes them. */
const ROMAN = ['', 'I', 'II', 'III'];
/** A strike of the test's own: it begins some ticks on and lasts some ticks. Counts of the test, no numbers of the game. */
const TELL_TICKS = 5;
const STRIKE_TICKS = 3;

/** The frame's tools in the test's hand: a lord's fight in a phase, his bag emptied of marks. */
function hand(phase = ROMAN.indexOf('I')): { f: LordFixture; c: CardCtx; strikeAt: number; card: (code: string) => LordCard; calling: LordCard } {
  const f = lordFixture({ land: LAND });
  const body = enter(f);
  toPhase(f, phase);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, LAND) };
  for (const h of hazards(f)) h.phase = 'spent';
  f.state.hazards.length = 0;
  c.own.hazards = [];
  c.own.held = [];
  c.own.marks = [];
  c.own.mem = {};
  const cards = Object.values(c.lord.cards);
  const calling = cards.find((card) => card.cls === null);
  if (!calling) throw new Error('no card of this lord is a call');
  return { f, c, strikeAt: f.state.clock.tick + TELL_TICKS, card: (code) => c.lord.cards[code]!, calling };
}

/** A phase of a hazard as the contract writes it (types.ts, Hazard.phase). */
const TELL = 'tell';
const LIVE = 'live';
const SPENT = 'spent';

/** A circle under his body, as wide as his body: a shape of the test's own. */
const under = (c: CardCtx): AnyShape => ({ kind: 'circle', x: c.body.pos.x, y: c.body.pos.y, r: c.body.radius });

describe('a danger mark laid (frame.ts, lay)', () => {
  it('by hand, a card that hurts nobody lays no danger mark: the frame refuses it, and the words name the card', () => {
    const h = hand();
    const before = h.f.state.hazards.length;
    expect(() => lay(h.c, h.calling, under(h.c), h.strikeAt, STRIKE_TICKS)).toThrow(h.calling.code);
    expect(h.f.state.hazards).toHaveLength(before);
  });
});

describe('the neutral marks of a card (frame.ts, liveNeutral, endNeutral)', () => {
  /** A danger mark of a card that hurts laid first, then a neutral mark of the call and a neutral mark under that other card's code. */
  function three(): { c: CardCtx; danger: Hazard; mine: Hazard; other: Hazard; code: string; otherCode: string } {
    const h = hand();
    const hurts = Object.values(h.c.lord.cards).find((card) => card.cls !== null)!;
    const danger = lay(h.c, hurts, under(h.c), h.strikeAt, STRIKE_TICKS);
    const mine = neutralMark(h.c, h.calling, h.c.body.pos, h.c.body.radius, h.strikeAt, STRIKE_TICKS);
    const other = neutralMark(h.c, hurts, h.c.body.pos, h.c.body.radius, h.strikeAt, STRIKE_TICKS);
    expect([danger.phase, mine.phase, other.phase]).toEqual([TELL, TELL, TELL]);
    return { c: h.c, danger, mine, other, code: h.calling.code, otherCode: hurts.code };
  }

  it('by hand, a card makes its own neutral marks live and no other mark: a danger mark laid before them and a neutral mark of another card stay as they were told', () => {
    const t = three();
    liveNeutral(t.c, t.code);
    expect(t.mine.phase).toBe(LIVE);
    expect(t.other.phase).toBe(TELL);
    expect(t.danger.phase).toBe(TELL);
  });

  it('by hand, a neutral mark that is spent already is not made live again, and one whose hazard has left the state is passed over', () => {
    const t = three();
    t.mine.phase = SPENT;
    liveNeutral(t.c, t.code);
    expect(t.mine.phase).toBe(SPENT);
    t.c.state.hazards.splice(t.c.state.hazards.indexOf(t.mine), 1);
    expect(() => liveNeutral(t.c, t.code)).not.toThrow();
  });

  it('by hand, a card ends its own neutral marks alone: the neutral mark of another card stands in his list and in the state as it was told, and the danger mark stands', () => {
    const t = three();
    endNeutral(t.c, t.code);
    expect(t.mine.phase).toBe(SPENT);
    expect(t.c.own.marks.map((m) => m.id)).toEqual([t.other.id]);
    expect(t.other.phase).toBe(TELL);
    expect(t.danger.phase).toBe(TELL);
  });

  it('by hand, with no card named every neutral mark of his is ended and no danger mark', () => {
    const t = three();
    endNeutral(t.c);
    expect([t.mine.phase, t.other.phase]).toEqual([SPENT, SPENT]);
    expect(t.c.own.marks).toEqual([]);
    expect(t.danger.phase).toBe(TELL);
  });
});

describe('the marks of the card under way and the marks kept past it (frame.ts, laid, hold, heldMarks)', () => {
  /** Two danger marks of one card that hurts, laid by hand. */
  function two(): { c: CardCtx; first: Hazard; second: Hazard; until: number } {
    const h = hand();
    const hurts = Object.values(h.c.lord.cards).find((card) => card.cls !== null)!;
    h.c.own.card = hurts.code;
    const first = lay(h.c, hurts, under(h.c), h.strikeAt, STRIKE_TICKS);
    const second = lay(h.c, hurts, under(h.c), h.strikeAt, STRIKE_TICKS);
    return { c: h.c, first, second, until: h.strikeAt + STRIKE_TICKS + TELL_TICKS };
  }

  it('by hand, the marks that still stand are told in the order they were laid: one that is spent is none of them, and one whose hazard has left the state is passed over', () => {
    const t = two();
    expect(laid(t.c).map((h) => h.id)).toEqual([t.first.id, t.second.id]);
    t.first.phase = SPENT;
    expect(laid(t.c).map((h) => h.id)).toEqual([t.second.id]);
    t.c.state.hazards.splice(t.c.state.hazards.indexOf(t.first), 1);
    expect(laid(t.c).map((h) => h.id)).toEqual([t.second.id]);
  });

  it('by hand, a card keeps none but its own marks past its strike: a mark that is not among them is refused, and the words name the card', () => {
    const t = two();
    t.c.own.hazards = [t.second.id];
    const end = t.first.endAt;
    expect(() => hold(t.c, t.first, t.until)).toThrow(t.c.own.card);
    expect(t.c.own.held).toEqual([]);
    expect(t.first.endAt).toBe(end);
  });

  it('by hand, a mark a card keeps past its strike stands to the tick the card names: its end is written there, it leaves the card\'s own marks and stands among the kept', () => {
    const t = two();
    expect(t.until).toBeGreaterThan(t.first.endAt);
    hold(t.c, t.first, t.until);
    expect(t.first.endAt).toBe(t.until);
    expect(laid(t.c).map((h) => h.id)).toEqual([t.second.id]);
    expect(heldMarks(t.c).map((h) => h.id)).toEqual([t.first.id]);
  });

  it('by hand, the kept marks that still stand: one that is spent is none of them, and one whose hazard has left the state is passed over', () => {
    const t = two();
    hold(t.c, t.first, t.until);
    hold(t.c, t.second, t.until);
    expect(heldMarks(t.c).map((h) => h.id)).toEqual([t.first.id, t.second.id]);
    t.first.phase = SPENT;
    expect(heldMarks(t.c).map((h) => h.id)).toEqual([t.second.id]);
    t.c.state.hazards.splice(t.c.state.hazards.indexOf(t.first), 1);
    expect(heldMarks(t.c).map((h) => h.id)).toEqual([t.second.id]);
  });
});

describe('one damage event a card, the kept marks too (frame.ts, noteLanded; ENEMIES-lords.md l.34, and D6 "the same one-hit cap applies")', () => {
  /**
   * Two marks kept past their card by hand, of one card or of two; then the first of them lands (the rider's
   * step writes it spent, the contract's Hazard.phase) and the fight goes one tick on.
   */
  function kept(oneCard: boolean): { f: LordFixture; c: CardCtx; first: Hazard; second: Hazard; landedAt: number } {
    const h = hand();
    const hurting = Object.values(h.c.lord.cards).filter((card) => card.cls !== null);
    expect(hurting.length, 'cards of this lord that hurt').toBeGreaterThan(1);
    const cards = [hurting[0]!, oneCard ? hurting[0]! : hurting[1]!];
    const untilTick = h.strikeAt + STRIKE_TICKS + TELL_TICKS;
    const marks = cards.map((card) => {
      h.c.own.card = card.code;
      const mark = lay(h.c, card, under(h.c), h.strikeAt, STRIKE_TICKS);
      hold(h.c, mark, untilTick);
      return mark;
    });
    expect(h.c.own.held.map((m) => m.card)).toEqual(cards.map((card) => card.code));
    marks[0]!.phase = SPENT;
    tick(h.f);
    expect(h.f.state.clock.tick, 'the kept marks are not yet drained').toBeLessThan(untilTick);
    return { f: h.f, c: h.c, first: marks[0]!, second: marks[1]!, landedAt: h.f.state.clock.tick };
  }
  /** True while a mark still stands in the state and is not spent. */
  const stands = (c: CardCtx, h: Hazard): boolean => c.state.hazards.some((x) => x.id === h.id && x.phase !== SPENT);

  /** Two marks of the card under way laid by hand; then the first lands and the fight goes one tick on. */
  function underWay(): { f: LordFixture; c: CardCtx; second: Hazard; landedAt: number } {
    const h = hand();
    const hurts = Object.values(h.c.lord.cards).find((card) => card.cls !== null)!;
    h.c.own.card = hurts.code;
    const first = lay(h.c, hurts, under(h.c), h.strikeAt, STRIKE_TICKS);
    const second = lay(h.c, hurts, under(h.c), h.strikeAt, STRIKE_TICKS);
    expect(h.c.own.hazards).toEqual([first.id, second.id]);
    first.phase = SPENT;
    tick(h.f);
    return { f: h.f, c: h.c, second, landedAt: h.f.state.clock.tick };
  }

  it('by hand, a mark of the card under way that lands ends its fellow on the tick after: the fellow hurts no more and is the card\'s no longer', () => {
    const t = underWay();
    expect(t.c.own.landedAt, 'the landing is noted on the tick after it').toBe(t.landedAt);
    expect(stands(t.c, t.second), 'the fellow stands no more').toBe(false);
    expect(t.c.own.hazards, 'the marks of the card under way').not.toContain(t.second.id);
  });

  it('by hand, the landing of a mark of the card under way is noted once: a tick on, with nothing landed since, the tick of the landing stands as it was written', () => {
    const t = underWay();
    tick(t.f);
    expect(t.f.state.clock.tick).toBe(t.landedAt + 1);
    expect(t.c.own.landedAt).toBe(t.landedAt);
  });

  it('by hand, a kept mark that lands ends no kept mark of another card: that one stands, and is kept still', () => {
    const t = kept(false);
    expect(t.c.own.landedAt, 'the landing is noted on the tick after it').toBe(t.landedAt);
    expect(stands(t.c, t.second), 'the other card\'s kept mark stands').toBe(true);
    expect(t.c.own.held.map((m) => m.id), 'and is kept').toEqual([t.second.id]);
    expect(heldMarks(t.c).map((h) => h.id)).toEqual([t.second.id]);
  });

  it('by hand, a kept mark that lands ends its kept fellow of the same card on that tick: the fellow hurts no more and is kept no longer', () => {
    const t = kept(true);
    expect(t.c.own.landedAt, 'the landing is noted on the tick after it').toBe(t.landedAt);
    expect(stands(t.c, t.second), 'the fellow stands no more').toBe(false);
    expect(t.c.own.held, 'nothing is kept').toEqual([]);
  });

  it('by hand, the landing of a kept mark is noted once: a tick on, with nothing landed since, the tick of the landing stands as it was written', () => {
    const t = kept(true);
    tick(t.f);
    expect(t.f.state.clock.tick).toBe(t.landedAt + 1);
    expect(t.c.own.landedAt).toBe(t.landedAt);
  });
});

describe('the card of the slot after the one under way (frame.ts, followedBy)', () => {
  it('by hand, a lord asked for the card that follows in a phase his section writes no loop for is refused, and the words name him: in each phase it writes, the card that follows is one of that loop', () => {
    const h = hand();
    const order = h.c.lord.section.order;
    for (let phase = order.length; phase > 0; phase--) {
      h.c.own.phase = phase;
      h.c.own.slot = order[phase - 1]!.length - 1;
      expect(followedBy(h.c)).toBe(order[phase - 1]![0]);
    }
    h.c.own.phase = order.length + 1;
    expect(() => followedBy(h.c)).toThrow(h.c.lord.section.name);
  });
});

/** A lord's fight entered on a land, the frame's tools in the test's hand: nothing of his bag is touched. */
function bedOf(land: number): { f: LordFixture; c: CardCtx } {
  const f = lordFixture({ land });
  const body = enter(f);
  const fight = f.state.boss!;
  return { f, c: { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, land) } };
}

/** The first land the rosters name whose lord has helpers, or has none. */
function landOfLord(withHelpers: boolean): number {
  const probe = lordFixture({ land: LAND });
  const land = probe.data.tables.rosters.map((l) => l.number).find((n) => (lordOf(probe.ctx, n).helpers !== null) === withHelpers);
  if (land === undefined) throw new Error(`no land's lord ${withHelpers ? 'has helpers' : 'is without helpers'}`);
  return land;
}

/** A place half way from the ring's middle to its edge: a place of the test's own. */
const halfWayOut = (c: CardCtx): { x: number; y: number } => ({ x: c.fight.ring!.x + c.fight.ring!.r / 2, y: c.fight.ring!.y });

describe("a lord's helpers called (frame.ts, callHelpers)", () => {
  /** How near two healths must be to be the same health: digits of the test's own, no number of the game. */
  const SAME_DIGITS = 9;

  it("a helper steps out with the health a regular of this level has at the lord's parked clock: the director's own growth of the clock, the level and the land (BALANCE.md l.238 to l.240)", () => {
    const { f, c } = bedOf(landOfLord(true));
    const level = f.ctx.data.level(f.state.meta.start.level);
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const out = f.state.enemies.filter((e) => !before.has(e.id));
    expect(out).toHaveLength(1);
    const helper = out[0]!;
    expect(c.own.helpers.map((h) => h.id)).toEqual([helper.id]);
    // The wave's clock in seconds, by the level's own length in ticks.
    const waveS = level.lengthS * (f.state.clock.wave / f.ctx.ticks(level.lengthS));
    const like = f.ctx.modules.enemies.spawn(f.state, f.ctx, { body: helper.body, form: helper.form, pos: { ...helper.pos }, hpMult: hpGrowth(f.data, level, waveS), hp: null, slot: -1 });
    expect(like.maxHp).toBeGreaterThan(0);
    expect(helper.maxHp / like.maxHp).toBeCloseTo(1, SAME_DIGITS);
    expect(helper.hp).toBe(helper.maxHp);
  });

  /** The moment of a call as the frame writes it (frame.ts, moment: the lords' moments by name). */
  const CALLED = 'helpersCalled';
  const calls = (f: LordFixture): number => events(f, 'bossBeat').filter((e) => e.moment === CALLED).length;

  it('"Outside that window helpers never attack, deal contact damage or block the rider\'s escape" (l.41): a helper steps out with no contact of its own, and the call is said once', () => {
    const { f, c } = bedOf(landOfLord(true));
    const said = calls(f);
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const out = f.state.enemies.filter((e) => !before.has(e.id));
    expect(out).toHaveLength(1);
    expect(out[0]!.contact).toBe(false);
    expect(calls(f)).toBe(said + 1);
  });

  it('by hand, a body the enemies\' module hands over with its touch on steps out with it off (l.41, "helpers never attack, deal contact damage"): the frame writes it off itself and leans on no birth of the module\'s', () => {
    const { f, c } = bedOf(landOfLord(true));
    const enemies = f.ctx.modules.enemies;
    const born = enemies.spawn.bind(enemies);
    const spy = vi.spyOn(enemies, 'spawn').mockImplementation((...args) => {
      const e = born(...args);
      e.contact = true;
      return e;
    });
    try {
      const before = new Set(f.state.enemies.map((e) => e.id));
      callHelpers(c, [halfWayOut(c)]);
      const out = f.state.enemies.filter((e) => !before.has(e.id));
      expect(spy).toHaveBeenCalledTimes(1);
      expect(out).toHaveLength(1);
      expect(out[0]!.contact).toBe(false);
    } finally {
      spy.mockRestore();
    }
  });

  it('by hand, a helper is held from a tell, and its touch held off, to the end of its own life (l.41, "Remove at lord_helper_lifetime_s ... after emergence"): one called some ticks after another is held as many ticks longer', () => {
    const probe = lordFixture({ land: LAND });
    const land = probe.data.tables.rosters.map((l) => l.number).find((n) => (lordOf(probe.ctx, n).helpers?.cap ?? 0) > 1);
    if (land === undefined) throw new Error('no land\'s lord may have two helpers alive at once');
    const { f, c } = bedOf(land);
    const call = () => {
      const before = new Set(f.state.enemies.map((e) => e.id));
      callHelpers(c, [halfWayOut(c)]);
      const out = f.state.enemies.filter((e) => !before.has(e.id));
      expect(out).toHaveLength(1);
      return out[0]!;
    };
    const firstAt = f.state.clock.tick;
    const first = call();
    // The clock is moved by hand: no step of the loop is ridden between the two calls.
    f.state.clock.tick += TELL_TICKS;
    const second = call();
    const life = f.ctx.ticks(c.kit.helperLifeS);
    expect(first.holdAttackUntil).toBeGreaterThanOrEqual(firstAt + life);
    expect(first.harmlessUntil).toBe(first.holdAttackUntil);
    expect(second.holdAttackUntil! - first.holdAttackUntil!).toBe(TELL_TICKS);
    expect(second.harmlessUntil! - first.harmlessUntil!).toBe(TELL_TICKS);
  });

  it('a call that brings no helper out is not said: with no place to step out at, no body comes and the moment of the call is not given', () => {
    const { f, c } = bedOf(landOfLord(true));
    const said = calls(f);
    const bodies = f.state.enemies.length;
    callHelpers(c, []);
    expect(f.state.enemies).toHaveLength(bodies);
    expect(calls(f)).toBe(said);
  });

  it('by hand, a lord the plan gives no helpers calls none: the call does nothing, no body steps out and none is written in his bag', () => {
    const { f, c } = bedOf(landOfLord(false));
    const bodies = f.state.enemies.length;
    expect(() => callHelpers(c, [halfWayOut(c)])).not.toThrow();
    expect(f.state.enemies).toHaveLength(bodies);
    expect(c.own.helpers).toEqual([]);
  });
});

describe("a helper cut at the shut of the helpers' window (frame.ts, cutHelper)", () => {
  /**
   * A lord with one helper called and his window open, written open by hand, and a mark of a body that is no
   * helper of his standing in the state: a hazard of the test's own, its id past every id of the state.
   */
  function shutBed(): { f: LordFixture; c: CardCtx; helper: ReturnType<typeof regular>; mark: (ownerId: number) => Hazard } {
    const { f, c } = bedOf(landOfLord(true));
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const out = f.state.enemies.filter((e) => !before.has(e.id));
    expect(out).toHaveLength(1);
    c.own.window = true;
    const mark = (ownerId: number): Hazard => {
      const at = halfWayOut(c);
      const now = f.state.clock.tick;
      const h: Hazard = {
        id: f.state.hazards.reduce((top, x) => Math.max(top, x.id), 0) + 1, ownerId, owner: 'enemies', attack: 'A hazard of the test', class: 'Hit', phase: TELL,
        shape: { kind: 'circle', x: at.x, y: at.y, r: c.body.radius },
        liveAt: now + TELL_TICKS, endAt: now + TELL_TICKS + STRIKE_TICKS, once: false, raw: 1, own: {},
      };
      f.state.hazards.push(h);
      return h;
    };
    return { f, c, helper: out[0]!, mark };
  }

  it('by hand, the window shuts on a helper that has no blow of its own ("no reservation crosses the next lord tell", l.41): the mark of a body that is no helper stands as it was told, and the helper is stopped no longer than it was', () => {
    const { f, c, helper, mark } = shutBed();
    const other = mark(regular(f, halfWayOut(c)).id);
    const stopped = helper.stunUntil;
    lordRest(f.state, f.ctx, c.kit.breakS);
    expect(c.own.window).toBe(false);
    expect(other.phase).toBe(TELL);
    expect(helper.stunUntil).toBe(stopped);
  });

  it('by hand, the window shuts on a helper whose own mark stands: that mark is ended and the helper is stopped to the end of its hold, and the mark of a body that is no helper stands as it was told', () => {
    const { f, c, helper, mark } = shutBed();
    const other = mark(regular(f, halfWayOut(c)).id);
    const own = mark(helper.id);
    lordRest(f.state, f.ctx, c.kit.breakS);
    expect(c.own.window).toBe(false);
    expect(own.phase).toBe(SPENT);
    expect(other.phase).toBe(TELL);
    expect(helper.holdAttackUntil).toBeGreaterThan(f.state.clock.tick);
    expect(helper.stunUntil).toBe(helper.holdAttackUntil);
  });

  it('by hand, a Rise again that comes before his next step finds in his list, before the helper that lives, the row of a helper whose body has left the field: the shut of the window does not fail on it, and the living helper whose own mark stands is cut as at any shut', () => {
    const { f, c, helper, mark } = shutBed();
    const own = mark(helper.id);
    // By hand, the row of a helper whose body is on the field no more: an id past every id of the state.
    const left = f.state.enemies.reduce((top, e) => Math.max(top, e.id), 0) + 1;
    c.own.helpers.unshift({ id: left, born: f.state.clock.tick });
    expect(() => lordRest(f.state, f.ctx, c.kit.breakS)).not.toThrow();
    expect(c.own.window).toBe(false);
    expect(own.phase).toBe(SPENT);
    expect(helper.stunUntil).toBe(helper.holdAttackUntil);
  });
});

describe("a lord's living helpers told (frame.ts, helperBodies)", () => {
  it('by hand, his living helpers are told first-born first: one whose body is gone is none of them, and one whose body has left the state is passed over', () => {
    const probe = lordFixture({ land: LAND });
    const land = probe.data.tables.rosters.map((l) => l.number).find((n) => (lordOf(probe.ctx, n).helpers?.cap ?? 0) > 1);
    if (land === undefined) throw new Error('no land\'s lord may have two helpers alive at once');
    const { f, c } = bedOf(land);
    const call = () => {
      const before = new Set(f.state.enemies.map((e) => e.id));
      callHelpers(c, [halfWayOut(c)]);
      const out = f.state.enemies.filter((e) => !before.has(e.id));
      expect(out).toHaveLength(1);
      return out[0]!;
    };
    const first = call();
    const second = call();
    expect(helperBodies(c).map((e) => e.id)).toEqual([first.id, second.id]);
    // An id past every body of the state: a helper of his list whose body has left it.
    c.own.helpers.push({ id: f.state.enemies.reduce((top, e) => Math.max(top, e.id), 0) + 1, born: f.state.clock.tick });
    expect(helperBodies(c).map((e) => e.id)).toEqual([first.id, second.id]);
    first.gone = true;
    expect(helperBodies(c).map((e) => e.id)).toEqual([second.id]);
  });
});

describe('a helper paced by a card (frame.ts, paceHelper)', () => {
  /** How near two lengths must be to be the same length: digits of the test's own, no number of the game. */
  const SAME_DIGITS = 9;

  it('by hand, a helper paced toward a place that lies neither straight across nor straight down from it takes one stride of the lord\'s Walk straight at the place (l.34, "Walk or Slow between marks unless listed"): both ways at once', () => {
    const { f, c } = bedOf(landOfLord(true));
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const helper = f.state.enemies.filter((e) => !before.has(e.id))[0]!;
    const from = { ...helper.pos };
    // A place inside the ring, off both of the helper's lines: as far down from the ring's middle as the helper stands across from it.
    const to = { x: c.fight.ring!.x, y: c.fight.ring!.y + (from.x - c.fight.ring!.x) };
    const whole = { x: to.x - from.x, y: to.y - from.y };
    const away = Math.hypot(whole.x, whole.y);
    expect(Math.abs(whole.x)).toBeGreaterThan(0);
    expect(Math.abs(whole.y)).toBeGreaterThan(0);
    const stride = Math.min(away, (c.kit.walkLs * helper.slowMult) / f.ctx.data.stepHz);
    expect(stride).toBeGreaterThan(0);
    paceHelper(c, helper, to);
    const step = { x: helper.pos.x - from.x, y: helper.pos.y - from.y };
    expect(step.x / whole.x).toBeCloseTo(stride / away, SAME_DIGITS);
    expect(step.y / whole.y).toBeCloseTo(stride / away, SAME_DIGITS);
  });

  it('by hand, a helper that stands at the wall and is paced toward a place beyond it stays inside the ring: its body does not cross the wall (the pick of the pace: "held inside the ring")', () => {
    const { f, c } = bedOf(landOfLord(true));
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const helper = f.state.enemies.filter((e) => !before.has(e.id))[0]!;
    const ring = c.fight.ring!;
    // Set by hand at the wall, its body's rim on it, straight across from the middle.
    helper.pos.x = ring.x + ring.r - helper.radius;
    helper.pos.y = ring.y;
    // A place past the wall by the ring's own half width: a place of the test's own.
    paceHelper(c, helper, { x: ring.x + ring.r + ring.r / 2, y: ring.y });
    expect(Math.hypot(helper.pos.x - ring.x, helper.pos.y - ring.y) + helper.radius).toBeCloseTo(ring.r, SAME_DIGITS);
  });
});

describe('the field clearing of a lord (frame.ts, onScreen, clearField)', () => {
  it('by hand, a body whose rim only touches the screen\'s edge from without, at its side or below it, is not on screen (as the built bosses and the enemies\' module read it): it leaves silent at the clearing, and a body at the screen\'s middle leaves its drops', () => {
    const f = lordFixture({ land: LAND });
    const v = { ...f.state.view };
    const probe = regular(f, { x: v.x, y: v.y });
    const reachX = v.w / 2 + probe.radius;
    const reachY = v.h / 2 + probe.radius;
    const side = regular(f, { x: v.x + reachX, y: v.y });
    const below = regular(f, { x: v.x, y: v.y + reachY });
    // The sums the frame makes come out to the very edge: else this test asks nothing.
    expect(Math.abs(side.pos.x - v.x)).toBe(reachX);
    expect(Math.abs(below.pos.y - v.y)).toBe(reachY);
    warn(f);
    until(f, () => events(f, 'fieldCleared').length > 0, 'the field clearing');
    expect({ x: f.state.view.x, y: f.state.view.y, w: f.state.view.w, h: f.state.view.h }).toEqual({ x: v.x, y: v.y, w: v.w, h: v.h });
    const how = (id: number) => f.calls.removed.find((r) => r.id === id)?.how;
    expect(how(probe.id)).toBe('clearedOnScreen');
    expect(how(side.id)).toBe('silent');
    expect(how(below.id)).toBe('silent');
  });

  it('by hand, the clearing takes each living body of the enemies off once: one that is gone already is not taken off again, and a body that is the boss\'s own is left where it is', () => {
    const f = lordFixture({ land: LAND });
    const at = { x: f.state.view.x, y: f.state.view.y };
    const gone = regular(f, at);
    gone.gone = true;
    const his = regular(f, at);
    his.owner = 'boss';
    const living = regular(f, at);
    warn(f);
    until(f, () => events(f, 'fieldCleared').length > 0, 'the field clearing');
    expect(f.calls.removed.map((r) => r.id)).toEqual([living.id]);
    expect(events(f, 'fieldCleared')).toMatchObject([{ type: 'fieldCleared', left: 1, removed: 1 }]);
  });
});

describe("a lord's props (frame.ts, standProp, sinkProps)", () => {
  /** Kinds of the test's own: the frame reads no kind. */
  const GOES = 'a prop of the test that goes';
  const STAYS = 'a prop of the test that stays';

  it('the frame tells how many props it sank: the ones the asker named and no other, and the rest stand', () => {
    const { f, c } = bedOf(LAND);
    const card = c.lord.section.fallback;
    const stood = c.own.props.length;
    const until = f.state.clock.tick + TELL_TICKS;
    for (const kind of [GOES, STAYS, GOES]) standProp(c, { card, kind, shape: under(c), from: f.state.clock.tick, until, solid: false });
    expect(c.own.props).toHaveLength(stood + 3);
    expect(sinkProps(c, (prop) => prop.kind === GOES)).toBe(2);
    expect(c.own.props).toHaveLength(stood + 1);
    expect(c.own.props.at(-1)!.kind).toBe(STAYS);
    expect(sinkProps(c, (prop) => prop.kind === GOES)).toBe(0);
  });

  it('by hand, a solid box of no length stands as a point: the solid laid with the field has a spine of no length, a number each way', () => {
    const { f, c } = bedOf(LAND);
    const at = halfWayOut(c);
    const point = shapeBox(at.x, at.y, at.x, at.y, c.body.radius);
    const before = (f.state.field.barriers ?? []).length;
    standProp(c, { card: c.lord.section.fallback, kind: STAYS, shape: point, from: f.state.clock.tick, until: f.state.clock.tick + TELL_TICKS, solid: true });
    const barriers = f.state.field.barriers ?? [];
    expect(barriers).toHaveLength(before + 1);
    const solid = barriers.at(-1)!.shape;
    if (solid.kind !== 'capsule') throw new Error(`the barrier is a ${solid.kind}`);
    expect([solid.x, solid.y]).toEqual([at.x, at.y]);
    expect([solid.hx, solid.hy, solid.r]).toEqual([0, 0, 0]);
  });
});

describe("the tick a lord's opening ends (frame.ts, setOpen)", () => {
  it('"True while the boss is open ... and the tick the opening ends" (types.ts, BossFight.openUntil): a window that shuts by its own clock shuts on the tick written when it opened, and a shut window ended on the tick it shut', () => {
    const f = lordFixture({ land: LAND });
    enter(f);
    const fight = f.state.boss!;
    until(f, () => fight.open, 'a window opens');
    const opened = f.state.clock.tick;
    const ends = fight.openUntil;
    expect(ends, 'the end of a window just opened lies ahead').toBeGreaterThan(opened);
    until(f, () => !fight.open, 'the window shuts by its clock');
    expect(f.state.clock.tick, 'the tick the window shut').toBe(ends);
    expect(fight.openUntil, 'a shut window ended on the tick it shut').toBe(f.state.clock.tick);
  });

  it('a window a blow to the gate shuts ended on the tick of the blow, not on the tick written when it opened', () => {
    const f = lordFixture({ land: LAND });
    enter(f);
    const fight = f.state.boss!;
    until(f, () => fight.open, 'a window opens');
    const ends = fight.openUntil;
    expect(ends, 'the end of a window just opened lies ahead').toBeGreaterThan(f.state.clock.tick);
    toGate(f);
    expect(fight.open, 'a blow to the gate shuts the window').toBe(false);
    expect(fight.openUntil, 'the window ended on the tick of the blow').toBe(f.state.clock.tick);
    expect(fight.openUntil, 'which is sooner than its own clock would have ended it').toBeLessThan(ends);
  });
});

describe("a helper's leaving written (frame.ts, departs)", () => {
  it('two helpers called at once leave on one tick at the end of their life ("Remove at lord_helper_lifetime_s ... after emergence", l.41), and each leaving is written once, with no credit ("disappearance on a reset is not a kill", l.41)', () => {
    const probe = lordFixture({ land: LAND });
    const land = probe.data.tables.rosters.map((l) => l.number).find((n) => (lordOf(probe.ctx, n).helpers?.cap ?? 0) > 1);
    if (land === undefined) throw new Error('no land\'s lord may have two helpers alive at once');
    const { f, c } = bedOf(land);
    const here = halfWayOut(c);
    // The same place mirrored through the ring's middle: a second place of the test's own.
    const there = { x: c.fight.ring!.x - (here.x - c.fight.ring!.x), y: c.fight.ring!.y };
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [here, there]);
    const out = f.state.enemies.filter((e) => !before.has(e.id));
    expect(out, 'the helpers that stepped out').toHaveLength(2);
    const ids = out.map((e) => e.id);
    const written = (id: number) => f.state.departed.filter((d) => d.enemyId === id);
    expect(ids.map((id) => written(id).length), 'no leaving written while they live').toEqual([0, 0]);
    until(f, () => ids.some((id) => written(id).length > 0), 'a helper leaves');
    expect(ids.map((id) => written(id).map((d) => d.tick)), 'each leaving, written once, on this tick').toEqual(ids.map(() => [f.state.clock.tick]));
    expect(ids.map((id) => written(id).map((d) => [d.credit, d.helper])), 'a leaving with no credit, of a helper').toEqual(ids.map(() => [[false, true]]));
  });

  it('by hand, a leaving that is written already on the tick is not written a second time: a helper whose leaving another hand wrote on the tick its life ends is taken off with one leaving written, not two', () => {
    const { f, c } = bedOf(landOfLord(true));
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const out = f.state.enemies.filter((e) => !before.has(e.id));
    expect(out).toHaveLength(1);
    const helper = out[0]!;
    const leaves = c.own.helpers[0]!.born + f.ctx.ticks(c.kit.helperLifeS);
    until(f, () => f.state.clock.tick + 1 >= leaves, 'the tick before his life ends');
    expect([f.state.clock.tick + 1, helper.gone], 'he lives on the tick before').toEqual([leaves, false]);
    const written = () => f.state.departed.filter((d) => d.enemyId === helper.id);
    expect(written()).toHaveLength(0);
    // One tick as the fixture runs it (helpers.ts, tick), with the leaving written by hand before the lord moves.
    f.state.clock.tick += 1;
    noteDeparture(f.state, helper, false, null);
    f.modules.boss.move(f.state, f.ctx);
    f.modules.enemies.cleanUp(f.state, f.ctx);
    expect(helper.gone, 'the helper is taken off on the tick its life ends').toBe(true);
    expect(written().map((d) => d.tick), 'his leaving, written once').toEqual([leaves]);
  });
});

describe("a lord's body as it steps in at the warning (frame.ts, lordWarning)", () => {
  /** The lands, by their numbers in the data. */
  const LANDS = lordFixture({ land: LAND }).data.tables.levels.map((l) => l.number);

  it.each(LANDS)('the lord of land %i is no gold carrier ("gold_carrier_share" is of "eligible regular spawns", BALANCE-build.md l.127; a lord\'s gold is the pile, BALANCE.md l.399): his body carries no coin of its own, from the warning to the lock of the ring', (land) => {
    const f = lordFixture({ land });
    warn(f);
    const fight = f.state.boss!;
    const body = f.state.enemies.find((e) => e.id === fight.enemyId);
    if (!body) throw new Error('no body of the lord stands at the warning');
    expect(body.carriesGold, 'at the warning').toBe(false);
    until(f, () => fight.ring?.locked === true, 'the ring locks');
    expect(body.carriesGold, 'at the lock').toBe(false);
  });

  it.each(LANDS)('the lord of land %i is said to step onto the field as every body is (events.ts, enemySpawned): once, on the tick of the warning, with his own id, body and form and the place he stands at', (land) => {
    const f = lordFixture({ land });
    expect(events(f, 'enemySpawned'), 'before the warning').toEqual([]);
    warn(f);
    const fight = f.state.boss!;
    const body = f.state.enemies.find((e) => e.id === fight.enemyId);
    if (!body) throw new Error('no body of the lord stands at the warning');
    const said = events(f, 'enemySpawned').filter((e) => e.id === body.id);
    expect(said, 'said once').toHaveLength(1);
    // An event of the fixture carries the tick it was sent on: the tick of the warning here.
    expect(said[0]).toMatchObject({ id: body.id, body: body.body, form: body.form, pos: { x: body.pos.x, y: body.pos.y }, tick: f.state.clock.tick });
    until(f, () => fight.ring?.locked === true, 'the ring locks');
    expect(events(f, 'enemySpawned').filter((e) => e.id === body.id), 'said once, not again by the lock').toHaveLength(1);
  });

  it.each(LANDS)('the lord of land %i plays no card through his entrance ("The card under way (its code), \'\' when none; whether it stands in for the slot\'s own card", frame.ts, LordOwn): from the warning to the lock of the ring no card is written in his bag and none stands in for another', (land) => {
    const f = lordFixture({ land });
    warn(f);
    const fight = f.state.boss!;
    const bag = lordOwn(fight);
    let ticked = 0;
    until(f, () => {
      if (fight.ring?.locked === true) return true;
      expect([bag.card, bag.fallback], `tick ${f.state.clock.tick} of the entrance`).toEqual(['', false]);
      ticked += 1;
      return false;
    }, 'the ring locks');
    expect(ticked, 'ticks of the entrance that were read').toBeGreaterThan(0);
  });

  it.each(LANDS)('the lord of land %i has no helper through his entrance ("True while the helpers may attack (the post-call rest), and the helper that holds the reservation, -1 when none", frame.ts, LordOwn; ENEMIES-lords.md l.41, "Outside that window helpers never attack"): from the warning to the lock of the ring the window is shut, no helper stands and none is reserved', (land) => {
    const f = lordFixture({ land });
    warn(f);
    const fight = f.state.boss!;
    const bag = lordOwn(fight);
    let ticked = 0;
    until(f, () => {
      if (fight.ring?.locked === true) return true;
      expect([bag.window, bag.reserved, bag.helpers], `tick ${f.state.clock.tick} of the entrance`).toEqual([false, -1, []]);
      ticked += 1;
      return false;
    }, 'the ring locks');
    expect(ticked, 'ticks of the entrance that were read').toBeGreaterThan(0);
  });
});

describe('the way-out check rides once to each side of a solid in his way (frame.ts, rideOf and the note over ridesTo: "The check rides once to each side")', () => {
  /** A kind of the test's own: the frame reads no kind. */
  const SHUTS = 'a prop of the test that shuts a side';
  /** The two sides of the knight's line, as the ride's turn names them. */
  const SIDES = [1, -1];

  /**
   * The ground: the lord stands still on the ring's middle. The ride begins on one side of him and the place
   * to reach lies as far on the other, each midway between his edge and the ring's wall, so the straight line
   * runs through his middle and he stops the knight dead. A solid prop from the lord's middle out through the
   * ring's wall, square to that line and as thick as the knight is wide, shuts the side it lies on. The time is
   * twice what the straight line asks at his plain riding speed.
   */
  function ground(shut: number[]): { c: CardCtx; from: Vec; to: Vec; seconds: number } {
    const { f, c } = hand();
    const ring = c.fight.ring!;
    c.body.pos = { x: ring.x, y: ring.y };
    c.body.prev = { x: ring.x, y: ring.y };
    const out = (ring.r + c.body.radius) / 2;
    const from = { x: ring.x - out, y: ring.y };
    const to = { x: ring.x + out, y: ring.y };
    f.state.rider.pos = { ...from };
    f.state.rider.prev = { ...from };
    const thick = f.ctx.data.number('rider_body_radius_L');
    for (const side of shut) {
      standProp(c, { card: c.lord.section.fallback, kind: SHUTS, shape: shapeBox(ring.x, ring.y, ring.x, ring.y + side * 2 * ring.r, thick), from: f.state.clock.tick, until: f.state.clock.tick + TELL_TICKS, solid: true });
    }
    return { c, from, to, seconds: (2 * (2 * out)) / c.kit.rideLs };
  }

  it('the ground made: with no side shut he rides round the lord to the place behind him; with both sides shut he has no ride, so his straight line does not pass the lord', () => {
    const open = ground([]);
    expect(ridesOn(open.c, open.from, open.to, [], open.seconds)).toBe(true);
    const shut = ground(SIDES);
    expect(ridesOn(shut.c, shut.from, shut.to, [], shut.seconds)).toBe(false);
  });

  it.each(SIDES)('the side %i shut and the other open: he rides round the open side and the place is reached', (side) => {
    const g = ground([side]);
    expect(ridesOn(g.c, g.from, g.to, [], g.seconds)).toBe(true);
  });
});

describe("the time to come clear of the lord's body is taken from the ride round a solid too (frame.ts, wayOutOf; kit/addenda/008-a-boss-over-the-knight.md, rule 3: \"It takes the time that needs from the reach\")", () => {
  /** Shares of the straight line's time, of the test's own: a little more than the line asks, and time enough to ride round the lord. */
  const A_LITTLE_MORE = 1.02;
  const TIME_ENOUGH = 2;

  it('a place straight behind the lord, the knight over his body with a long way out: the tell that would let him ride round the lord from where he comes clear is not enough; that tell and the time of the way out is', () => {
    const { f, c } = bedOf(LAND);
    const ring = c.fight.ring!;
    const mid = { x: ring.x, y: ring.y };
    c.body.pos = { ...mid };
    c.body.prev = { ...mid };
    const riderR = f.ctx.data.number('rider_body_radius_L');
    const stride = c.kit.rideLs / f.ctx.data.stepHz;
    // Where his circle is first clear of the body, to the lord's right; the one clear ground lies to the lord's left.
    const clearAt = { x: mid.x + c.body.radius + riderR, y: mid.y };
    const hole = { x: mid.x - c.body.radius - c.kit.safeGapL, y: mid.y };
    const mark: AnyShape = { kind: 'ring', x: hole.x, y: hole.y, rInner: c.kit.safeGapL, rOuter: 4 * ring.r };
    // The straight line from the clear place to the nearest middle that counts, at his plain speed, and the read time.
    const line = (clearAt.x - (hole.x + c.kit.safeGapL / 2) - c.kit.wayOutClearL / 2) / c.kit.rideLs + c.kit.reachMarginS;
    const stands = (at: Vec): void => {
      f.state.rider.pos = { ...at };
      f.state.rider.prev = { ...at };
    };
    // The ground made, the knight standing at the clear place (not over the body: no way is asked): the lord is in the line's way.
    stands(clearAt);
    expect(wayOut(c, [mark], line * A_LITTLE_MORE)).toBe(false);
    expect(wayOut(c, [mark], line * TIME_ENOUGH)).toBe(true);
    // Over the body, half a body to the lord's right, and a way out of the test's own making that ends at the
    // clear place and is as long as the ride of twice the line (a ride round a body by a wall), in whole ticks.
    stands({ x: mid.x + c.body.radius / 2, y: mid.y });
    const far = TIME_ENOUGH * line * c.kit.rideLs;
    const way: ShoveWay = { x: 1, y: 0, at: clearAt, far };
    const out = Math.ceil(far / stride) / f.ctx.data.stepHz;
    // The way is handed to the check by the rider's module of the bed, and taken off it again: the module is not this test's alone.
    const riders = f.ctx.modules.rider;
    const before = riders.shoveWay;
    riders.shoveWay = () => way;
    try {
      expect(wayOut(c, [mark], line * A_LITTLE_MORE + out)).toBe(false);
      expect(wayOut(c, [mark], line * TIME_ENOUGH + out)).toBe(true);
      expect(c.own.way!.clear).toEqual({ at: clearAt, ticks: Math.ceil(far / stride) });
    } finally {
      if (before === undefined) delete riders.shoveWay;
      else riders.shoveWay = before;
    }
  });
});

describe("a way out of the lord's body that takes every whole tick of the tell leaves no ride (frame.ts, wayOutOf; kit/addenda/008-a-boss-over-the-knight.md, rule 4: \"where the time to come clear leaves no reach, the check fails\")", () => {
  /**
   * A quarter of a thousandth of a second. Ticks are worked in whole thousandths of a second (LR86,
   * src/sim/contract/ticks.ts), so a tell longer by this has the same whole ticks and a little more floor to
   * ride. A measure of the machine's clock: no number of the game.
   */
  const HAIR_S = 1 / 4000;
  /** The ride the tell leaves after the read time: one second, which is a whole count of ticks at every rate, and the hair. */
  const RIDE_S = 1 + HAIR_S;

  it('the knight over the body, no mark anywhere: with a way out one tick shorter than the tell\'s whole ticks he has his way; with a way that takes them all he has none, though the hair of floor is left', () => {
    const { f, c } = bedOf(LAND);
    const ring = c.fight.ring!;
    const mid = { x: ring.x, y: ring.y };
    c.body.pos = { ...mid };
    c.body.prev = { ...mid };
    const riderR = f.ctx.data.number('rider_body_radius_L');
    const stride = c.kit.rideLs / f.ctx.data.stepHz;
    const over = { x: mid.x + c.body.radius / 2, y: mid.y };
    f.state.rider.pos = { ...over };
    f.state.rider.prev = { ...over };
    const clearAt = { x: mid.x + c.body.radius + riderR, y: mid.y };
    const tellS = c.kit.reachMarginS + RIDE_S;
    // The ground made: the ride's whole ticks do not see the hair, and its floor is a little more than so many strides.
    const whole = f.ctx.ticks(RIDE_S);
    expect(whole).toBe(f.ctx.ticks(RIDE_S - HAIR_S));
    expect(RIDE_S * c.kit.rideLs).toBeGreaterThan(whole * stride);
    // A way of so many ticks: half a stride short of them, so that the whole ticks it is counted in are these.
    const wayOf = (ticks: number): ShoveWay => ({ x: 1, y: 0, at: clearAt, far: (ticks - 1 / 2) * stride });
    const riders = f.ctx.modules.rider;
    const before = riders.shoveWay;
    try {
      riders.shoveWay = () => wayOf(whole - 1);
      expect(wayOut(c, [], tellS)).toBe(true);
      expect(c.own.way!.clear).toEqual({ at: clearAt, ticks: whole - 1 });
      riders.shoveWay = () => wayOf(whole);
      expect(wayOut(c, [], tellS)).toBe(false);
      expect(c.own.way).toBeNull();
    } finally {
      if (before === undefined) delete riders.shoveWay;
      else riders.shoveWay = before;
    }
  });
});

describe('the ride round a solid is given the whole ticks of its time and not a tick more (frame.ts, the note over ridesTo: "a knight steered straight at a place gets his pivot within `near` of it in so many ticks, a solid in his way sliding him along its edge as it does on the field (the contract\'s moveRound, by his body\'s radius)")', () => {
  /**
   * A share of the test's own: how far off the lord's middle the knight's line passes, of the reach of the two
   * bodies together. Off the middle, so that the body slides him along and does not stop him dead.
   */
  const OFF_SHARE = 1 / 4;
  /** Half a tick, of the test's own: a time so much short of a whole count of ticks has that count for its whole ticks (LR86, src/sim/contract/ticks.ts). */
  const HALF_TICK = 1 / 2;
  /** The most the test's own ride is let run, in straight lines' worth of ticks: a limit of the test, no number of the game. */
  const LINES_MOST = 4;

  it('the lord in the knight\'s line, off its middle: the game\'s own movement, tick by tick, brings him into the clear disk about the place in so many ticks; the check gives the ride in a time of so many whole ticks, and refuses it in a time of one tick less, though the bare length of the line fits in that', () => {
    const { f, c } = hand();
    const ring = c.fight.ring!;
    c.body.pos = { x: ring.x, y: ring.y };
    c.body.prev = { x: ring.x, y: ring.y };
    const riderR = f.ctx.data.number('rider_body_radius_L');
    const stride = c.kit.rideLs / f.ctx.data.stepHz;
    const out = (ring.r + c.body.radius) / 2;
    const off = (c.body.radius + riderR) * OFF_SHARE;
    const from = { x: ring.x - out, y: ring.y + off };
    const to = { x: ring.x + out, y: ring.y + off };
    f.state.rider.pos = { ...from };
    f.state.rider.prev = { ...from };
    const line = Math.hypot(to.x - from.x, to.y - from.y);
    // The game's own movement: steered straight at the place, a stride a tick, the solids sliding him along
    // (moveRound, by his body's radius), until his pivot is in the disk of way_out_clear_L about the place.
    const solids = blocks(c);
    const most = Math.ceil((LINES_MOST * line) / stride);
    let at: Vec = { ...from };
    let ticks = 0;
    let farthest = 0;
    for (; ticks < most; ticks++) {
      const left = Math.hypot(to.x - at.x, to.y - at.y);
      if (left <= c.kit.wayOutClearL / 2) break;
      at = moveRound(solids, at.x, at.y, riderR, ((to.x - at.x) / left) * stride, ((to.y - at.y) / left) * stride);
      farthest = Math.max(farthest, Math.hypot(at.x - ring.x, at.y - ring.y));
    }
    const secondsOf = (whole: number): number => (whole - HALF_TICK) / f.ctx.data.stepHz;
    // The ground made: he came there; the ring's wall had no part in it; a time half a tick short of a count
    // has that count; and the line's bare length fits in the time of one tick less, so that only the ride
    // round the lord can refuse it.
    expect(ticks).toBeLessThan(most);
    expect(farthest).toBeLessThan(ring.r - riderR);
    expect(f.ctx.ticks(secondsOf(ticks))).toBe(ticks);
    expect(f.ctx.ticks(secondsOf(ticks - 1))).toBe(ticks - 1);
    expect(line).toBeLessThan(secondsOf(ticks - 1) * c.kit.rideLs);
    expect(ridesOn(c, from, to, [], secondsOf(ticks))).toBe(true);
    expect(ridesOn(c, from, to, [], secondsOf(ticks - 1))).toBe(false);
  });
});

describe("the lord's aim at the lock of a tell (frame.ts, startTell: \"the aim locks on the rider\", and `else own.aim = own.face`)", () => {
  /** A heading of the test's own, in radians, along no axis: where the knight first stands, seen from the ring's middle. */
  const HEADING = 1;
  /** Another heading of the test's own, in radians: a way he faces that another hand wrote. */
  const TURNED = 2;

  /**
   * A tell is started with the knight half way out from the ring's middle, so that the lord faces him. From
   * there the knight is set on the lord's very middle before each tick, and the way the lord faces is written
   * by hand where the clause asks it, until a tell starts with him still there. Gives the way he faced then.
   */
  function lockedOnHim(written: number | null): { c: CardCtx; faced: number } {
    const { f, c } = hand();
    const ring = c.fight.ring!;
    const rider = f.state.rider;
    const stands = (at: Vec): void => {
      rider.pos = { x: at.x, y: at.y };
      rider.prev = { x: at.x, y: at.y };
    };
    const toldNow = (): boolean => c.own.step === 'tell' && c.own.from === f.state.clock.tick;
    stands({ x: ring.x + (ring.r / 2) * cos(HEADING), y: ring.y + (ring.r / 2) * sin(HEADING) });
    const since = f.state.clock.tick;
    until(f, () => toldNow() && c.own.from > since, 'a tell that starts with the knight half way out');
    // The ground made: he faces the knight, and that is not the heading the machine gives for no way at all.
    expect(c.own.face).toBe(atan2(rider.pos.y - c.body.pos.y, rider.pos.x - c.body.pos.x));
    expect(c.own.face).not.toBe(atan2(0, 0));
    const onHim = (): boolean => rider.pos.x === c.body.pos.x && rider.pos.y === c.body.pos.y;
    const before = f.state.clock.tick;
    let faced = c.own.face;
    until(f, () => {
      if (toldNow() && c.own.from > before && onHim()) return true;
      stands(c.body.pos);
      if (written !== null) c.own.face = written;
      faced = c.own.face;
      return false;
    }, "a tell that starts with the knight on the lord's very middle");
    return { c, faced };
  }

  it('by hand, a knight who stands on the lord\'s very middle when a tell starts gives no way to aim along: the lord keeps the way he faced, and does not take the heading the machine gives for no way at all', () => {
    const { c, faced } = lockedOnHim(null);
    expect(c.own.aim).toBe(faced);
    expect(c.own.face).toBe(faced);
  });

  it('by hand, the way he faces written by another hand since his last lock, and the knight on his very middle: the aim he takes is the way he faces, not the aim of the card before', () => {
    const { c, faced } = lockedOnHim(TURNED);
    expect(faced).toBe(TURNED);
    expect(c.own.aim).toBe(TURNED);
    expect(c.own.face).toBe(TURNED);
  });
});

describe('a card dropped at its lock for want of a way out leaves no mark of its own behind (frame.ts, startTell; ENEMIES-lords.md l.30: "If no path fits, use that phase\'s named plain fallback")', () => {
  /** How many times the ring's reach a danger mark of the test is wide: over the whole floor, so that no way out is left. */
  const WHOLE_FLOOR = 2;
  /** A word of the test's own that the dropped card writes in its memory as it tells. */
  const REMEMBERED = 'a thing the dropped card remembered';

  /**
   * A card of his first phase that hurts, is not the plain fallback and names no refuge, no place and no second
   * way out, is given by hand a tell that lays, besides its own marks, an entry circle under his body and a
   * danger mark over the whole floor, and writes a word in its memory. `kept`: a mark of the card before
   * stands kept past its card at that lock. The fight is ridden until that tell is asked. Gives what stood at
   * the end of that tick; the card's own tell is given back before anything is read.
   */
  function dropped(kept = false): { c: CardCtx; code: string; circle: Hazard; danger: Hazard; askedAt: number; keptUntil: number } {
    const { f, c } = hand();
    const ring = c.fight.ring!;
    const plain = c.lord.section.fallback;
    const card = c.lord.section.order[0]!.map((code) => c.lord.cards[code]!).find((x) => x.cls !== null && x.code !== plain && !x.fits && !x.refuge && !x.places && !x.orElse);
    if (!card) throw new Error('no card of his first phase hurts, is not the plain fallback and names no way out of its own');
    const own = card.tell;
    let circle: Hazard | null = null;
    let danger: Hazard | null = null;
    let askedAt = -1;
    let keptUntil = -1;
    card.tell = function (cc: CardCtx, strikeAt: number): number {
      const of = own.call(card, cc, strikeAt);
      if (circle === null) {
        cc.own.mem[REMEMBERED] = true;
        askedAt = cc.state.clock.tick;
        if (kept) {
          // A mark of the card before, kept past its card by the frame's own hold, to the end of this strike.
          const before = Object.values(cc.lord.cards).find((x) => x.cls !== null && x.code !== card.code)!;
          const mark = lay(cc, before, under(cc), strikeAt, of);
          cc.own.card = before.code;
          keptUntil = strikeAt + of;
          hold(cc, mark, keptUntil);
          cc.own.card = card.code;
        }
        circle = neutralMark(cc, card, cc.body.pos, cc.body.radius, strikeAt, of);
        danger = lay(cc, card, { kind: 'circle', x: ring.x, y: ring.y, r: ring.r * WHOLE_FLOOR }, strikeAt, of);
      }
      return of;
    };
    try {
      until(f, () => circle !== null, 'the tell of a card of his first phase that hurts');
    } finally {
      card.tell = own;
    }
    return { c, code: card.code, circle: circle!, danger: danger!, askedAt, keptUntil };
  }

  it('by hand, a card whose marks leave the knight no way out is dropped for the plain fallback in the same tick', () => {
    const { c, code } = dropped();
    expect(c.own.card).not.toBe(code);
    expect(c.own.card).toBe(c.lord.section.fallback);
    expect(c.own.fallback).toBe(true);
  });

  it('by hand, the entry circle the dropped card told stands in his list no more and is spent in the state', () => {
    const { c, code, circle } = dropped();
    expect(c.own.marks.filter((m) => m.card === code)).toEqual([]);
    expect(c.own.marks.some((m) => m.id === circle.id)).toBe(false);
    expect(circle.phase).toBe(SPENT);
  });

  it('by hand, the danger mark the dropped card told is spent in the state and is no mark of the card under way', () => {
    const { c, danger } = dropped();
    expect(danger.phase).toBe(SPENT);
    expect(laid(c).some((h) => h.id === danger.id)).toBe(false);
    expect(c.own.hazards).not.toContain(danger.id);
  });

  it('by hand, with a mark of the card before still kept, the lord waits for it under the plain fallback\'s name ("wait for the old area to expire, then try the plain fallback once", l.33), and nothing of the dropped card stays in his memory through the wait: no word it wrote and no number of its cast', () => {
    const { c, code } = dropped(true);
    // The ground made: a mark is kept, he waits, and the card under way is the plain fallback.
    expect(heldMarks(c).length).toBeGreaterThan(0);
    expect(c.own.step).toBe('wait');
    expect(c.own.card).not.toBe(code);
    expect(c.own.card).toBe(c.lord.section.fallback);
    expect(c.own.mem).toEqual({});
    expect('cast' in c.own).toBe(false);
  });

  it('by hand, that wait is counted from the tick the card was dropped at to the tick the kept mark ends at', () => {
    const { c, askedAt, keptUntil } = dropped(true);
    expect(c.own.step).toBe('wait');
    // The ground made: the kept mark ends after the tick of the drop, and that tick is the one the state stands at.
    expect(askedAt).toBe(c.state.clock.tick);
    expect(keptUntil).toBeGreaterThan(askedAt);
    expect(c.own.from).toBe(askedAt);
    expect(c.own.until).toBe(keptUntil);
  });
});

describe('a slot whose card is not ready walks up under its own card (frame.ts, beginSlot; ENEMIES-lords.md l.40: "Approach at Walk up to 1.2 s if needed; when that fails use the named plain fallback and consume that slot")', () => {
  /**
   * Every card of his but the plain fallback is made by hand to answer that it is not ready, so that each slot
   * walks up and the plain fallback takes it. The fight is ridden until the plain fallback has taken a slot, and
   * on to the first tick of the walk up of a slot after it. Gives whether the card under way was a fallback's
   * on the tick before, and whether its cast had a number then; each card's own answer is given back before
   * anything is read.
   */
  function walksUpAfterAFallback(): { c: CardCtx; plain: string; before: boolean; castBefore: boolean } {
    const { f, c } = hand();
    const plain = c.lord.section.fallback;
    const others = Object.values(c.lord.cards).filter((card) => card.code !== plain);
    const answers = others.map((card) => card.ready);
    for (const card of others) card.ready = () => false;
    let before = false;
    let castBefore = false;
    try {
      until(f, () => c.own.fallback && c.own.card === plain && c.own.step !== 'approach', 'the plain fallback taking a slot whose card was not ready');
      until(f, () => {
        if (c.own.step === 'approach') return true;
        before = c.own.fallback;
        castBefore = 'cast' in c.own;
        return false;
      }, 'the walk up of a slot after the one the plain fallback took');
    } finally {
      others.forEach((card, i) => (card.ready = answers[i]!));
    }
    return { c, plain, before, castBefore };
  }

  it('by hand, after a slot the plain fallback took, the next slot\'s walk up is under that slot\'s own card and is no fallback\'s: the fallback is named only when the walk fails', () => {
    const { c, plain, before } = walksUpAfterAFallback();
    // The ground made: on the tick before, the card under way was the plain fallback taking a slot.
    expect(before).toBe(true);
    expect(c.own.step).toBe('approach');
    expect(c.own.from).toBe(c.state.clock.tick);
    expect(c.own.card).not.toBe(plain);
    expect(c.own.fallback).toBe(false);
  });

  it('by hand, nothing of the card before goes with him into that walk up ("The card\'s own memory, emptied when a card ends", frame.ts, LordOwn.mem): no word it remembered and no number of its cast', () => {
    const { c, before, castBefore } = walksUpAfterAFallback();
    // The ground made: on the tick before, the plain fallback's cast still had its number.
    expect([before, castBefore]).toEqual([true, true]);
    expect(c.own.step).toBe('approach');
    expect(c.own.mem).toEqual({});
    expect('cast' in c.own).toBe(false);
  });
});

describe('the named signature gives its window wherever it stands in the loop, in the first slot too (frame.ts, nextStep; ENEMIES-lords.md l.40: "Use open only on the loop\'s final slot, the named signature, or a card\'s explicit rider condition")', () => {
  /** The first land the rosters name whose lord's first card of his first phase names a window, in a loop of more slots than one. */
  function landOpeningFirst(): number {
    const probe = lordFixture({ land: LAND });
    const land = probe.data.tables.rosters.map((l) => l.number).find((n) => {
      const lord = lordOf(probe.ctx, n);
      const first = lord.section.order[0]!;
      return first.length > 1 && first[0] !== lord.section.fallback && lord.cards[first[0]!]!.openS !== null;
    });
    if (land === undefined) throw new Error("no lord's first card of his first phase names a window");
    return land;
  }

  /**
   * The fight is ridden to the first tick of the recovery of the card of his first slot, played as itself.
   * `named`: that card is named his signature by hand for the ride, and his own signature is given back
   * before anything is read.
   */
  function firstSlotRecovers(named: boolean): { c: CardCtx; windowS: number; plainS: number } {
    const { f, c } = bedOf(landOpeningFirst());
    const first = c.lord.cards[c.lord.section.order[0]![0]!]!;
    const section = c.lord.section as { signature: string };
    const his = section.signature;
    // The ground made: the plan names another card his signature.
    expect(his).not.toBe(first.code);
    if (named) section.signature = first.code;
    try {
      until(f, () => c.own.step === 'recovery' && c.own.from === f.state.clock.tick && c.own.slot === 0 && c.own.card === first.code && !c.own.fallback, 'the recovery of the card of his first slot, played as itself');
    } finally {
      section.signature = his;
    }
    return { c, windowS: first.openS!, plainS: first.recoveryS };
  }

  it('by hand, a card of the first slot that is not his signature gives no window: its recovery is its plain recovery', () => {
    const { c, windowS, plainS } = firstSlotRecovers(false);
    // The ground made: the two lengths are told apart.
    expect(c.ctx.ticks(windowS)).not.toBe(c.ctx.ticks(plainS));
    expect(c.fight.open).toBe(false);
    expect(c.own.until - c.own.from).toBe(c.ctx.ticks(plainS));
  });

  it('by hand, the same card named his signature gives its window from the first slot: he stands open through a recovery of the window\'s length', () => {
    const { c, windowS } = firstSlotRecovers(true);
    expect(c.fight.open).toBe(true);
    expect(c.own.until - c.own.from).toBe(c.ctx.ticks(windowS));
    expect(c.fight.openUntil).toBe(c.own.until);
  });
});

describe('a call that brought nobody is followed by the land\'s own rest (frame.ts, nextStep; ENEMIES-lords.md l.41: "If a group is alive after a call card\'s recovery, replace that slot\'s neutral rest with the listed total post-call rest")', () => {
  /**
   * A lord with helpers, in the phase whose loop holds his call. The call's tell is made by hand to take its
   * own entry circles away again, so that its strike brings nobody ("Failed summons still show their pose and
   * recover", l.41). The fight is ridden to the first tick of the rest after that call; the call's own tell is
   * given back before anything is read.
   */
  function callBringsNobody(): { c: CardCtx } {
    const land = landOfLord(true);
    const f = lordFixture({ land });
    const body = enter(f);
    const lord = lordOf(f.ctx, land);
    const call = Object.values(lord.cards).find((card) => card.call && lord.section.order.some((loop) => loop.includes(card.code)));
    if (!call) throw new Error('no card of his loops is a call');
    toPhase(f, lord.section.order.findIndex((loop) => loop.includes(call.code)) + ROMAN.indexOf('I'));
    const fight = f.state.boss!;
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord };
    const own = call.tell;
    call.tell = function (cc: CardCtx, strikeAt: number): number {
      const of = own.call(call, cc, strikeAt);
      endNeutral(cc, call.code);
      return of;
    };
    try {
      until(f, () => c.own.step === 'rest' && c.own.from === f.state.clock.tick && c.own.card === call.code && !c.own.fallback, 'the rest after his call, played as itself');
    } finally {
      call.tell = own;
    }
    return { c };
  }

  it('by hand, a call whose entry circles were taken away brings nobody: with no helper of his alive after its recovery the rest is the land\'s own, and no window of the helpers is opened', () => {
    const { c } = callBringsNobody();
    // The ground made: nobody of his stands, and the two rests are told apart.
    expect(c.own.helpers).toEqual([]);
    expect(c.ctx.ticks(c.lord.helpers!.postCallRestS)).not.toBe(c.ctx.ticks(c.kit.restS));
    expect(c.own.window).toBe(false);
    expect(c.own.until - c.own.from).toBe(c.ctx.ticks(c.kit.restS));
  });
});

describe('the whole loops of a phase are counted from none when the phase begins (frame.ts, LordOwn.loop: "the loops of this phase that are whole"; ENEMIES-lords.md l.38: "the next phase begins with a full tell")', () => {
  it('a lord who played a whole loop of his first phase and is then brought through his gate begins the second phase with no loop of it whole', () => {
    const f = lordFixture({ land: LAND });
    enter(f);
    const fight = f.state.boss!;
    const own = lordOwn(fight);
    const first = ROMAN.indexOf('I');
    until(f, () => own.loop > 0, 'a whole loop of his first phase');
    // The ground made: he is in his first phase still, with a loop of it whole.
    expect(own.phase).toBe(first);
    toPhase(f, first + 1);
    expect(own.phase).toBe(first + 1);
    expect(own.step).not.toBe('break');
    expect(own.loop).toBe(0);
  });
});

describe('a march is the ticks he moves (frame.ts, march; ENEMIES-lords.md l.838 to l.840, "March and stop": "a planted foot never slides", and the note over march: "a march is the ticks he moves without a tick\'s stop between them")', () => {
  const STEP = 'step';
  const said = (f: LordFixture): number => events(f, 'bossBeat').filter((e) => e.moment === STEP).length;

  /**
   * Every card of his but the plain fallback is made by hand to answer that it is not ready. The fight is
   * ridden to the rest after a slot the plain fallback took; from there the knight is set on the lord's very
   * middle before each tick, so that the lord cannot go a hair toward him, until the walk up of the next slot
   * has begun. The ride of the clause is made from there, and each card's own answer is given back after it.
   * `saidBefore`: the steps said up to the tick before that walk up began.
   */
  function inAWalkUp(ride: (bed: { f: LordFixture; c: CardCtx; put: (at: Vec) => void; saidBefore: number }) => void): void {
    const { f, c } = hand();
    const plain = c.lord.section.fallback;
    const others = Object.values(c.lord.cards).filter((card) => card.code !== plain);
    const answers = others.map((card) => card.ready);
    for (const card of others) card.ready = () => false;
    const rider = f.state.rider;
    const put = (at: Vec): void => {
      rider.pos = { x: at.x, y: at.y };
      rider.prev = { x: at.x, y: at.y };
    };
    let saidBefore = 0;
    try {
      until(f, () => c.own.fallback && c.own.card === plain && c.own.step === 'rest', 'the rest after a slot the plain fallback took');
      until(f, () => {
        if (c.own.step === 'approach') return true;
        put(c.body.pos);
        saidBefore = said(f);
        return false;
      }, 'the walk up of the slot after it');
      ride({ f, c, put, saidBefore });
    } finally {
      others.forEach((card, i) => (card.ready = answers[i]!));
    }
  }

  /** The place across the ring's middle from the lord: a place of the test's own, away from him. */
  const across = (c: CardCtx): Vec => ({ x: 2 * c.fight.ring!.x - c.body.pos.x, y: 2 * c.fight.ring!.y - c.body.pos.y });

  /** He stands, and says no step, through the walk up while the knight is held at `at(c)`, a place inside his body. */
  function standsWith(at: (c: CardCtx) => Vec): void {
    inAWalkUp(({ f, c, put, saidBefore }) => {
      let stood = 0;
      for (;;) {
        const knight = at(c);
        // The ground made: the knight's middle is inside the lord's body.
        expect(Math.hypot(knight.x - c.body.pos.x, knight.y - c.body.pos.y)).toBeLessThan(c.body.radius);
        put(knight);
        const was = { x: c.body.pos.x, y: c.body.pos.y };
        tick(f);
        if (c.own.step !== 'approach') break;
        expect([c.body.pos.x, c.body.pos.y]).toEqual([was.x, was.y]);
        stood += 1;
      }
      // The ground made: he stood through ticks of the walk up.
      expect(stood).toBeGreaterThan(0);
      expect(said(f) - saidBefore).toBe(0);
    });
  }

  it('by hand, a lord whose walk up cannot go a hair, the knight on his very middle, says no step: not on the first tick of the walk up and on no tick of it after', () => {
    standsWith((c) => c.body.pos);
  });

  it('by hand, a lord inside whose body the knight stands, off his middle (Walk, l.34: he walks at the knight; the note over walk: "he stops when his body meets the rider\'s"), stands where he is and does not back off him, and says no step', () => {
    standsWith((c) => {
      const ring = c.fight.ring!;
      const out = Math.hypot(c.body.pos.x - ring.x, c.body.pos.y - ring.y);
      // Half his body's width from his middle, toward the ring's middle (to the side when he stands on it).
      const half = c.body.radius / 2;
      return out > 0
        ? { x: c.body.pos.x + ((ring.x - c.body.pos.x) / out) * half, y: c.body.pos.y + ((ring.y - c.body.pos.y) / out) * half }
        : { x: c.body.pos.x + half, y: c.body.pos.y };
    });
  });

  it('by hand, a tick\'s stop ends a march: he says a step on the first tick he moves, none on the tick he is stopped, and a step again on the next tick he moves, though he has not gone a step\'s length', () => {
    inAWalkUp(({ f, c, put, saidBefore }) => {
      expect(said(f)).toBe(saidBefore);
      const goes = (to: Vec): { moved: number; steps: number } => {
        put(to);
        const at = { x: c.body.pos.x, y: c.body.pos.y };
        const before = said(f);
        tick(f);
        expect(c.own.step).toBe('approach');
        return { moved: Math.hypot(c.body.pos.x - at.x, c.body.pos.y - at.y), steps: said(f) - before };
      };
      const first = goes(across(c));
      const stopped = goes(c.body.pos);
      const second = goes(across(c));
      // The ground made: he moved, stood, moved; and the two strides together are short of a step's length.
      expect([first.moved > 0, stopped.moved, second.moved > 0]).toEqual([true, 0, true]);
      expect(first.moved + second.moved).toBeLessThan(c.kit.marchStepL);
      expect([first.steps, stopped.steps, second.steps]).toEqual([1, 0, 1]);
    });
  });

  it('by hand, a hold laid on his walk up (ENEMIES-lords.md l.40: a Freeze "can hold locomotion") holds him where he stands, the knight far across the ring: he moves on no held tick and says no step, and on the first tick after it he walks and says a step', () => {
    // The test's own hold, in ticks: its length is the weapons' to write, not a number of the game.
    const HOLD = 6;
    inAWalkUp(({ f, c, put, saidBefore }) => {
      put(across(c));
      const was = { x: c.body.pos.x, y: c.body.pos.y };
      c.body.stunUntil = f.state.clock.tick + HOLD;
      // The hold reaches from the next tick to the tick before its end.
      for (let i = 1; i < HOLD; i += 1) {
        tick(f);
        expect(c.own.step).toBe('approach');
        expect([c.body.pos.x, c.body.pos.y]).toEqual([was.x, was.y]);
      }
      expect(said(f)).toBe(saidBefore);
      tick(f);
      expect(c.own.step).toBe('approach');
      expect(Math.hypot(c.body.pos.x - was.x, c.body.pos.y - was.y)).toBeGreaterThan(0);
      expect(said(f) - saidBefore).toBe(1);
    });
  });

  it('by hand, a hold laid on a lord who walked on the tick before, on both axes (ENEMIES-lords.md l.40: a Freeze "can hold locomotion"): on every held tick no speed is written on him on either axis (body-box.ts, bodyItem: the scene makes his item\'s speed of the speed written on him; src/contracts/world.ts, WorldItem.speed: "0 where it stands")', () => {
    // The test's own hold, in ticks: its length is the weapons' to write, not a number of the game.
    const HOLD = 6;
    inAWalkUp(({ f, c, put }) => {
      // A place of the test's own for the knight: half the ring's width off the lord on each axis, on the
      // ring's middle's side of him (to the far side on an axis he stands on the middle of).
      const ring = c.fight.ring!;
      const off = ring.r / 2;
      put({
        x: c.body.pos.x + (ring.x < c.body.pos.x ? -off : off),
        y: c.body.pos.y + (ring.y < c.body.pos.y ? -off : off),
      });
      tick(f);
      // The ground made: he walked on that tick, on both axes, and a speed was written on him on each.
      expect(c.own.step).toBe('approach');
      expect(c.body.pos.x - c.body.prev.x).not.toBe(0);
      expect(c.body.pos.y - c.body.prev.y).not.toBe(0);
      expect(c.body.vel.x).not.toBe(0);
      expect(c.body.vel.y).not.toBe(0);
      c.body.stunUntil = f.state.clock.tick + HOLD;
      // The hold reaches from the next tick to the tick before its end.
      for (let i = 1; i < HOLD; i += 1) {
        tick(f);
        expect(c.own.step).toBe('approach');
        expect([c.body.vel.x, c.body.vel.y]).toEqual([0, 0]);
      }
    });
  });

  it('by hand, a lord who stands with his rim on the ring\'s wall and walks at a knight who stands at the wall to his side stays inside the ring: his body does not cross the wall (ENEMIES-bosses.md l.84: "Ours is a solid wall"; the note over walk: "held inside the ring")', () => {
    const SAME_DIGITS = 9;
    inAWalkUp(({ f, c, put }) => {
      const ring = c.fight.ring!;
      const most = ring.r - c.body.radius;
      // Set by hand at the wall, his rim on it, straight across from the middle.
      c.body.pos.x = ring.x + most;
      c.body.pos.y = ring.y;
      c.body.prev.x = c.body.pos.x;
      c.body.prev.y = c.body.pos.y;
      // The knight's places: his rim on the wall, a part of a turn round the ring from the lord, the part
      // halved from a quarter turn down. The first place is taken that lies outside the lord's body by more
      // than the knight's own, and toward which the lord's first stride leads farther from the ring's middle.
      const knightOut = ring.r - c.kit.riderBodyR;
      const QUARTER = Math.PI / 2;
      const HALVINGS = 12;
      let knight: Vec | null = null;
      for (let k = 0; k < HALVINGS && !knight; k += 1) {
        const turn = QUARTER / 2 ** k;
        const at = { x: ring.x + Math.cos(turn) * knightOut, y: ring.y + Math.sin(turn) * knightOut };
        const away = Math.hypot(at.x - c.body.pos.x, at.y - c.body.pos.y);
        const outward = at.x - c.body.pos.x;
        if (away > c.body.radius + c.kit.riderBodyR && outward > 0) knight = at;
      }
      // The ground made: there is such a place in this ring.
      expect(knight).not.toBeNull();
      put(knight!);
      const was = { x: c.body.pos.x, y: c.body.pos.y };
      tick(f);
      // The ground made: he walked on that tick, and moved.
      expect(c.own.step).toBe('approach');
      expect(Math.hypot(c.body.pos.x - was.x, c.body.pos.y - was.y)).toBeGreaterThan(0);
      expect(Math.hypot(c.body.pos.x - ring.x, c.body.pos.y - ring.y) + c.body.radius).toBeCloseTo(ring.r, SAME_DIGITS);
    });
  });
});

describe('a Freeze on him: laid in his strike, his break or his death it moves none of them off its clock, and what it holds it holds whole (frame.ts, frozen; ENEMIES-lords.md l.40, LR67 and LR80: it "can hold locomotion, rest or recovery"; "Once a tell or strike is committed" it "cannot pause, retarget or move the announced attack off its clock")', () => {
  /**
   * Two fights of the same lord, ridden alike to the first tick of a step (`to`), and from there until a
   * thing holds (`ends`): one bare, one with a hold written on his body at that first tick as the weapons
   * write it (stunUntil), as long as the bare fight took from there to its end and a tick more. Gives the
   * ticks each took from the step's first tick, and what each fight read at its end.
   */
  function bareAndHeld<T>(to: (f: LordFixture) => void, ends: (f: LordFixture) => boolean, read: (f: LordFixture) => T): { bare: number; held: number; bareRead: T; heldRead: T } {
    const ride = (hold: number | null): { took: number; read: T } => {
      const f = lordFixture({ land: LAND });
      const body = enter(f);
      to(f);
      if (hold !== null) body.stunUntil = f.state.clock.tick + hold;
      const took = until(f, () => ends(f), 'the end of the step');
      return { took, read: read(f) };
    };
    const bare = ride(null);
    // The ground made: the step lasts more than a tick, so a hold has ticks of it to hold.
    expect(bare.took).toBeGreaterThan(1);
    const held = ride(bare.took + 1);
    return { bare: bare.took, held: held.took, bareRead: bare.read, heldRead: held.read };
  }
  const stepOf = (f: LordFixture): string => lordOwn(f.state.boss!).step;

  it('a hold laid on the first tick of a strike: the strike ends on its own tick, and the recovery and the rest after it are not held by what was left of that hold (the next tell begins on the same tick as in the bare fight)', () => {
    const STRIKE = 'strike';
    const toStrike = (f: LordFixture): void => { until(f, () => stepOf(f) === STRIKE, 'his first strike'); };
    const strike = bareAndHeld(toStrike, (f) => stepOf(f) !== STRIKE, stepOf);
    expect(strike.held).toBe(strike.bare);
    expect(strike.heldRead).toBe(strike.bareRead);
    const next = bareAndHeld(toStrike, (f) => stepOf(f) === TELL, (f) => lordOwn(f.state.boss!).card);
    expect(next.held).toBe(next.bare);
    expect(next.heldRead).toBe(next.bareRead);
  });

  it('a hold laid on the first tick of a phase break: the break ends on its own tick', () => {
    const BREAK = 'break';
    const toBreak = (f: LordFixture): void => {
      toGate(f);
      until(f, () => stepOf(f) === BREAK, 'the break at his first gate');
    };
    const brk = bareAndHeld(toBreak, (f) => stepOf(f) !== BREAK, stepOf);
    expect(brk.held).toBe(brk.bare);
    expect(brk.heldRead).toBe(brk.bareRead);
  });

  it('a hold laid on the first tick of his death: the death ends on its own tick', () => {
    const DYING = 'dying';
    const toDeath = (f: LordFixture): void => {
      toPhase(f, ROMAN.indexOf('III'));
      toGate(f);
      until(f, () => stepOf(f) === DYING, 'his death');
    };
    const death = bareAndHeld(toDeath, (f) => f.state.boss!.stage !== DYING, (f) => f.state.boss!.stage);
    expect(death.held).toBe(death.bare);
    expect(death.heldRead).toBe(death.bareRead);
  });

  it('a hold laid while he stands open in a recovery (l.40: it "can hold ... recovery") moves the written end of his opening with the recovery\'s end, a tick a held tick (types.ts, BossFight.openUntil: "the tick the opening ends"): on every tick he stands open the two are one tick, and the window shuts on the tick written, later than it was first written', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    const fight = f.state.boss!;
    until(f, () => fight.open, 'a window opens');
    const opened = f.state.clock.tick;
    const ends = fight.openUntil;
    // The test's own hold: as long as the window itself.
    body.stunUntil = opened + (ends - opened);
    let written = ends;
    until(f, () => {
      if (!fight.open) return true;
      expect(fight.openUntil).toBe(lordOwn(fight).until);
      written = fight.openUntil;
      return false;
    }, 'the held window shuts');
    // The ground made: the hold held ticks of the window.
    expect(written).toBeGreaterThan(ends);
    expect(f.state.clock.tick).toBe(written);
  });
});

describe('the helpers that go at a gate (frame.ts, removeHelpers; SOUND.md D006, l.1290: "it disappears, which is not a kill"; ENEMIES-lords.md l.41: "disappearance on a reset is not a kill")', () => {
  const REMOVED = 'helperRemoved';

  it('by hand, a gate that comes before his next step finds in his list a helper killed since his last step and the row of a helper whose body has left the field: neither says a removal and neither is taken off again, the gate does not fail on them, and the living helper beside them says its own and is taken off once', () => {
    const { f, c } = bedOf(landOfLord(true));
    const before = new Set(f.state.enemies.map((e) => e.id));
    const ring = c.fight.ring!;
    // Two places of the test's own: half way out from the ring's middle, on either side of it.
    callHelpers(c, [halfWayOut(c), { x: ring.x - ring.r / 2, y: ring.y }]);
    const out = f.state.enemies.filter((e) => !before.has(e.id));
    // The ground made: this lord's cap lets two helpers out.
    expect(out.length).toBeGreaterThan(1);
    const dead = out[0]!;
    const living = out.slice(1);
    f.modules.enemies.kill(f.state, f.ctx, dead.id, null);
    // The ground made: the killed helper is gone and still stands in his list, no step of his having run.
    expect(dead.gone).toBe(true);
    expect(c.own.helpers.map((h) => h.id)).toContain(dead.id);
    // By hand, the row of a helper whose body is on the field no more: an id past every id of the state.
    const left = f.state.enemies.reduce((top, e) => Math.max(top, e.id), 0) + 1;
    c.own.helpers.push({ id: left, born: f.state.clock.tick });
    const taken = f.calls.removed.length;
    expect(() => toGate(f)).not.toThrow();
    // The ground made: the gate came.
    expect(c.own.step).toBe('break');
    expect(events(f, 'enemyBeat').filter((e) => e.beat === REMOVED).map((e) => e.id)).toEqual(living.map((e) => e.id));
    expect(f.calls.removed.slice(taken)).toEqual(living.map((e) => ({ id: e.id, how: 'faded' })));
    // "is not a kill": each living helper's leaving is written on the gate's tick, once, with no credit.
    const tick = f.state.clock.tick;
    expect(f.state.departed.filter((d) => d.tick === tick && living.some((e) => e.id === d.enemyId)).map((d) => [d.enemyId, d.credit]))
      .toEqual(living.map((e) => [e.id, false]));
    expect(c.own.helpers).toEqual([]);
  });

  it('by hand, a gate that comes while a mark of his one helper stands ends that mark with the helper ("cancel every tell, strike, pool, helper", l.38; "any hazard his helpers left stands down with them", frame.ts, cancel)', () => {
    const { f, c } = bedOf(landOfLord(true));
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const out = f.state.enemies.filter((e) => !before.has(e.id));
    // The ground made: one helper of his, and no other, stands in his list.
    expect(c.own.helpers.map((h) => h.id)).toEqual(out.map((e) => e.id));
    expect(out).toHaveLength(1);
    // By hand, a mark the helper owns: a hazard of the test's own, its id past every id of the state.
    const at = halfWayOut(c);
    const now = f.state.clock.tick;
    const mark: Hazard = {
      id: f.state.hazards.reduce((top, x) => Math.max(top, x.id), 0) + 1, ownerId: out[0]!.id, owner: 'enemies', attack: 'A hazard of the test', class: 'Hit', phase: TELL,
      shape: { kind: 'circle', x: at.x, y: at.y, r: c.body.radius },
      liveAt: now + TELL_TICKS, endAt: now + TELL_TICKS + STRIKE_TICKS, once: false, raw: 1, own: {},
    };
    f.state.hazards.push(mark);
    toGate(f);
    // The ground made: the gate came, and the helper went with it.
    expect(c.own.step).toBe('break');
    expect(c.own.helpers).toEqual([]);
    expect(mark.phase).toBe(SPENT);
  });

  it('by hand, a gate that comes while his helpers\' window stands open and one of them holds the reservation shuts the window and gives the reservation up ("True while the helpers may attack (the post-call rest), and the helper that holds the reservation, -1 when none", frame.ts, LordOwn; ENEMIES-lords.md l.41: "Only then can helpers start an attack", after a call card\'s recovery): a helper that steps out in the break is let go by no step of the break', () => {
    /** The moment of a helper let go as the frame writes it (frame.ts, moment: the lords' moments by name). */
    const RELEASED = 'helperReleased';
    const letGo = (f: LordFixture): number => events(f, 'bossBeat').filter((e) => e.moment === RELEASED).length;
    const { f, c } = bedOf(landOfLord(true));
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const first = f.state.enemies.filter((e) => !before.has(e.id));
    expect(first).toHaveLength(1);
    // By hand, the window of a post-call rest: his next step lets the one helper go.
    c.own.window = true;
    tick(f);
    // The ground made: beside an open window this bed lets a helper go, once, and writes its reservation.
    expect(letGo(f)).toBe(1);
    expect(c.own.reserved).toBe(first[0]!.id);
    expect(c.own.window).toBe(true);
    toGate(f);
    // The ground made: the gate came.
    expect(c.own.step).toBe('break');
    expect([c.own.window, c.own.reserved, c.own.helpers]).toEqual([false, -1, []]);
    // By hand, a helper that steps out in the break: no call card's recovery has ended since the gate.
    const atGate = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const late = f.state.enemies.filter((e) => !atGate.has(e.id));
    expect(late).toHaveLength(1);
    let ticked = 0;
    until(f, () => {
      if (c.own.step !== 'break') return true;
      expect(letGo(f), `tick ${f.state.clock.tick} of the break`).toBe(1);
      expect(late[0]!.holdAttackUntil, `tick ${f.state.clock.tick} of the break`).toBeGreaterThan(f.state.clock.tick);
      ticked += 1;
      return false;
    }, 'the break ends');
    expect(ticked, 'ticks of the break that were read').toBeGreaterThan(0);
  });
});

describe('the reservation of the helpers\' window (frame.ts, tendHelpers; ENEMIES-lords.md l.41: "Reserve one helper at a time through its full regular tell, strike and recovery")', () => {
  /** The moment of a helper let go as the frame writes it (frame.ts, moment: the lords' moments by name). */
  const RELEASED = 'helperReleased';
  const letGo = (f: LordFixture): number => events(f, 'bossBeat').filter((e) => e.moment === RELEASED).length;

  it('by hand, in an open window the first-born helper is let go once and keeps the reservation while it lives, the next-born held back beside it; killed, it gives the reservation up, the next-born living helper is let go in its place on his next step, and that one too is let go once', () => {
    const { f, c } = bedOf(landOfLord(true));
    const before = new Set(f.state.enemies.map((e) => e.id));
    const ring = c.fight.ring!;
    // Two places of the test's own: half way out from the ring's middle, on either side of it.
    callHelpers(c, [halfWayOut(c), { x: ring.x - ring.r / 2, y: ring.y }]);
    const out = f.state.enemies.filter((e) => !before.has(e.id));
    // The ground made: this lord's cap lets two helpers out, and his list holds them first-born first.
    expect(out.length).toBeGreaterThan(1);
    expect(c.own.helpers.map((h) => h.id)).toEqual(out.map((e) => e.id));
    const [first, second] = [out[0]!, out[1]!];
    // By hand, the window of a post-call rest: his next step lets the first-born go.
    c.own.window = true;
    tick(f);
    expect(letGo(f)).toBe(1);
    expect([c.own.window, c.own.reserved]).toEqual([true, first.id]);
    // "one helper at a time": while the first-born lives no other is let go.
    tick(f);
    tick(f);
    expect(letGo(f)).toBe(1);
    expect([c.own.window, c.own.reserved]).toEqual([true, first.id]);
    expect(second.holdAttackUntil).toBeGreaterThan(f.state.clock.tick);
    f.modules.enemies.kill(f.state, f.ctx, first.id, null);
    // The ground made: the helper that held the reservation is gone.
    expect(first.gone).toBe(true);
    tick(f);
    expect(letGo(f)).toBe(2);
    expect([c.own.window, c.own.reserved]).toEqual([true, second.id]);
    expect(second.holdAttackUntil).toBeLessThanOrEqual(f.state.clock.tick);
    // The last living helper keeps the reservation it was given: it is not let go a second time.
    tick(f);
    tick(f);
    expect(letGo(f)).toBe(2);
    expect([c.own.window, c.own.reserved]).toEqual([true, second.id]);
  });

  it('by hand, no helper is let go while the grace after a blow of his that landed runs ("`lord_hit_grace_s` ... after a hit prevents another damaging source from landing immediately", l.34): beside an open window the first-born is held back on every tick before the grace ends and is let go on the tick it ends', () => {
    const { f, c } = bedOf(landOfLord(true));
    const before = new Set(f.state.enemies.map((e) => e.id));
    callHelpers(c, [halfWayOut(c)]);
    const out = f.state.enemies.filter((e) => !before.has(e.id));
    expect(out).toHaveLength(1);
    // By hand, the window of a post-call rest, and a blow of his noted as landed on this tick.
    c.own.window = true;
    const landed = f.state.clock.tick;
    c.own.landedAt = landed;
    const ends = landed + f.ctx.ticks(c.kit.hitGraceS);
    let held = 0;
    until(f, () => {
      const now = f.state.clock.tick;
      // The ground made on every tick read: the window stands open and no other blow of his has landed.
      expect([c.own.window, c.own.landedAt], `tick ${now}`).toEqual([true, landed]);
      if (now >= ends) return true;
      expect([letGo(f), c.own.reserved], `tick ${now}, before the grace ends`).toEqual([0, -1]);
      expect(out[0]!.holdAttackUntil, `tick ${now}, before the grace ends`).toBeGreaterThan(now);
      held += 1;
      return false;
    }, 'the grace ends');
    // The ground made: the grace has ticks of its own, each read.
    expect(held, 'ticks of the grace that were read').toBeGreaterThan(1);
    expect(f.state.clock.tick).toBe(ends);
    expect([letGo(f), c.own.reserved]).toEqual([1, out[0]!.id]);
    expect(out[0]!.holdAttackUntil).toBe(ends);
  });
});

describe('the card a gate and the death end (frame.ts, cancel; ENEMIES-lords.md l.38: "cancel every tell, strike, pool, helper"; l.43: "On reaching zero in the final phase, lock victory immediately")', () => {
  it('a gate that comes in a strike of his, and the death that comes in a strike of his last phase, leave no card under way: the view of his fight names none from that hit on ("The card under way (its code), \'\' when none", seam.ts, LordView)', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    const view = () => lordView(f.data, f.state.boss, body)!;
    untilStep(f, 'strike');
    // The ground made: a card of his stands under way, in its strike.
    expect(view().card).not.toBe('');
    toGate(f);
    expect(view().step).toBe('break');
    expect(view().card).toBe('');
    toPhase(f, kit(f).phases);
    untilStep(f, 'strike');
    // The ground made: his last phase, a card of his in its strike.
    expect(lordOwn(f.state.boss!).phase).toBe(kit(f).phases);
    expect(view().card).not.toBe('');
    toGate(f);
    expect(view().dying).toBe(true);
    expect(view().card).toBe('');
  });

  it('a gate that comes while he moves stills his body at the hit (frame.ts, cancel: "Every tell, strike, helper and prop of his ends"; ENEMIES-lords.md l.38: through the break "the lord is unhittable and harmless"): the speed his last step wrote on his body is nought on both axes from the hit on, before any step of his more', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    const own = lordOwn(f.state.boss!);
    // The ground made: a step of his that moved him on both axes, in the fight, before any gate.
    until(f, () => f.state.boss!.stage === 'fight' && own.step !== 'break' && body.vel.x !== 0 && body.vel.y !== 0, 'a step of his that moves him on both axes');
    const at = f.state.clock.tick;
    toGate(f);
    // The ground made: the gate came, on the tick of that step.
    expect(own.step).toBe('break');
    expect(f.state.clock.tick).toBe(at);
    expect([body.vel.x, body.vel.y]).toEqual([0, 0]);
  });

  it('a gate reached is written in his bag ("True once he rose again or a gate was reached: no first-pass hold after either (l.33)", frame.ts, LordOwn; ENEMIES-lords.md l.33: "Do not repeat the bonus after a gate or revive"): the word is down in his first phase before any gate and up from the hit that reaches the first gate on', () => {
    const f = lordFixture({ land: LAND });
    enter(f);
    const own = lordOwn(f.state.boss!);
    untilStep(f, 'strike');
    // The ground made: his first phase, no gate reached and no Rise again: the word is down.
    expect([own.phase, own.plainTells]).toEqual([ROMAN.indexOf('I'), false]);
    toGate(f);
    // The ground made: the gate came.
    expect(own.step).toBe('break');
    expect(own.plainTells).toBe(true);
  });

  it('the break is a step of its own from the tick of the gate (contract 3, E15, as the frame writes it: "`since` is the first tick of the step now running and `until` the tick it ends", frame.ts, showsAct; ENEMIES-lords.md l.38: "During `lord_phase_break_s`"): hit to the gate in a strike, on his next step his body says a move that began on the tick of the hit, later than the strike began, and ends where his bag ends the break', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    const own = lordOwn(f.state.boss!);
    untilStep(f, 'strike');
    tick(f);
    // The ground made: the strike began before this tick.
    const struck = own.from;
    const at = f.state.clock.tick;
    expect(struck).toBeLessThan(at);
    toGate(f);
    // The ground made: the gate came.
    expect(own.step).toBe('break');
    tick(f);
    expect(own.step).toBe('break');
    expect(body.act?.state).toBe('move');
    expect(body.act?.since).toBe(at);
    expect(body.act?.until).toBe(own.until);
    expect(own.until).toBeGreaterThan(at);
  });

  it('the death is a step of its own from the tick victory is locked (contract 3, E15, as the frame writes it: "`since` is the first tick of the step now running and `until` the tick it ends", frame.ts, showsAct; ENEMIES-lords.md l.43: "On reaching zero in the final phase, lock victory immediately"): hit to nothing in a strike of his last phase, on his next step his body says a move that began on the tick of the hit, later than the strike began, and ends where his bag ends the death', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    const own = lordOwn(f.state.boss!);
    toPhase(f, kit(f).phases);
    untilStep(f, 'strike');
    tick(f);
    // The ground made: his last phase, and the strike began before this tick.
    expect(own.phase).toBe(kit(f).phases);
    const struck = own.from;
    const at = f.state.clock.tick;
    expect(struck).toBeLessThan(at);
    toGate(f);
    // The ground made: the death came.
    expect(own.step).toBe('dying');
    tick(f);
    expect(own.step).toBe('dying');
    expect(body.act?.state).toBe('move');
    expect(body.act?.since).toBe(at);
    expect(body.act?.until).toBe(own.until);
    expect(own.until).toBeGreaterThan(at);
  });

  it('at the death\'s end his body is off the field (ENEMIES-lords.md l.43: "the ring breaks into gems"; frame.ts, finish: "the body is taken off and its kill counted here"): while he dies his body still stands, and on the tick the fight is dead it is gone', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    const own = lordOwn(f.state.boss!);
    const fight = f.state.boss!;
    toPhase(f, kit(f).phases);
    toGate(f);
    // The ground made: the death came, and his body stands yet.
    expect(own.step).toBe('dying');
    expect(body.gone).toBe(false);
    until(f, () => {
      if (fight.stage === 'dead') return true;
      expect(body.gone, 'he stands while he dies').toBe(false);
      return false;
    }, 'the death ends');
    expect(body.gone).toBe(true);
  });

  it('at the death\'s end his kill is counted in the minute it fell in (frame.ts, finish: "the body is taken off and its kill counted here"): the kills of that minute are one more than on the tick before, and the kills in all one more', () => {
    const f = lordFixture({ land: LAND });
    enter(f);
    const own = lordOwn(f.state.boss!);
    const fight = f.state.boss!;
    const stats = f.state.stats;
    toPhase(f, kit(f).phases);
    toGate(f);
    // The ground made: the death came.
    expect(own.step).toBe('dying');
    let before = { minute: f.state.clock.minute, inMinute: stats.killsByMinute[f.state.clock.minute] ?? 0, kills: stats.kills };
    until(f, () => {
      if (fight.stage === 'dead') return true;
      before = { minute: f.state.clock.minute, inMinute: stats.killsByMinute[f.state.clock.minute] ?? 0, kills: stats.kills };
      return false;
    }, 'the death ends');
    // The ground made: the minute did not turn on the tick he ended.
    expect(f.state.clock.minute).toBe(before.minute);
    expect(stats.killsByMinute[before.minute]).toBe(before.inMinute + 1);
    expect(stats.kills).toBe(before.kills + 1);
  });

  it('at the death\'s end his leaving is written as a kill the rider earned (state.ts, noteDeparture: "`credit` as the event enemyKilled says it: true for a kill the rider earned"): one leaving of his body, on the tick the fight is dead, with credit and the weapon that locked the victory', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    const own = lordOwn(f.state.boss!);
    const fight = f.state.boss!;
    const written = () => f.state.departed.filter((d) => d.enemyId === body.id);
    toPhase(f, kit(f).phases);
    const blow = toGate(f);
    // The ground made: the death came by a blow that landed, and no leaving of his is written yet.
    expect(own.step).toBe('dying');
    expect(blow.dealt).toBeGreaterThan(0);
    expect(written()).toEqual([]);
    until(f, () => fight.stage === 'dead', 'the death ends');
    const killed = events(f, 'enemyKilled').filter((e) => e.id === body.id);
    // The ground made: the event of his kill names a weapon.
    expect(killed.length).toBe(1);
    expect(killed[0]!.weapon).not.toBeNull();
    expect(written().map((d) => [d.tick, d.credit, d.weapon])).toEqual([[f.state.clock.tick, true, killed[0]!.weapon]]);
  });

  it('the death\'s end asks the checkpoint of a boss\'s death (GAME-PLAN-exact-rules.md H2 names "boss death" among its checkpoints): none is asked while he dies, one on the tick the fight is dead', () => {
    const f = lordFixture({ land: LAND });
    enter(f);
    const own = lordOwn(f.state.boss!);
    const fight = f.state.boss!;
    const asked = () => f.ctx.asks.filter((why) => why === 'bossDeath').length;
    toPhase(f, kit(f).phases);
    toGate(f);
    // The ground made: the death came.
    expect(own.step).toBe('dying');
    until(f, () => {
      if (fight.stage === 'dead') return true;
      expect(asked(), 'none while he dies').toBe(0);
      return false;
    }, 'the death ends');
    expect(asked()).toBe(1);
  });
});

describe('the way of a break (frame.ts, the step break, its PICK: "through the break he goes at an even pace from where the gate caught him to his stand toward the gate"; ENEMIES-lords.md l.54: "Reset in the gate-side half")', () => {
  it('a lord whose Fight order names a reset, walked off the place he entered at before the gate: on every tick of the break he stands on the straight way from where the gate caught him to where the break leaves him, no nearer the gate\'s place than the tick before, and at the middle of the break he is still on his way', () => {
    const data = lordFixture({ land: LAND }).data;
    const land = data.tables.levels.map((l) => l.number).find((n) => hasLord(n) && lordSection(data, n).resets);
    if (land === undefined) throw new Error('no lord of the data resets at a gate');
    const f = lordFixture({ land });
    const body = enter(f);
    const own = lordOwn(f.state.boss!);
    const ring = f.state.boss!.ring!;
    const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
    const entered = { x: body.pos.x, y: body.pos.y };
    // He is walked off first: the rider held across the ring's middle from him, as far as the wall lets, for the length of an approach.
    for (let n = f.ctx.ticks(kit(f).approachS); n > 0; n--) {
      const d = far(body.pos, ring);
      const u = d > 0 ? { x: (ring.x - body.pos.x) / d, y: (ring.y - body.pos.y) / d } : { x: 0, y: 1 };
      rideTo(f, { x: ring.x + u.x * (ring.r - kit(f).riderBodyR), y: ring.y + u.y * (ring.r - kit(f).riderBodyR) });
      tick(f);
    }
    toGate(f);
    // The ground made: the gate came, and it caught him off the place he entered at.
    expect(own.step).toBe('break');
    const caught = { x: body.pos.x, y: body.pos.y };
    expect(far(caught, entered)).toBeGreaterThan(0);
    const places: Vec[] = [];
    until(f, () => {
      if (own.step === 'break') places.push({ x: body.pos.x, y: body.pos.y });
      return own.step !== 'break';
    }, 'the break ends');
    const left = places[places.length - 1]!;
    const way = far(caught, left);
    // The ground made: the break moved him.
    expect(way).toBeGreaterThan(0);
    let gone = 0;
    for (const p of places) {
      expect(far(caught, p) + far(p, left)).toBeCloseTo(way, 9);
      expect(far(caught, p)).toBeGreaterThanOrEqual(gone);
      gone = far(caught, p);
    }
    const middle = places[Math.floor(places.length / 2)]!;
    expect(far(caught, middle)).toBeGreaterThan(0);
    expect(far(middle, left)).toBeGreaterThan(0);
  });

  it('a lord whose Fight order names a reset stands, on the last tick of his break, where he stood when the ring locked (ENEMIES-lords.md l.27: his gate-side stand; l.54: "Reset in the gate-side half"), though the gate caught him off that place: the reset is whole when the break ends', () => {
    const data = lordFixture({ land: LAND }).data;
    const land = data.tables.levels.map((l) => l.number).find((n) => hasLord(n) && lordSection(data, n).resets);
    if (land === undefined) throw new Error('no lord of the data resets at a gate');
    const f = lordFixture({ land });
    const body = enter(f);
    const own = lordOwn(f.state.boss!);
    const ring = f.state.boss!.ring!;
    const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
    const stood = { x: body.pos.x, y: body.pos.y };
    // He is walked off first: the rider held at the wall, aslant of the line from him through the ring's middle (that line and its
    // square turn in equal parts), for the length of an approach; so the walk has a share along each axis.
    const d = far(body.pos, ring);
    const u = { x: (ring.x - body.pos.x) / d, y: (ring.y - body.pos.y) / d };
    const aslant = { x: (u.x - u.y) / Math.SQRT2, y: (u.y + u.x) / Math.SQRT2 };
    const reach = ring.r - kit(f).riderBodyR;
    for (let n = f.ctx.ticks(kit(f).approachS); n > 0; n--) {
      rideTo(f, { x: ring.x + aslant.x * reach, y: ring.y + aslant.y * reach });
      tick(f);
    }
    toGate(f);
    // The ground made: the gate came, and it caught him off the place he stood at when the ring locked, along each axis.
    expect(own.step).toBe('break');
    expect(Math.abs(body.pos.x - stood.x)).toBeGreaterThan(0);
    expect(Math.abs(body.pos.y - stood.y)).toBeGreaterThan(0);
    let last = { x: body.pos.x, y: body.pos.y };
    let ticksOfBreak = 0;
    until(f, () => {
      if (own.step !== 'break') return true;
      last = { x: body.pos.x, y: body.pos.y };
      ticksOfBreak += 1;
      return false;
    }, 'the break ends');
    // The ground made: the break lasted more than a tick, so a reset a tick short is short of the place.
    expect(ticksOfBreak).toBeGreaterThan(1);
    expect(last.x).toBeCloseTo(stood.x, 9);
    expect(last.y).toBeCloseTo(stood.y, 9);
  });
});

describe('the walk in and the lock, each with its own count (frame.ts, moveLord, its PICK on addendum 009, rule 6: "a solid prop of which any part lies under his body on the walk in goes at that tick, wherever the ring locks afterwards. Not on the tick of the lock: there he stands inside the ring and the lock\'s own clearing counts it (rule 8)")', () => {
  it('a prop his body first comes over on the tick of the lock is cleared on that tick and counted by the lock, none by the walk: on the contract\'s own stub field, the rider standing, the prop set half his last step inside where his body\'s edge ends', () => {
    /** The warning begun and ridden to the lock with these props on the field, the rider standing: his place before each tick and after the last. */
    const walk = (solids: Solid[]): { f: LordFixture; places: Vec[] } => {
      const f = lordFixture({ land: LAND });
      warn(f);
      f.state.field.solids = solids;
      const body = lordBody(f);
      const places: Vec[] = [];
      until(f, () => {
        places.push({ x: body.pos.x, y: body.pos.y });
        return f.state.boss!.stage === 'fight';
      }, 'the ring locks');
      return { f, places };
    };
    // His walk measured first on a field with no prop: where he stands on the tick of the lock and on the tick before it.
    const bare = walk([]);
    const last = bare.places[bare.places.length - 1]!;
    const prev = bare.places[bare.places.length - 2]!;
    const step = Math.hypot(last.x - prev.x, last.y - prev.y);
    // The ground made: on the tick of the lock he still walks.
    expect(step).toBeGreaterThan(0);
    const r = lordBody(bare.f).radius;
    const small = bare.f.data.number('prop_small_radius_L');
    // The prop: straight on from his last step, its edge half that step inside his body's edge at the lock. The half is the test's own share.
    const reach = r + small - step / 2;
    const prop: Solid = { id: 1, class: 'small', shape: solidCircle(last.x + ((last.x - prev.x) / step) * reach, last.y + ((last.y - prev.y) / step) * reach, small) };
    // The ground made: under his body on the tick of the lock, and on no tick of the walk before it.
    expect(solidGap(prop.shape, last.x, last.y, r)).toBeLessThan(0);
    for (const p of bare.places.slice(0, -1)) expect(solidGap(prop.shape, p.x, p.y, r)).toBeGreaterThan(0);
    const { f, places } = walk([prop]);
    // The ground made: the prop did not turn his walk.
    expect(places).toEqual(bare.places);
    const own = lordOwn(f.state.boss!);
    expect(f.state.field.solids!.map((s) => [s.id, s.clearedAt])).toEqual([[1, f.state.clock.tick]]);
    expect(own.propsClearedOnWay).toBe(0);
    expect(own.propsCleared).toBe(1);
  });
});

describe('his marks\' ends at a gate (frame.ts, lordDamage; the contract\'s events.ts, hazardEnded: "a hazard is over: a shot ended, hit or missed")', () => {
  /**
   * A danger mark of a card that hurts, laid by the frame's own tool; struck on the rider or not; then the blow
   * that brings him to the gate, on that same tick: the ends that blow says.
   */
  function gated(struck: boolean): { ends: { attack: string; hit: boolean }[]; attack: string; step: string } {
    const h = hand();
    const hurts = Object.values(h.c.lord.cards).find((card) => card.cls !== null)!;
    const mark = lay(h.c, hurts, under(h.c), h.strikeAt, STRIKE_TICKS);
    // The word the rider's own step leaves on a mark that landed (types.ts, Hazard.phase), before the weapons' step of the tick.
    if (struck) mark.phase = SPENT;
    const from = events(h.f, 'hazardEnded').length;
    toGate(h.f);
    return { ends: events(h.f, 'hazardEnded').slice(from).map((e) => ({ attack: e.attack, hit: e.hit })), attack: mark.attack, step: h.c.own.step };
  }

  it('a mark of his that struck the rider, cleared at the gate a blow brings on that tick, says its end as a hit; the same mark not struck says its end as no hit', () => {
    const struck = gated(true);
    const missed = gated(false);
    // The ground made: the blow brought the gate, and his marks went with it.
    expect([struck.step, missed.step]).toEqual(['break', 'break']);
    expect(struck.ends).toEqual([{ attack: struck.attack, hit: true }]);
    expect(missed.ends).toEqual([{ attack: missed.attack, hit: false }]);
  });
});

describe('a Rise again while he walks in (frame.ts, restLord; ENEMIES-lords.md l.27: "During the 3.0 s entrance ... At the end lock")', () => {
  /**
   * His entrance from the warning to the ring's lock, with a Rise again some ticks in or with none: the door
   * `rest` as the rider calls it after a Rise (src/sim/rider/index.ts), with the data's own rest. Gives his bag
   * right after the call, the ticks from there to the lock, and his bag at the lock.
   */
  function entrance(rises: boolean): { after: unknown; ticks: number; locked: unknown } {
    const f = lordFixture({ land: LAND });
    warn(f);
    // Some ticks into the warning: a count of the test's own.
    for (let i = 0; i < TELL_TICKS; i++) tick(f);
    // The ground made: he walks in still.
    expect(f.state.boss!.stage).toBe('warning');
    if (rises) f.modules.boss.rest?.(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    const after = structuredClone(lordOwn(f.state.boss!));
    const ticks = until(f, () => f.state.boss!.stage === 'fight', 'the ring locks');
    return { after, ticks, locked: structuredClone(lordOwn(f.state.boss!)) };
  }

  it('poses no rest: his bag stands as on the ride with no Rise, the entrance runs whole and the ring locks on the same tick in the same state', () => {
    const plain = entrance(false);
    const risen = entrance(true);
    // The ground made: the lock came some ticks after the call.
    expect(plain.ticks).toBeGreaterThan(0);
    expect(risen.after).toEqual(plain.after);
    expect(risen.ticks).toBe(plain.ticks);
    expect(risen.locked).toEqual(plain.locked);
  });
});

describe('a Rise again inside his fight (frame.ts, restLord; ENEMIES-lords.md l.43: "pose the lord harmlessly at rest for 2.0 s")', () => {
  /** The door `rest` as the rider calls it after a Rise (src/sim/rider/index.ts), with the data's own rest: the tick of the Rise and the ticks of the rest. */
  function rise(f: LordFixture): { risen: number; restTicks: number } {
    const rest = f.data.number('revive_boss_rest_s');
    f.modules.boss.rest?.(f.state, f.ctx, rest);
    // The ground made: he rests.
    expect(lordOwn(f.state.boss!).step).toBe('rest');
    return { risen: f.state.clock.tick, restTicks: f.ctx.ticks(rest) };
  }
  /** A speed the test counts as none on an axis (the dust of a sum of floats): a width of the test's own, no number of the game. */
  const DUST = 1e-6;

  it('his body says the rest from the tick of the Rise to its end (frame.ts, showsAct: "`since` is the first tick of the step now running and `until` the tick it ends"), not from the tick the card he was in began its tell', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    const own = lordOwn(f.state.boss!);
    until(f, () => own.step === 'tell' && own.from < f.state.clock.tick, 'a tell that began on a tick before this one');
    const began = own.from;
    const { risen, restTicks } = rise(f);
    // The ground made: the two ticks are told apart.
    expect(began).toBeLessThan(risen);
    expect([body.act!.since, body.act!.until]).toEqual([risen, risen + restTicks]);
  });

  it('a Rise on a tick that moved him on both axes leaves his body with no speed on either', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    const ring = f.state.boss!.ring!;
    // The knight is put as far from him as he stood, on a line askew to both axes, inside the ring by his body's width: he walks up askew.
    const away = Math.hypot(f.state.rider.pos.x - body.pos.x, f.state.rider.pos.y - body.pos.y);
    const askew = [1, -1].flatMap((sx) => [1, -1].map((sy) => ({ x: body.pos.x + sx * away * Math.SQRT1_2, y: body.pos.y + sy * away * Math.SQRT1_2 })));
    const spot = askew.find((p) => Math.hypot(p.x - ring.x, p.y - ring.y) < ring.r - body.radius);
    if (!spot) throw new Error('no place askew of him lies inside the ring');
    rideTo(f, spot);
    until(f, () => Math.abs(body.vel.x) > DUST && Math.abs(body.vel.y) > DUST, 'a tick that moved him on both axes');
    rise(f);
    expect([Math.abs(body.vel.x), Math.abs(body.vel.y)]).toEqual([0, 0]);
  });
});

describe('a hit of nothing, and of less than nothing, on a lord in his fight (frame.ts, damageLord, the word `hit.amount <= 0` of its guard; ENEMIES-lords.md l.38, of his health between the gates: "No refill or bypass")', () => {
  /** Amounts of the test's own, no numbers of the game: a hit of something, of nothing, and of less than nothing. */
  const SOMETHING = 1;
  const NOTHING = 0;
  const UNDER_NOTHING = -1;

  it.each([NOTHING, UNDER_NOTHING])('a hit of %d handed in at the module\'s door deals nothing: he is not killed, his health stands as it was, and no hit is said', (amount) => {
    // Nothing of the state is set by hand: the fixture's lord, ridden to the lock of his ring, and the hits
    // handed in at the door (helpers.ts, hit: boss.damage).
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    // The ground made: he can be hit on this tick, so the hit of something lands and is said, and his health
    // stands under his whole health, where a hit of less than nothing would have room to raise it.
    const before = events(f, 'enemyHit').length;
    expect(hit(f, SOMETHING).dealt).toBeGreaterThan(0);
    expect(events(f, 'enemyHit').length).toBe(before + 1);
    const health = body.hp;
    expect(health).toBeLessThan(body.maxHp);
    expect(hit(f, amount)).toEqual({ dealt: 0, killed: false });
    expect(body.hp).toBe(health);
    // PICK (ENEMIES-lords.md l.38 is silent on a hit of nothing or of less; frame.ts, emitHit: "The event of a
    // hit that lowered the lord's health"): a hit that deals him nothing says no hit, as built. To undo: this
    // one line.
    expect(events(f, 'enemyHit').length).toBe(before + 1);
  });
});
