// A mark that outlives its card into the named Hit follow-up (game-plan/ENEMIES-lords.md l.33: "Only the named
// Hit follow-up can start while a warning-marked area from the previous card remains live ... Recheck LR29 at
// the follow-up lock against the full current mark and revised rider position. If no safe layout exists, wait
// for the old area to expire, then try the plain fallback once"), as the frame keeps it (frame.ts hold), on a
// lord of plain cards made here for the test: the first card of his loop keeps its mark, the second is the
// follow-up. The lords' own follow-ups (D6 to D4 ...) are tested with their cards.
// No number of the game is typed here: every time is a share of the kit's own.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Shape, Vec } from '../../../../src/sim/contract/index';
import { followedBy, heldMarks, hold, laid, lay, lordOf, lordOwn, lordRest, registerLord } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, Lord, LordCard } from '../../../../src/sim/boss/lords/frame';
import { lordKit, lordSection } from '../../../../src/sim/boss/lords/index';
import { enter, events, hazards, lordBody, lordFixture, own, rideTo, tick, toGate, until, untilStep } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 4;
const probe = lordFixture({ land: LAND });
const section = lordSection(probe.data, LAND);
const [KEEPER, FOLLOW] = section.order[0]!;
const k = lordKit(probe.data, LAND);

/** What the test asks of the keeper's card this time. */
const ask = {
  /** The ticks its marks stay past its strike. */
  linger: 0,
  /** True: the kept mark grows over the whole ring at the strike's end (no way out beside it). */
  grow: false,
  /** How many marks it lays and keeps. */
  marks: 1,
  keep: 1,
};

/** The places of the keeper's marks: on the ring's cross line, a way from the middle. */
function spots(c: CardCtx): Vec[] {
  const ring = c.fight.ring!;
  return [{ x: ring.x - ring.r / 2, y: ring.y }, { x: ring.x + ring.r / 2, y: ring.y }].slice(0, ask.marks);
}

registerLord(LAND, (_ctx, sec, kit): Lord => {
  const cards: Record<string, LordCard> = {};
  const plain = (code: string): LordCard => ({
    code, name: sec.cardHeading[code]!, cls: 'Hit', tellS: kit.approachS, recoveryS: kit.restS, openS: null, call: false,
    ready: () => true,
    tell: () => 1,
    strike: () => undefined,
  });
  for (const code of Object.keys(sec.cardHeading)) cards[code] = plain(code);
  cards[KEEPER] = {
    ...plain(KEEPER),
    tell(c, strikeAt) {
      const of = c.ctx.ticks(kit.restS);
      for (const p of spots(c)) lay(c, this, { kind: 'circle', x: p.x, y: p.y, r: kit.riderBodyR }, strikeAt, of);
      return of;
    },
    strike(c, t, of) {
      for (const h of laid(c)) h.phase = 'live';
      if (t !== of - 1) return;
      const ring = c.fight.ring!;
      const whole: Shape = { kind: 'circle', x: ring.x, y: ring.y, r: ring.r + ring.r };
      for (const h of laid(c).slice(0, ask.keep)) {
        if (ask.grow) h.shape = whole;
        hold(c, h, c.state.clock.tick + 1 + ask.linger);
      }
    },
  };
  cards[FOLLOW] = {
    ...plain(FOLLOW),
    tell(c, strikeAt) {
      const of = c.ctx.ticks(kit.restS);
      const at = c.state.rider.pos;
      lay(c, this, { kind: 'circle', x: at.x, y: at.y, r: kit.riderBodyR }, strikeAt, of);
      return of;
    },
    strike(c) {
      for (const h of laid(c)) h.phase = 'live';
    },
  };
  return { section: sec, cards, helpers: null };
});

/** The ticks from the keeper's strike end to the follow-up's lock: its recovery and the rest. */
function gap(f: LordFixture): number {
  return f.ctx.ticks(k.restS) + f.ctx.ticks(k.restS);
}

/** The rider well clear of every mark of the test: below the ring's middle. */
function aside(f: LordFixture): void {
  const ring = f.state.boss!.ring!;
  rideTo(f, { x: ring.x, y: ring.y + ring.r / 2 });
}

/** Enter, and run to the keeper's strike end (the first tick of its recovery). */
function kept(f: LordFixture): void {
  enter(f);
  aside(f);
  untilStep(f, 'recovery', KEEPER);
}

beforeEach(() => {
  ask.linger = 0;
  ask.grow = false;
  ask.marks = 1;
  ask.keep = 1;
});

describe('a mark kept past its card (l.33)', () => {
  it('the test stands on the plan: the first card of the loop is followed by another, which the fallback need not be', () => {
    expect(KEEPER).not.toBe(FOLLOW);
    const f = lordFixture({ land: LAND });
    enter(f);
    const fight = f.state.boss!;
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body: lordBody(f), kit: k, lord: lordOf(f.ctx, LAND) };
    expect(own(f)).toMatchObject({ card: KEEPER, slot: 0 });
    expect(followedBy(c)).toBe(FOLLOW);
    // After the loop's last slot comes its first.
    own(f).slot = section.order[0]!.length - 1;
    expect(followedBy(c)).toBe(KEEPER);
    own(f).slot = 0;
  });

  it('a mark that is not kept ends with its strike', () => {
    ask.keep = 0;
    const f = lordFixture({ land: LAND });
    kept(f);
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).held).toHaveLength(0);
  });

  it('stays live through the recovery, the rest and into the follow-up\'s tell, and drains at its tick', () => {
    const f = lordFixture({ land: LAND });
    ask.linger = gap(f) + f.ctx.ticks(k.approachS) / 2;
    kept(f);
    const drain = f.state.clock.tick + ask.linger;
    // The number of its cast goes with it (beats.ts, one hit a cast): a whole number, the mark's own group.
    expect(Number.isInteger(hazards(f)[0]!.group)).toBe(true);
    expect(own(f).held).toEqual([{ id: hazards(f)[0]!.id, card: KEEPER, until: drain, cast: hazards(f)[0]!.group }]);
    const steps = new Set<string>();
    until(f, () => {
      if (f.state.clock.tick >= drain) return true;
      steps.add(`${own(f).card} ${own(f).step}`);
      expect(hazards(f).filter((h) => h.phase === 'live').map((h) => h.attack)).toEqual([section.cardHeading[KEEPER]]);
      return false;
    }, 'the drain');
    expect([...steps]).toEqual([`${KEEPER} recovery`, `${KEEPER} rest`, `${FOLLOW} tell`]);
    // The follow-up was told beside it (two marks stood), not a fallback; and the old mark is gone at its tick.
    expect(own(f)).toMatchObject({ step: 'tell', card: FOLLOW, slot: 1, fallback: false });
    expect(hazards(f).map((h) => h.attack)).toEqual([section.cardHeading[FOLLOW]]);
    expect(own(f).held).toHaveLength(0);
    expect(events(f, 'riderHit')).toHaveLength(0);
  });

  it('hurts a rider who rides into it after the strike, once, and is gone', () => {
    const f = lordFixture({ land: LAND, rider: true });
    ask.linger = gap(f);
    kept(f);
    const mark = hazards(f)[0]!.shape as { x: number; y: number };
    untilStep(f, 'rest', KEEPER);
    rideTo(f, { x: mark.x, y: mark.y });
    tick(f);
    expect(events(f, 'riderHit')).toMatchObject([{ attack: section.cardHeading[KEEPER], class: 'Hit' }]);
    tick(f);
    expect(own(f).landedAt).toBe(f.state.clock.tick);
    expect(own(f).held).toHaveLength(0);
    expect(hazards(f)).toHaveLength(0);
  });

  it('the one damage event of its card holds: a landing of a kept mark ends its kept fellow', () => {
    const f = lordFixture({ land: LAND, rider: true });
    ask.linger = gap(f);
    ask.marks = 2;
    ask.keep = 2;
    kept(f);
    expect(own(f).held).toHaveLength(2);
    const mark = hazards(f)[0]!.shape as { x: number; y: number };
    rideTo(f, { x: mark.x, y: mark.y });
    tick(f);
    tick(f);
    expect(events(f, 'riderHit')).toHaveLength(1);
    expect(own(f).held).toHaveLength(0);
    expect(hazards(f)).toHaveLength(0);
  });

  it('a landing in the strike ends the fellow before it is kept', () => {
    const f = lordFixture({ land: LAND, rider: true });
    ask.linger = gap(f);
    ask.marks = 2;
    ask.keep = 2;
    enter(f);
    aside(f);
    untilStep(f, 'strike', KEEPER);
    const mark = hazards(f)[0]!.shape as { x: number; y: number };
    rideTo(f, { x: mark.x, y: mark.y });
    untilStep(f, 'recovery', KEEPER);
    expect(events(f, 'riderHit')).toHaveLength(1);
    expect(own(f).held).toHaveLength(0);
    expect(hazards(f)).toHaveLength(0);
  });

  it('with no way out beside it at the follow-up\'s lock he waits for it to drain, then tells the plain fallback once', () => {
    const f = lordFixture({ land: LAND });
    ask.grow = true;
    ask.linger = gap(f) + f.ctx.ticks(k.approachS);
    kept(f);
    const drain = f.state.clock.tick + ask.linger;
    untilStep(f, 'wait');
    expect(f.state.clock.tick).toBe(drain - f.ctx.ticks(k.approachS));
    expect(own(f)).toMatchObject({ card: section.fallback, fallback: true, slot: 1, until: drain });
    // Nothing of the follow-up is laid: the old mark alone stands, to its tick.
    until(f, () => {
      if (own(f).step !== 'wait') return true;
      expect(hazards(f).map((h) => h.attack)).toEqual([section.cardHeading[KEEPER]]);
      return false;
    }, 'the wait ends');
    expect(f.state.clock.tick).toBe(drain);
    expect(own(f)).toMatchObject({ step: 'tell', card: section.fallback, fallback: true, slot: 1 });
    expect(own(f).held).toHaveLength(0);
    // The slot is consumed: the loop goes on with the slot after it.
    untilStep(f, 'tell', section.order[0]![2]);
    expect(own(f)).toMatchObject({ slot: 2, fallback: false });
  });

  it('its beats (contract 3: attackBeat, hazardEnded): kept, it says no end at its card\'s end; a follow-up laid and given up at its lock says nothing; the kept mark says its end once, when it drains', () => {
    const f = lordFixture({ land: LAND });
    ask.grow = true;
    ask.linger = gap(f) + f.ctx.ticks(k.approachS);
    kept(f);
    const said = (from: number): string[] => f.ctx.events.slice(from).flatMap((e) => (e.type === 'attackBeat' ? [`${e.attack}: ${e.beat}${e.hazard === -1 ? '' : ', a mark'}`] : e.type === 'hazardEnded' ? [`${e.attack}: ended, ${e.hit ? 'hit' : 'not hit'}`] : []));
    const keeper = section.cardHeading[KEEPER]!;
    // The keeper's card: its mark's tell and strike, its recovery; the mark is kept, so no end of it yet.
    expect(said(0)).toEqual([`${keeper}: tell, a mark`, `${keeper}: strike, a mark`, `${keeper}: recovery`]);
    const from = f.ctx.events.length;
    untilStep(f, 'wait');
    // The follow-up laid its mark at its lock and the way-out check took it back on that tick.
    expect(said(from)).toEqual([]);
    until(f, () => own(f).step !== 'wait', 'the wait ends');
    // The old mark drains and the plain fallback tells on the same tick. On this lord of the test the
    // fallback is a card that lays a mark when it is the follow-up's own; a plain one lays none.
    const fallback = section.fallback === FOLLOW ? [`${section.cardHeading[FOLLOW]!}: tell, a mark`] : [];
    expect(said(from)).toEqual([`${keeper}: ended, not hit`, ...fallback]);
  });

  it('a gate ends it', () => {
    const f = lordFixture({ land: LAND });
    ask.linger = gap(f);
    kept(f);
    expect(hazards(f)).toHaveLength(1);
    toGate(f);
    expect(own(f).step).toBe('break');
    expect(own(f).held).toHaveLength(0);
    expect(hazards(f)).toHaveLength(0);
  });

  it('a Rise again ends it', () => {
    const f = lordFixture({ land: LAND });
    ask.linger = gap(f);
    kept(f);
    lordRest(f.state, f.ctx, k.breakS);
    expect(own(f).held).toHaveLength(0);
    expect(hazards(f)).toHaveLength(0);
    expect(heldOf(f)).toHaveLength(0);
  });
});

function heldOf(f: LordFixture): unknown[] {
  const fight = f.state.boss!;
  return heldMarks({ state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body: lordBody(f), kit: k, lord: lordOf(f.ctx, LAND) });
}
