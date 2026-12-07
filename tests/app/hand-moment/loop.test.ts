// THE PLAYER OF THE LEVEL UP MOMENT ON THE REAL RULES (kit/addenda/037, rule 9: "no step of the game's clock
// is added, no event of the rules changes, and no stored ride moves by it"). The model of ./model.ts says how
// the gate and the hand go; here the same door stands on the loop of the rules itself (src/sim/loop/), with
// the cards and the chests of the game, and what the model takes for given is held on the real thing:
//   - the gate's clock stands on a held page step and goes on on every other, under Pause too;
//   - a hand opens at the end of the step its level is gained on, its guard `card_input_delay_s` from that step;
//   - a pick is taken on the step it is sent and the field's tick runs in that same call;
//   - of two levels gained at once the second hand opens in the call that takes the first pick;
//   - a Reroll draws the same hand anew and starts the guard again;
//   - a chest touched on the tick a level is gained opens first and the hand after it: no chest waits behind
//     an open hand;
//   - the replay of the ride, which knows nothing of the player, is equal at every checkpoint, and holds as
//     many steps as the page made less the held ones.
// No number of the game is typed: the lengths are those of ./lengths.ts, the tick a level is gained on is a
// size of the test in a setting of the data.
import { describe, expect, it, vi } from 'vitest';
import { asked, holds, shown, start } from '../../../src/app/hand-moment/index';
import type { Answer, Moment, Player } from '../../../src/app/hand-moment/index';
import { seenOf } from '../../../src/app/hand-moment/seen';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, HandCard, HandOverlay, InputBody, Modules, Sim, SimEvent, State } from '../../../src/sim/index';
import { scripted } from '../../sim/cards/helpers';
import type { Script } from '../../sim/cards/helpers';
import { GUARD, SHAPES } from './lengths';
import type { Shape } from './lengths';
import { RIDES_REAL_RULES_MS } from './patience';

vi.setConfig({ testTimeout: RIDES_REAL_RULES_MS });

/** The world's tick the test gains its levels on, and the seed of its rides: sizes of the test. */
const GAINED_AT = GUARD;
const SEED = GUARD;
const FIRST = 0;
/** A chest's stages each wait a guard: no chest of the test stands longer than a guard of guards. */
const CHEST_LIMIT = GAINED_AT + GUARD * GUARD;

const pick = (position: number): InputBody => ({ type: 'pick', position });
const sameCard = (card: HandCard): HandCard => card;

/** One level, by the need of the level as it stands. */
function level(state: State, ctx: Ctx): void {
  ctx.modules.cards.gainXp(state, ctx, ctx.modules.cards.xpForNextLevel(state, ctx), 'gem');
}
/** A chest dropped and touched on this tick. */
function chest(state: State, ctx: Ctx): void {
  const dropped = ctx.modules.chests.drop(state, ctx, { x: 0, y: 0 }, 'elite');
  dropped.touched = true;
  state.field.touchedChests.push(dropped.id);
}

interface Went {
  answer: Answer<HandCard>;
  moment: Moment<HandCard> | null;
  /** The events of the rules' step; empty on a held step. */
  events: SimEvent[];
  /** Whether the field's tick ran in the rules' step. */
  worldTick: boolean;
  gateBefore: number;
  gateAfter: number;
}

interface Ride {
  shape: Shape;
  sim: Sim;
  modules: Modules;
  player: Player<HandCard>;
  pageSteps: number;
  held: number;
  /** Every body the rules were sent, with the gate's clock of its step. */
  sent: { tick: number; body: InputBody }[];
}

function rideOf(shape: Shape, script: Script): Ride {
  const modules = scripted(script);
  return { shape, sim: createSim(firstRideStart(), SEED, 'computer', modules), modules, player: start(), pageSteps: 0, held: 0, sent: [] };
}

/** One page step as the app makes it: asked, the rules' step unless held, shown. */
function pageStep(r: Ride, bodies: readonly InputBody[] = []): Went {
  const state = r.sim.state;
  const gateBefore = state.run.gateTick;
  const answer = asked(r.player, { seen: seenOf(state, sameCard), bodies, reduceMotion: false, stored: false }, r.shape.data);
  let events: SimEvent[] = [];
  let worldTick = false;
  r.pageSteps += 1;
  if (answer.hold) {
    expect(answer.send).toEqual([]);
    r.held += 1;
  } else {
    for (const body of answer.send) r.sent.push({ tick: gateBefore, body });
    const report = r.sim.step(answer.send);
    events = report.events;
    worldTick = report.worldTick;
  }
  // The gate's clock stands on a held step and goes on by one on every other.
  expect(state.run.gateTick - gateBefore).toBe(answer.hold ? 0 : 1);
  // No chest waits behind an open hand.
  if (state.run.overlay?.kind === 'hand') expect(state.field.touchedChests).toEqual([]);
  r.player = answer.player;
  return { answer, moment: shown(r.player, seenOf(state, sameCard), false, r.shape.data), events, worldTick, gateBefore, gateAfter: state.run.gateTick };
}

function handOf(r: Ride): HandOverlay {
  const overlay = r.sim.state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('No hand is open');
  return overlay;
}

const typesOf = (went: Went): string[] => went.events.map((event) => event.type);

/** Steps on, telling nothing, until the rules open a hand; gives that step. */
function toHand(r: Ride): Went {
  for (let k = 0; k <= GAINED_AT + GUARD; k++) {
    const went = pageStep(r);
    if (typesOf(went).includes('handOpened')) return went;
    expect(went.moment).toBeNull();
    expect(went.answer.hold).toBe(false);
  }
  throw new Error('The rules opened no hand');
}

/** The end of every ride: the rules' own record knows nothing of the player, and plays equal. */
function expectUnmoved(r: Ride): void {
  const replay = r.sim.replay();
  expect(replay.steps).toBe(r.pageSteps - r.held);
  expect(replay.inputs.map(({ tick, ...body }) => ({ tick, body }))).toEqual(r.sent);
  const check = checkReplay(replay, r.modules);
  expect(check.difference).toBeNull();
  expect(check.equal).toBe(true);
  expect(check.matched).toBe(r.sim.state.log.checkpoints.length);
}

describe.each(SHAPES)('the player of the Level Up moment on the real rules, $word', (s) => {
  const c = s.steps;
  const CHAIN = c.swap + c.settle;

  /** Presses the first card on every page step until the press is heard; gives the askings it took. */
  function pressToOpen(r: Ride): Went[] {
    const went: Went[] = [];
    for (;;) {
      if (went.length > c.opens + CHAIN + c.guard) throw new Error('The gate did not open');
      const one = pageStep(r, [pick(FIRST)]);
      went.push(one);
      if (one.answer.open) return went;
      expect(one.answer.send).toEqual([]);
    }
  }

  /** From the asking that heard a press which ends the hand: the choice held before the pick; gives the step the rules took it on. */
  function throughChoice(r: Ride, heard: Went): Went {
    let went = heard;
    for (let k = 0; k < c.choice; k++) {
      expect(went.answer.hold, `the choice's step ${k}`).toBe(true);
      expect(went.moment).toMatchObject({ name: 'choice', step: k, steps: c.choice, by: 'pick', chosen: FIRST });
      went = pageStep(r);
    }
    expect(went.answer.hold).toBe(false);
    expect(went.answer.send).toEqual([pick(FIRST)]);
    return went;
  }

  it('plays the entrance and the choice of one hand, and the rules are not moved by it', () => {
    const r = rideOf(s, { [GAINED_AT]: level });
    const opened = toHand(r);
    // The hand opens at the end of the step its level is gained on, its guard from that step's clock.
    expect(opened.worldTick).toBe(true);
    expect(handOf(r).inputFrom).toBe(opened.gateBefore + GUARD);
    expect(opened.moment).toEqual(c.opens > 0 ? { name: 'entrance', step: 0, steps: c.opens, since: 0 } : { name: 'rest', since: 0 });
    const cards = [...handOf(r).cards];
    const { inputFrom } = handOf(r);

    const askings = pressToOpen(r);
    expect(askings.length).toBe(Math.max(c.opens, c.guard));
    expect(askings.filter((went) => went.answer.hold).length - (c.choice > 0 ? 1 : 0)).toBe(holds(s.data, false).entrance);
    const heard = askings[askings.length - 1]!;
    expect(heard.gateBefore).toBeGreaterThanOrEqual(inputFrom);

    const taken = throughChoice(r, heard);
    // The rules take the pick and run the field's tick in the same call: the choice is held BEFORE the pick.
    expect(typesOf(taken)).toContain('handPicked');
    expect(taken.worldTick).toBe(true);
    expect(taken.moment).toBeNull();
    expect(r.sim.state.run.overlay).toBeNull();
    const picked = taken.events.find((event) => event.type === 'handPicked');
    expect(picked).toMatchObject({ position: FIRST, card: cards[FIRST] });
    expect(r.held).toBe(holds(s.data, false).entrance + holds(s.data, false).choice);
    expect(r.sent).toEqual([{ tick: taken.gateBefore, body: pick(FIRST) }]);
    expectUnmoved(r);
  });

  it('plays the swap of a chain from the cards of the first hand, the second hand open in the call of the pick', () => {
    const r = rideOf(s, { [GAINED_AT]: (state, ctx) => { level(state, ctx); level(state, ctx); } });
    toHand(r);
    expect(r.sim.state.xp.handQueue.length).toBeGreaterThan(0);
    const first = handOf(r);
    const cards = [...first.cards];
    const heard = pressToOpen(r).pop()!;
    // The pick of a chain is sent at once: the next hand stands with no live step between.
    expect(heard.answer.hold).toBe(false);
    expect(typesOf(heard).filter((type) => type === 'handPicked' || type === 'handOpened')).toEqual(['handPicked', 'handOpened']);
    expect(heard.worldTick).toBe(false);
    const second = handOf(r);
    expect(second.handNo).not.toBe(first.handNo);
    expect(second.inputFrom).toBe(heard.gateBefore + GUARD);
    if (c.swap > 0) {
      expect(heard.moment).toMatchObject({ name: 'swap', step: 0, steps: c.swap, by: 'pick', chosen: FIRST });
      const carried = heard.moment !== null && heard.moment.name === 'swap' ? heard.moment.cards : [];
      expect(carried.length).toBe(cards.length);
      for (const [at, card] of cards.entries()) expect(carried[at] === card, `card ${at}`).toBe(true);
    }
    const before = r.held;
    const askings = pressToOpen(r);
    expect(askings.length).toBe(Math.max(CHAIN, c.guard));
    expect(r.held - before - (c.choice > 0 ? 1 : 0)).toBe(holds(s.data, false).swap);
    const taken = throughChoice(r, askings[askings.length - 1]!);
    expect(typesOf(taken)).toContain('handPicked');
    expect(taken.worldTick).toBe(true);
    expect(r.sim.state.run.overlay).toBeNull();
    expectUnmoved(r);
  });

  it('plays the swap of a Reroll: the same hand drawn anew, its guard begun again', () => {
    const r = rideOf(s, { [GAINED_AT]: level });
    toHand(r);
    pressToOpenless(r);
    const hand = handOf(r);
    const { handNo, op } = hand;
    const cards = [...hand.cards];
    expect(r.sim.state.charges.reroll).toBeGreaterThan(0);
    const went = pageStep(r, [{ type: 'reroll' }]);
    expect(went.answer.open).toBe(true);
    expect(went.answer.hold).toBe(false);
    expect(typesOf(went)).toContain('toolUsed');
    expect(handOf(r).handNo).toBe(handNo);
    expect(handOf(r).op).toBeGreaterThan(op);
    expect(handOf(r).inputFrom).toBe(went.gateBefore + GUARD);
    if (c.swap > 0) {
      expect(went.moment).toMatchObject({ name: 'swap', step: 0, steps: c.swap, by: 'reroll', chosen: null });
      const carried = went.moment !== null && went.moment.name === 'swap' ? went.moment.cards : [];
      for (const [at, card] of cards.entries()) expect(carried[at] === card, `card ${at}`).toBe(true);
    }
    expect(pressToOpen(r).length).toBe(Math.max(CHAIN, c.guard));
    expectUnmoved(r);
  });

  /** Steps on, telling nothing, until a press would be heard: the hand at rest with its gate open. */
  function pressToOpenless(r: Ride): void {
    for (let k = 0; k <= c.opens + c.guard; k++) {
      const seen = seenOf(r.sim.state, sameCard);
      if (shown(r.player, seen, false, s.data)?.name === 'rest' && seen.hand !== null && seen.gateTick >= seen.hand.inputFrom) return;
      pageStep(r);
    }
    throw new Error('The hand did not come to rest');
  }

  it('knows no hand while a chest touched on the tick of the level stands, and plays the entrance whole after it', () => {
    const r = rideOf(s, { [GAINED_AT]: (state, ctx) => { level(state, ctx); chest(state, ctx); } });
    let opened: Went | null = null;
    let chests = 0;
    for (let k = 0; opened === null; k++) {
      if (k > CHEST_LIMIT) throw new Error('The rules opened no hand behind the chest');
      const overlay = r.sim.state.run.overlay;
      const armed = overlay !== null && overlay.kind === 'chest' && r.sim.state.run.gateTick >= overlay.inputFrom;
      const bodies: InputBody[] = !armed ? [] : overlay.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: null }] : [{ type: 'prompt', prompt: 'chestCollect' }];
      const went = pageStep(r, bodies);
      expect(went.answer.hold).toBe(false);
      chests += typesOf(went).filter((type) => type === 'chestOpened').length;
      if (typesOf(went).includes('handOpened')) opened = went;
      else expect(went.moment).toBeNull();
    }
    // The chest stood first, and the hand opened in the call that closed it.
    expect(chests).toBeGreaterThan(0);
    expect(typesOf(opened)).toContain('chestCollected');
    expect(opened.worldTick).toBe(false);
    expect(opened.moment).toEqual(c.opens > 0 ? { name: 'entrance', step: 0, steps: c.opens, since: 0 } : { name: 'rest', since: 0 });
    const askings = pressToOpen(r);
    expect(askings.length).toBe(Math.max(c.opens, c.guard));
    expectUnmoved(r);
  });

  it('lets the count stand under Pause while the gate\'s clock of the rules goes on', () => {
    const r = rideOf(s, { [GAINED_AT]: level });
    const opened = toHand(r);
    const paused = pageStep(r, [{ type: 'pause' }]);
    expect(paused.answer.send).toEqual([{ type: 'pause' }]);
    expect(r.sim.state.run.pause).not.toBeNull();
    const stood = paused.moment;
    for (let k = 0; k < c.opens + c.guard; k++) {
      const went = pageStep(r, [pick(FIRST)]);
      expect(went.answer).toMatchObject({ hold: false, open: false, send: [] });
      expect(went.moment).toEqual(stood);
    }
    expect(handOf(r).inputFrom).toBe(opened.gateBefore + GUARD);
    expect(r.sim.state.run.gateTick).toBeGreaterThanOrEqual(handOf(r).inputFrom);
    pageStep(r, [{ type: 'resume' }]);
    expect(r.sim.state.run.pause).toBeNull();
    const taken = throughChoice(r, pressToOpen(r).pop()!);
    expect(typesOf(taken)).toContain('handPicked');
    expectUnmoved(r);
  });
});
