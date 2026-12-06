// THE PLAYER OF THE LEVEL UP MOMENT (kit/addenda/037, rules 9, 10, 12 and 13; the ONE MAIL of its rule 10; the
// lead's word of Dec 6, 2026, 12:21 AM MT; RED FIRST): the one thing the app holds through a hand, ridden page
// step by page step through every branch of its door: the entrance and its gate, Reduce Motion, the stick kept
// through a hold, Pause and the freeze, the choice held before its pick, a Skip, the page
// gone out of sight, a chain, a Reroll, a Banish and its refill, the Hold, a stored ride, a ride restored.
//
// HOW IT IS HELD. No length is typed: the lengths are GIVEN to the player (./lengths.ts: shapes built of two
// lengths the data holds today, in whole steps), and each expectation is counted from the lengths given. The
// rules are a model of what the door is told of (./model.ts), stepped only where the player does not hold.
// A card is sealed: a read into one stops the test, so no size and no content of a card is read by the moment.
import { describe, expect, it, vi } from 'vitest';
import { asked, atRest, holds, shareOf, shown, start } from '../../../src/app/hand-moment/index';
import type { Cause, Moment, MomentData, Seen } from '../../../src/app/hand-moment/index';
import { settingNumber } from '../../../src/data/index';
import type { InputBody } from '../../../src/sim/contract/index';
import { GUARD, SHAPES, countsOf } from './lengths';
import type { Shape } from './lengths';
import { pageStep, rules, rulesStep, sealed, seenOf } from './model';
import type { Card, Page, Rules, Went } from './model';
import { READS_MOMENT_DATA_MS } from './patience';

vi.setConfig({ testTimeout: READS_MOMENT_DATA_MS });

/** The cards a hand offers: the setting `hand_size`. */
const DEALT = settingNumber('hand_size');
const FIRST = 0;
const LAST = DEALT - 1;

const pick = (position: number): InputBody => ({ type: 'pick', position });
const skip = (): InputBody => ({ type: 'skip' });
const reroll = (): InputBody => ({ type: 'reroll' });
const holdCard = (position: number): InputBody => ({ type: 'hold', position });
const banish = (position: number): InputBody => ({ type: 'banish', position });
const confirm = (): InputBody => ({ type: 'confirm' });
const cancel = (): InputBody => ({ type: 'cancel' });
const pause = (): InputBody => ({ type: 'pause' });
const resume = (): InputBody => ({ type: 'resume' });
const freeze = (): InputBody => ({ type: 'freeze' });
const thaw = (): InputBody => ({ type: 'thaw' });
/** A stick at rest: each is a body of its own, told by its place in memory. */
const stick = (): InputBody => ({ type: 'steer', x: 0, y: 0 });
/** A body that is no press of the hand and no stick. */
const option = (): InputBody => ({ type: 'options', quickChests: false });
const HAND_TYPES = ['pick', 'skip', 'reroll', 'hold', 'banish', 'confirm', 'cancel'];
const ofHand = (body: InputBody): boolean => HAND_TYPES.includes(body.type);

/** The same things in the same order, each told by its place in memory (a card is sealed, a stick is like every stick). */
function expectSame(got: readonly unknown[], want: readonly unknown[]): void {
  expect(got.length).toBe(want.length);
  for (const [at, one] of want.entries()) expect(got[at] === one, `place ${at}`).toBe(true);
}

/** A frame's moment without its count since the hand's first step: that count has its own tests below. */
const bare = (moment: Moment<Card> | null): object | null => (moment === null ? null : Object.fromEntries(Object.entries(moment).filter(([key]) => key !== 'since')));
/** The count since the hand's first step that a frame carries; a frame of no hand carries none. */
const sinceOf = (went: Went): number | null => (went.moment === null ? null : went.moment.since);

/** A moment that carries cards, held part by part: the cards by their place in memory. */
function expectCarries(moment: Moment<Card> | null, want: { name: 'swap' | 'choice'; step: number; steps: number; by: Cause; chosen: number | null }, cards: readonly Card[]): void {
  if (moment === null || moment.name !== want.name) throw new Error(`The frame is ${moment === null ? 'no moment' : moment.name}, not ${want.name}`);
  if (moment.name !== 'swap' && moment.name !== 'choice') throw new Error('unreachable');
  expect({ step: moment.step, steps: moment.steps, by: moment.by, chosen: moment.chosen }).toEqual({ step: want.step, steps: want.steps, by: want.by, chosen: want.chosen });
  expectSame(moment.cards, cards);
}

const pageOf = (s: Shape, over: Partial<Rules> = {}, flags: Partial<Pick<Page, 'reduceMotion' | 'stored'>> = {}): Page =>
  ({ data: s.data, rules: rules(DEALT, over), player: start(), went: [], reduceMotion: false, stored: false, ...flags });

/** The step a level is gained on: the hand opens at its end. Its frame is the part's step 0. */
const gain = (page: Page, levels = 1): Went => pageStep(page, [], levels);

/** The open hand of the model. */
function handOf(page: Page): NonNullable<Rules['hand']> {
  if (page.rules.hand === null) throw new Error('No hand is open');
  return page.rules.hand;
}

/** Steps on, telling nothing, until the gate stood open; gives the askings it took. */
function toOpen(page: Page, limit: number): Went[] {
  const went: Went[] = [];
  for (;;) {
    if (went.length > limit) throw new Error(`The gate did not open in ${limit} steps`);
    const one = pageStep(page);
    went.push(one);
    if (one.answer.open) return went;
  }
}

describe.each(SHAPES)('the player of the Level Up moment, $word', (s) => {
  const c = s.steps;
  /** No part is longer than every length together and two guards. */
  const LIMIT = c.opens + c.calm + c.choice + c.swap + c.settle + c.guard + c.guard;
  const lengthOf = (calm: boolean): number => (calm ? c.calm : c.opens);
  const entranceMoment = (step: number, calm = false): object => (step < lengthOf(calm) ? { name: 'entrance', step, steps: lengthOf(calm) } : { name: 'rest' });
  const CHAIN = c.swap + c.settle;
  /** The frame of a swap's step that carries no cards: the new cards standing, or the hand at rest. */
  const settleMoment = (step: number): object => (step < CHAIN ? { name: 'settle', step: step - c.swap, steps: c.settle } : { name: 'rest' });

  /** A page with its first hand open and its gate open, nothing told. */
  function rested(over: Partial<Rules> = {}, levels = 1): Page {
    const page = pageOf(s, over);
    gain(page, levels);
    toOpen(page, LIMIT);
    return page;
  }

  /** After a step that changed the cards with the hand open: the swap, the settle and the gate, step by step. */
  function expectSwapOn(page: Page, first: Went, old: readonly Card[], by: Cause, chosen: number | null, world: number): void {
    if (c.swap > 0) expectCarries(first.moment, { name: 'swap', step: 0, steps: c.swap, by, chosen }, old);
    else expect(bare(first.moment)).toEqual(settleMoment(0));
    const length = Math.max(CHAIN, c.guard), held = Math.max(0, CHAIN - c.guard);
    for (let k = 1; k <= length; k++) {
      const went = pageStep(page);
      expect(went.answer.open, `asking ${k}`).toBe(k === length);
      expect(went.answer.hold, `asking ${k}`).toBe(k <= held);
      if (k < c.swap) expectCarries(went.moment, { name: 'swap', step: k, steps: c.swap, by, chosen }, old);
      else expect(bare(went.moment), `asking ${k}`).toEqual(settleMoment(k));
    }
    expect(page.rules.worldTicks).toBe(world);
    expect(holds(s.data, false).swap).toBe(held);
  }

  it('is given the steps the shape says', () => {
    expect(countsOf(s.data)).toEqual(c);
    expect(c.guard).toBe(GUARD);
  });

  describe.each([{ word: 'moving', calm: false }, { word: 'under Reduce Motion', calm: true }])('the entrance, $word', ({ calm }) => {
    const length = lengthOf(calm);
    const whole = Math.max(length, c.guard);
    const held = Math.max(0, length - c.guard);

    it('holds the rules for its length less the guard, lets the guard run, and opens the gate on the step both are done', () => {
      const page = pageOf(s, {}, { reduceMotion: calm });
      const first = gain(page);
      expect(first.answer.hold).toBe(false);
      expect(bare(first.moment)).toEqual(entranceMoment(0, calm));
      const world = page.rules.worldTicks;
      const from = handOf(page).inputFrom;
      for (let k = 1; k <= whole; k++) {
        const went = pageStep(page);
        expect(went.answer.open, `asking ${k}`).toBe(k === whole);
        expect(went.answer.hold, `asking ${k}`).toBe(k <= held);
        expect(went.gateAfter - went.gateBefore, `asking ${k}`).toBe(k <= held ? 0 : 1);
        expect(bare(went.moment), `asking ${k}`).toEqual(entranceMoment(k, calm));
        if (went.answer.open) expect(went.gateBefore).toBeGreaterThanOrEqual(from);
      }
      expect(page.rules.worldTicks).toBe(world);
      expect(holds(s.data, calm).entrance).toBe(held);
      expect(handOf(page).handNo).toBe(page.rules.handsShown);
    });

    it('hears no press of the hand before the gate opens, and hears the press told on the step it opens', () => {
      const presses = [() => pick(LAST), skip, reroll, () => holdCard(FIRST), () => banish(FIRST), confirm, cancel];
      const page = pageOf(s, { rerolls: DEALT }, { reduceMotion: calm });
      gain(page);
      const op = handOf(page).op;
      for (let k = 1; k < whole; k++) {
        const press = presses[k % presses.length]!();
        const went = pageStep(page, [press]);
        expect(went.answer.open, `asking ${k}`).toBe(false);
        expect(went.answer.send, `asking ${k}`).toEqual([]);
      }
      expect(page.rules.log).toEqual([]);
      expect(handOf(page)).toMatchObject({ handNo: page.rules.handsShown, op, banishAsk: null });
      const heard = reroll();
      const last = pageStep(page, [heard]);
      expect(last.answer.open).toBe(true);
      expectSame(last.answer.send, [heard]);
      expect(handOf(page).op).toBeGreaterThan(op);
    });

    it('keeps the stick through the hold and sends it in the order told on the first step not held', () => {
      const page = pageOf(s, {}, { reduceMotion: calm });
      gain(page);
      const told: InputBody[] = [];
      for (let k = 1; k <= whole; k++) {
        const one = stick();
        told.push(one);
        const went = pageStep(page, [one]);
        if (went.answer.hold) expect(went.answer.send).toEqual([]);
        if (k === held + 1) expectSame(went.answer.send, told);
      }
      expectSame(page.rules.log.map((entry) => entry.body), told);
    });
  });

  it('reads Reduce Motion as it stands on each step: turned on in mid entrance, the calm length holds from there', () => {
    const page = pageOf(s);
    gain(page);
    const from = handOf(page).inputFrom;
    pageStep(page);
    page.reduceMotion = true;
    let k = 1;
    for (;;) {
      k += 1;
      if (k > LIMIT) throw new Error('The gate did not open');
      const went = pageStep(page);
      expect(went.answer.open, `asking ${k}`).toBe(k >= c.calm && went.gateBefore >= from);
      expect(bare(went.moment), `asking ${k}`).toEqual(entranceMoment(k, true));
      if (went.answer.open) break;
    }
  });

  it('lets a body that is no press and no stick through at once: the step is not held, and it counts', () => {
    const page = pageOf(s);
    gain(page);
    const from = handOf(page).inputFrom;
    const kept = stick(), through = option();
    const went = pageStep(page, [kept, through]);
    expect(went.answer.hold).toBe(false);
    expectSame(went.answer.send, [kept, through]);
    expect(bare(went.moment)).toEqual(entranceMoment(1));
    const rest = toOpen(page, LIMIT);
    const opened = rest[rest.length - 1]!;
    expect(rest.length + 1).toBeLessThanOrEqual(Math.max(c.opens, c.guard));
    expect(rest.length + 1).toBeGreaterThanOrEqual(c.opens);
    expect(opened.gateBefore).toBeGreaterThanOrEqual(from);
  });

  it('lets Pause through the entrance; the count stands while Pause stands, and no press is heard under it', () => {
    const page = pageOf(s, { rerolls: DEALT });
    gain(page);
    const op = handOf(page).op;
    const paused = pause();
    const first = pageStep(page, [paused]);
    expect(first.answer.hold).toBe(false);
    expectSame(first.answer.send, [paused]);
    expect(page.rules.pause).toBe(true);
    expect(bare(first.moment)).toEqual(entranceMoment(1));
    // Under Pause the guard runs out: the gate's clock counts every step of the rules.
    for (let n = 0; n <= c.guard; n++) {
      const went = pageStep(page, [reroll()]);
      expect(went.answer).toMatchObject({ hold: false, open: false, send: [] });
      expect(bare(went.moment)).toEqual(entranceMoment(1));
    }
    const resumed = resume();
    const back = pageStep(page, [resumed]);
    expectSame(back.answer.send, [resumed]);
    expect(back.answer).toMatchObject({ hold: false, open: false });
    expect(page.rules.pause).toBe(false);
    expect(bare(back.moment)).toEqual(entranceMoment(1));
    // The count goes on where it stood: the asking after Pause's own is the second of the entrance.
    let k = 1;
    for (;;) {
      k += 1;
      if (k > LIMIT) throw new Error('The gate did not open');
      const went = pageStep(page);
      expect(went.answer.open, `asking ${k}`).toBe(k >= c.opens);
      expect(bare(went.moment), `asking ${k}`).toEqual(entranceMoment(k));
      if (went.answer.open) break;
    }
    expect(handOf(page).op).toBe(op);
  });

  describe.each([
    { word: 'a pick', press: () => pick(LAST), by: 'pick' as const, chosen: LAST as number | null },
    { word: 'a Skip', press: skip, by: 'skip' as const, chosen: null },
  ])('the choice, $word', ({ press, by, chosen }) => {
    it('holds the rules BEFORE the press is sent, for the choice, and the ride goes on on the step it is sent', () => {
      const page = rested();
      const cards = handOf(page).cards;
      const world = page.rules.worldTicks;
      const pressed = press();
      const first = pageStep(page, [pressed]);
      expect(first.answer.open).toBe(true);
      if (c.choice > 0) {
        expect(first.answer).toMatchObject({ hold: true, send: [] });
        expectCarries(first.moment, { name: 'choice', step: 0, steps: c.choice, by, chosen }, cards);
        for (let k = 1; k < c.choice; k++) {
          const went = pageStep(page);
          expect(went.answer).toMatchObject({ hold: true, send: [], open: false });
          expectCarries(went.moment, { name: 'choice', step: k, steps: c.choice, by, chosen }, cards);
        }
        expect(page.rules.log).toEqual([]);
        expect(page.rules.worldTicks).toBe(world);
      }
      const last = c.choice > 0 ? pageStep(page) : first;
      expect(last.answer.hold).toBe(false);
      expectSame(last.answer.send, [pressed]);
      expect(last.moment).toBeNull();
      expect(page.rules.hand).toBeNull();
      expect(page.rules.closed).toMatchObject([{ handNo: page.rules.handsShown, by, position: chosen }]);
      expect(last.worldAfter).toBe(world + 1);
      expect(page.went.filter((went) => went.moment !== null && went.moment.name === 'choice').length).toBe(c.choice);
      expect(holds(s.data, false).choice).toBe(c.choice);
    });

    it('takes no other press and no Pause while the choice plays', () => {
      const page = rested({ rerolls: DEALT });
      const pressed = press();
      pageStep(page, [pressed]);
      const others = [() => pick(FIRST), reroll, pause, skip, () => banish(FIRST), resume, confirm];
      for (let k = 1; k < c.choice; k++) pageStep(page, [others[k % others.length]!()]);
      if (c.choice > 0) pageStep(page, [others[0]!()]);
      expectSame(page.rules.log.map((entry) => entry.body), [pressed]);
      expect(page.rules.pause).toBe(false);
      expect(page.rules.closed).toMatchObject([{ by, position: chosen }]);
    });

    it('keeps the stick of its hold and sends all in the order told', () => {
      const page = rested();
      const told: InputBody[] = [stick(), press(), stick()];
      pageStep(page, told);
      for (let k = 1; k <= c.choice; k++) {
        const one = stick();
        told.push(one);
        pageStep(page, [one]);
      }
      expectSame(page.rules.log.map((entry) => entry.body), told);
      const ticks = new Set(page.rules.log.map((entry) => entry.tick));
      expect(ticks.size).toBe(1);
    });

    it.each(['background', 'focusLost'] as const)('ends there where the page goes out of sight (%s): the press, then the Pause, and no step of the field (PICK P3)', (type) => {
      const leaving: InputBody = { type };
      // On the press's own step.
      const at = rested();
      const world = at.rules.worldTicks;
      const told = [press(), leaving];
      const one = pageStep(at, told);
      expect(one.answer.hold).toBe(false);
      expectSame(one.answer.send, told);
      expect(one.moment).toBeNull();
      expect(at.rules).toMatchObject({ hand: null, pause: true, worldTicks: world });
      // In the hold, where the choice holds a step after the press's own.
      if (c.choice <= 1) return;
      const page = rested();
      const pressed = press();
      pageStep(page, [pressed]);
      const went = pageStep(page, [leaving]);
      expect(went.answer.hold).toBe(false);
      expectSame(went.answer.send, [pressed, leaving]);
      expect(went.moment).toBeNull();
      expect(page.rules).toMatchObject({ hand: null, pause: true, worldTicks: world });
      const back = resume();
      const after = pageStep(page, [back]);
      expect(after.answer.hold).toBe(false);
      expectSame(after.answer.send, [back]);
      expect(after.moment).toBeNull();
    });

    it('lets the freeze through its hold; the count stands under it and the press stays kept', () => {
      if (c.choice <= 1) return;
      const page = rested();
      const cards = handOf(page).cards;
      const world = page.rules.worldTicks;
      const pressed = press();
      pageStep(page, [pressed]);
      const frozen = freeze();
      const went = pageStep(page, [frozen]);
      expect(went.answer.hold).toBe(false);
      expectSame(went.answer.send, [frozen]);
      expect(page.rules.frozen).toBe(true);
      expectCarries(went.moment, { name: 'choice', step: 1, steps: c.choice, by, chosen }, cards);
      for (let n = 0; n < c.guard; n++) {
        const under = pageStep(page, [pick(FIRST)]);
        expect(under.answer).toMatchObject({ hold: false, send: [], open: false });
        expectCarries(under.moment, { name: 'choice', step: 1, steps: c.choice, by, chosen }, cards);
      }
      const thawed = thaw();
      expectSame(pageStep(page, [thawed]).answer.send, [thawed]);
      for (let k = 1 + 1; k < c.choice; k++) {
        const on = pageStep(page);
        expect(on.answer.hold, `asking ${k}`).toBe(true);
        expectCarries(on.moment, { name: 'choice', step: k, steps: c.choice, by, chosen }, cards);
      }
      expect(page.rules.hand).not.toBeNull();
      expect(page.rules.worldTicks).toBe(world);
      const last = pageStep(page);
      expectSame(last.answer.send, [pressed]);
      expect(page.rules.hand).toBeNull();
      expect(page.rules.closed).toMatchObject([{ by, position: chosen }]);
    });

    it('in a chain is sent at once, and the swap is drawn from the cards kept, with no live step between two hands', () => {
      const page = rested({}, 1 + 1);
      expect(page.rules.hands).toBe(1);
      const old = handOf(page).cards;
      const world = page.rules.worldTicks;
      const pressed = press();
      const first = pageStep(page, [pressed]);
      expect(first.answer).toMatchObject({ hold: false, open: true });
      expectSame(first.answer.send, [pressed]);
      expect(handOf(page).handNo).toBe(page.rules.handsShown);
      expect(page.rules.closed).toMatchObject([{ by, position: chosen }]);
      expect(handOf(page).cards === old).toBe(false);
      expectSwapOn(page, first, old, by, chosen, world);
    });
  });

  it('sends a Skip the hand does not take at once and plays nothing', () => {
    const page = rested();
    handOf(page).skips = false;
    const pressed = skip();
    const went = pageStep(page, [pressed]);
    expect(went.answer.hold).toBe(false);
    expectSame(went.answer.send, [pressed]);
    expect(bare(went.moment)).toEqual({ name: 'rest' });
    expect(page.rules.hand).not.toBeNull();
    expect(pageStep(page).answer.open).toBe(true);
  });

  it('plays the entrance whole for a hand the choice itself brings, a Skip whose XP gains a level (PICK P2)', () => {
    const page = rested({ skipBrings: 1 });
    pageStep(page, [skip()]);
    for (let k = 1; k <= c.choice; k++) pageStep(page);
    const first = page.went[page.went.length - 1]!;
    expect(handOf(page).handNo).toBe(page.rules.handsShown);
    expect(bare(first.moment)).toEqual(entranceMoment(0));
    const went = toOpen(page, LIMIT);
    expect(went.length).toBe(Math.max(c.opens, c.guard));
    expect(went.filter((one) => one.answer.hold).length).toBe(holds(s.data, false).entrance);
  });

  it('sends a Reroll at once and swaps from the cards kept; one the rules refuse plays nothing', () => {
    const page = rested({ rerolls: 1 });
    const old = handOf(page).cards;
    const world = page.rules.worldTicks;
    const pressed = reroll();
    const first = pageStep(page, [pressed]);
    expect(first.answer).toMatchObject({ hold: false, open: true });
    expectSame(first.answer.send, [pressed]);
    expectSwapOn(page, first, old, 'reroll', null, world);
    // No charge is left: the rules refuse the next.
    const refused = reroll();
    const went = pageStep(page, [refused]);
    expectSame(went.answer.send, [refused]);
    expect(bare(went.moment)).toEqual({ name: 'rest' });
    expect(pageStep(page).answer).toMatchObject({ hold: false, open: true });
  });

  it('sends a Banish, its Cancel and its Confirm at once; a pick under the ask plays nothing; the refill swaps', () => {
    const page = rested();
    const world = page.rules.worldTicks;
    const asks = banish(LAST);
    const asking = pageStep(page, [asks]);
    expectSame(asking.answer.send, [asks]);
    expect(bare(asking.moment)).toEqual({ name: 'rest' });
    expect(handOf(page).banishAsk).toBe(LAST);
    const under = pick(FIRST);
    const refused = pageStep(page, [under]);
    expect(refused.answer.hold).toBe(false);
    expectSame(refused.answer.send, [under]);
    expect(bare(refused.moment)).toEqual({ name: 'rest' });
    expect(page.rules.closed).toEqual([]);
    const back = cancel();
    expectSame(pageStep(page, [back]).answer.send, [back]);
    expect(handOf(page).banishAsk).toBeNull();
    pageStep(page, [banish(LAST)]);
    const old = handOf(page).cards;
    const yes = confirm();
    const first = pageStep(page, [yes]);
    expect(first.answer).toMatchObject({ hold: false, open: true });
    expectSame(first.answer.send, [yes]);
    expect(handOf(page).cards[LAST] === old[LAST]).toBe(false);
    expectSwapOn(page, first, old, 'confirm', LAST, world);
  });

  it('sends a Hold at once and plays nothing: the gate stays open', () => {
    const page = rested();
    const pressed = holdCard(FIRST);
    const went = pageStep(page, [pressed]);
    expect(went.answer.hold).toBe(false);
    expectSame(went.answer.send, [pressed]);
    expect(bare(went.moment)).toEqual({ name: 'rest' });
    expect(page.rules.heldCards).toBe(1);
    expect(pageStep(page).answer.open).toBe(true);
  });

  it('hears one press of the hand a page step on a live ride (PICK P4)', () => {
    const page = rested();
    const asks = banish(LAST), late = pick(FIRST);
    const went = pageStep(page, [asks, late]);
    expectSame(went.answer.send, [asks]);
    expect(handOf(page).banishAsk).toBe(LAST);
    expect(page.rules.closed).toEqual([]);
  });

  it('sends every body that is no press exactly once, the sticks in the order told, through an entrance and a choice', () => {
    const page = pageOf(s);
    gain(page);
    const sticks: InputBody[] = [], others: InputBody[] = [];
    const tell = (k: number): InputBody[] => {
      const one = stick();
      sticks.push(one);
      if (k % DEALT !== 0) return [one];
      const other = option();
      others.push(other);
      return [one, other];
    };
    let k = 0;
    for (;;) {
      k += 1;
      if (k > LIMIT) throw new Error('The gate did not open');
      if (pageStep(page, tell(k)).answer.open) break;
    }
    pageStep(page, [pick(FIRST), ...tell(k + 1)]);
    for (let n = 1; n <= c.choice; n++) pageStep(page, tell(k + 1 + n));
    const sent = page.rules.log.map((entry) => entry.body);
    expectSame(sent.filter((body) => body.type === 'steer'), sticks);
    expectSame(sent.filter((body) => body.type === 'options'), others);
    expect(sent.filter(ofHand).length).toBe(1);
    expect(page.rules.hand).toBeNull();
  });

  it('drops nothing of a stored ride: a press it holds before the count is reached cuts the wait (PICK P5)', () => {
    const page = pageOf(s, {}, { stored: true });
    gain(page);
    const pressed = pick(FIRST);
    const went = pageStep(page, [pressed]);
    expect(went.answer.open).toBe(true);
    for (let k = 1; k <= c.choice; k++) pageStep(page);
    expectSame(page.rules.log.map((entry) => entry.body), [pressed]);
  });

  it('shows a stored ride the moment whole and moves it by nothing: every input goes in at the tick it was stored with', () => {
    // The ride as it was stored: the rules alone, its rider pressing no sooner than the guard lets it.
    const alone = rules(DEALT);
    rulesStep(alone, [], 1);
    while (alone.hand !== null && alone.gateTick < alone.hand.inputFrom) rulesStep(alone, [stick()]);
    rulesStep(alone, [stick(), pick(LAST), stick()]);
    for (let n = 0; n < c.guard; n++) rulesStep(alone, n === 0 ? [stick()] : []);
    // The same ride under the player: a body is told once, on the first page step of the rules' step it is stored with.
    const page = pageOf(s, {}, { stored: true });
    let told = 0, pageSteps = 0;
    while (page.rules.gateTick < alone.gateTick) {
      if (pageSteps > LIMIT + alone.gateTick) throw new Error('The stored ride did not end');
      const tick = page.rules.gateTick;
      const bodies: InputBody[] = [];
      while (told < alone.log.length && alone.log[told]!.tick === tick) bodies.push(alone.log[told++]!.body);
      pageStep(page, bodies, tick === 0 && page.rules.handsShown === 0 ? 1 : 0);
      pageSteps += 1;
    }
    expect(page.rules.log.length).toBe(alone.log.length);
    for (const [at, entry] of alone.log.entries()) {
      expect(page.rules.log[at]!.tick, `input ${at}`).toBe(entry.tick);
      expect(page.rules.log[at]!.body === entry.body, `input ${at}`).toBe(true);
    }
    expect(page.rules.closed).toEqual(alone.closed);
    expect(page.rules.worldTicks).toBe(alone.worldTicks);
    const added = holds(s.data, false);
    expect(pageSteps).toBe(alone.gateTick + added.entrance + added.choice);
    expect(page.went.filter((went) => went.moment !== null && went.moment.name === 'entrance').length).toBe(c.opens);
    expect(page.went.filter((went) => went.moment !== null && went.moment.name === 'choice').length).toBe(c.choice);
  });

  it('shows a ride restored into a hand the hand at rest, with no entrance, and hears no press before the guard', () => {
    const r = rules(DEALT, { rerolls: DEALT });
    rulesStep(r, [], 1);
    const page: Page = { data: s.data, rules: r, player: atRest(seenOf(r)), went: [], reduceMotion: false, stored: false };
    // The count since the hand's first step begins with the restore (PICK P19).
    expect(shown(page.player, seenOf(r), false, s.data)).toEqual({ name: 'rest', since: 0 });
    const from = handOf(page).inputFrom;
    for (;;) {
      const early = reroll();
      const went = pageStep(page, [early]);
      expect(went.answer.hold).toBe(false);
      expect(went.answer.open).toBe(went.gateBefore >= from);
      expect(bare(went.moment)).toEqual(went.answer.open && (c.swap > 0 || c.settle > 0) ? expect.objectContaining({ step: 0 }) : { name: 'rest' });
      if (went.answer.open) break;
      expect(went.answer.send).toEqual([]);
    }
    expect(atRest(seenOf(rules(DEALT)))).toEqual(start());
  });

  // THE COUNT SINCE THE HAND'S FIRST STEP (kit/addenda/044, rules 1 and 2: the turn and the breath go round "for
  // as long as the hand stands"; PICK P19, the lead's YES of Dec 6, 2026, 12:00 PM MT: "the count since on the
  // Player and every Moment, standing under Pause, not reset by a chain, a Reroll, the rest or the choice; a
  // ride restored into a hand begins at 0").
  it('counts the page steps since the hand\'s first step, through the entrance, its gate and the rest', () => {
    const page = pageOf(s);
    expect(sinceOf(gain(page))).toBe(0);
    for (let k = 1; k <= LIMIT + LIMIT; k++) expect(sinceOf(pageStep(page)), `asking ${k}`).toBe(k);
  });

  it('does not begin the count again in a Reroll, a refill, a chain or the choice; a hand the choice brings begins it', () => {
    const page = rested({ rerolls: 1, skipBrings: 1 }, 1 + 1);
    let since = sinceOf(page.went[page.went.length - 1]!)!;
    const on = (bodies: InputBody[] = []): Went => {
      const went = pageStep(page, bodies);
      since += 1;
      expect(sinceOf(went), `${bodies.map((body) => body.type).join()} at ${since}`).toBe(since);
      return went;
    };
    const through = (): void => { for (let k = 0; k < LIMIT; k++) on(); };
    const first = handOf(page).handNo;
    const op = handOf(page).op;
    on([reroll()]);
    through();
    expect(handOf(page).op).toBeGreaterThan(op);
    on([banish(FIRST)]);
    on([confirm()]);
    through();
    expect(page.rules.hands).toBe(1);
    on([pick(FIRST)]);
    through();
    expect(handOf(page).handNo).toBeGreaterThan(first);
    // The choice: a Skip, held before it is sent; its XP brings a hand the dim lifted before (./index.ts, PICK P2).
    const second = handOf(page).handNo;
    let last = pageStep(page, [skip()]);
    for (let k = 1; k <= c.choice; k++) {
      expect(last.moment, `the choice's step ${k}`).toMatchObject({ name: 'choice', since: since + k });
      last = pageStep(page);
    }
    expect(handOf(page).handNo).toBeGreaterThan(second);
    expect(sinceOf(last)).toBe(0);
    expect(sinceOf(pageStep(page))).toBe(1);
  });

  it.each([{ word: 'Pause', stop: pause, go: resume }, { word: 'the freeze', stop: freeze, go: thaw }])('holds the count since the hand\'s first step under $word, as every count stands, and goes on from there', ({ stop, go }) => {
    const page = rested();
    // The step that tells of it is counted: it stands from the step after.
    const stood = sinceOf(pageStep(page, [stop()]))!;
    expect(stood).toBeGreaterThan(0);
    for (let n = 0; n <= c.guard; n++) expect(sinceOf(pageStep(page))).toBe(stood);
    expect(sinceOf(pageStep(page, [go()]))).toBe(stood);
    expect(sinceOf(pageStep(page))).toBe(stood + 1);
  });

  it('goes on counting since the hand\'s first step where the rules refuse the press a choice sent: a stored press before the guard', () => {
    const page = pageOf(s, {}, { stored: true });
    gain(page);
    let last = pageStep(page, [pick(FIRST)]);
    for (let k = 1; k <= c.choice; k++) last = pageStep(page);
    // The rules' guard had not run out, so they refused the press: the hand stands, and its count was not begun again.
    expect(page.rules.closed).toEqual([]);
    expect(last.moment).toEqual({ name: 'rest', since: 1 + c.choice });
  });

  it('lets go where the hand is gone from under it, and sends what it kept', () => {
    const page = pageOf(s);
    gain(page);
    const kept = stick(), told = stick();
    const held = pageStep(page, [kept]);
    page.rules.hand = null;
    const went = pageStep(page, [told]);
    expect(went.answer).toMatchObject({ hold: false, open: false });
    expectSame(went.answer.send, held.answer.hold ? [kept, told] : [told]);
    expect(went.moment).toBeNull();
    expect(page.player.part).toBe('none');
  });

  it('says how many page steps each part adds to the rules own', () => {
    expect(holds(s.data, false)).toEqual({ entrance: Math.max(0, c.opens - c.guard), choice: c.choice, swap: Math.max(0, CHAIN - c.guard) });
    expect(holds(s.data, true)).toEqual({ entrance: Math.max(0, c.calm - c.guard), choice: c.choice, swap: Math.max(0, CHAIN - c.guard) });
  });

  it('stops by name on a length that is no length', () => {
    const names: Record<keyof MomentData, string> = {
      inputOpensS: 'level_up_input_opens_s', reduceMotionInputOpensS: 'level_up_reduce_motion_input_opens_s', choiceS: 'level_up_choice_s',
      chainSwapS: 'level_up_chain_swap_s', chainInputOpensS: 'level_up_chain_input_opens_s', guardS: 'card_input_delay_s',
    };
    const r = rules(DEALT);
    rulesStep(r, [], 1);
    const seen = seenOf(r);
    for (const key of Object.keys(names) as (keyof MomentData)[]) {
      for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, -s.data.guardS]) {
        const data = { ...s.data, [key]: bad };
        expect(() => holds(data, false), key).toThrow(names[key]);
        expect(() => shown(start<Card>(), seen, false, data), key).toThrow(names[key]);
        expect(() => asked(start<Card>(), { seen, bodies: [], reduceMotion: false, stored: false }, data), key).toThrow(names[key]);
      }
    }
  });
});

describe('the player of the Level Up moment is plain data', () => {
  const s = SHAPES[0]!;

  it('keeps nothing but plain data, and hands the cards back as they were given', () => {
    const cards = Array.from({ length: DEALT }, (_, at) => ({ word: `card ${at}`, size: { w: at, h: at } }));
    const seen: Seen<(typeof cards)[number]> = { hand: { handNo: 1, op: 1, inputFrom: 0, cards, banishAsk: null, skips: true }, gateTick: GUARD, stopped: false, hands: 0 };
    const answer = asked(atRest(seen), { seen, bodies: [pick(LAST), stick()], reduceMotion: false, stored: false }, s.data);
    expect(answer.hold).toBe(true);
    expect(JSON.parse(JSON.stringify(answer.player))).toEqual(answer.player);
    const moment = shown(answer.player, seen, false, s.data);
    if (moment === null || moment.name !== 'choice') throw new Error('No choice plays');
    expect(moment.cards).toBe(cards);
    expect(moment.chosen).toBe(LAST);
  });

  it('a sealed card stops a read', () => {
    expect(() => (sealed() as { size?: number }).size).toThrow('read into a card');
  });
});

describe('a share of a part of the moment', () => {
  const from = GUARD, steps = GUARD + GUARD;

  it('is 0 before the part begins and on its first step, 1 from its end, and rises between', () => {
    expect(shareOf(from - 1, from, steps)).toBe(0);
    expect(shareOf(from, from, steps)).toBe(0);
    expect(shareOf(from + steps, from, steps)).toBe(1);
    expect(shareOf(from + steps + 1, from, steps)).toBe(1);
    for (let step = from + 1; step <= from + steps; step++) expect(shareOf(step, from, steps)).toBeGreaterThan(shareOf(step - 1, from, steps));
    expect(shareOf(from + GUARD, from, steps) + shareOf(from + GUARD, from, steps)).toBe(1);
  });

  it('of a part of no length is whole from its first step', () => {
    expect(shareOf(from - 1, from, 0)).toBe(0);
    expect(shareOf(from, from, 0)).toBe(1);
  });
});
