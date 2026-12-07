// THE PROBE OF THE HAND'S FOUR TOOLS, KEPT, ON RIDES OF THE REAL RULES (the lead's word of Dec 6, 2026, on the
// hand-in of the door toolTold: "Your probe of point 5 becomes a kept test when you next touch told.ts"):
// rides of the game's own registry (createSim on buildModules()), hand after hand through the loop's own
// inputs. In each hand every tool is pressed, at a place that turns with the hand; before the press the plain
// rule of section C is read (tool-rules.ts: no word of the door), then the events of the press's step: a tool
// that the rule lets act sends its event (toolUsed, handSkipped), a tool it refuses sends none and spends
// nothing. The door said the same of each tool; asking it moved no hash; the replay is equal.
//
// tests/sim/cards/tool-told.test.ts holds the same on walks of a rig, at every place of every hand. No number
// of the game is typed: the hands' size and the early hands are settings of the data; the seeds, the count of
// hands and the order of the presses are the test's own and are said so.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { HandOverlay, InputBody, RunStart, Sim, SimEvent } from '../../../src/sim/index';
import { hashState } from '../../../src/sim/contract/index';
import { toolTold } from '../../../src/sim/cards/told';
import { xpNeed } from '../../../src/sim/cards/xp';
import { REAL_RIDE_MS, scripted } from './helpers';
import type { Script } from './helpers';
import { plainRule } from './tool-rules';
import type { Tool } from './tool-rules';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The first tick of the world, the first level, one step: a count of one, not a number of the game. */
const FIRST = 1;
const HAND = settingNumber('hand_size');
/** How many hands a ride of this test answers and how many seeds it rides: bounds of the test (the early hands and two hands' size more; a hand's size of seeds). */
const HANDS = settingNumber('early_new_weapon_hands') + HAND + HAND;
const SEEDS = Array.from({ length: HAND }, (_, i) => i + FIRST);
/** The presses a hand tries before it is skipped or picked, turned by the hand's number so every order comes up. */
const PRESSES: readonly Tool[] = ['hold', 'reroll', 'banish', 'hold', 'reroll', 'banish'];

/** The first Ride with the purchase that gives Reroll a charge more, so a ride has more than one to spend (exact-rules C1). */
function start(): RunStart {
  const first = firstRideStart();
  return { ...first, purchases: { ...first.purchases, extraReroll: true } };
}
/** A gem worth, raw, the needs of the first `hands` levels, under the rider at the first tick. */
function gem(hands: number): Script {
  let xp = 0;
  for (let level = FIRST; level <= hands; level++) xp += xpNeed(level);
  return { [FIRST]: (state, ctx) => ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp }) };
}
function handOf(sim: Sim): HandOverlay | null {
  const overlay = sim.state.run.overlay;
  return overlay !== null && overlay.kind === 'hand' ? overlay : null;
}
/** Step the world on until a hand stands open and its guard has run out; null when none opens within a second of ticks. */
function toHand(sim: Sim): HandOverlay | null {
  for (let i = 0; i < sim.ctx.ticks(FIRST) && handOf(sim) === null; i++) sim.step([]);
  for (let hand = handOf(sim); hand !== null && sim.state.run.gateTick < hand.inputFrom; hand = handOf(sim)) sim.step([]);
  return handOf(sim);
}
/** One press, after the guard: the events of its step. */
function press(sim: Sim, input: InputBody): SimEvent[] {
  for (let hand = handOf(sim); hand !== null && sim.state.run.gateTick < hand.inputFrom; hand = handOf(sim)) sim.step([]);
  return sim.step([input]).events;
}
const used = (events: SimEvent[], tool: Tool) => events.some((e) => (tool === 'skip' ? e.type === 'handSkipped' : e.type === 'toolUsed' && e.tool === tool));

describe('the probe of the four tools, kept, on rides of the real rules (exact-rules, section C)', () => {
  const met = new Set<string>();

  it.each(SEEDS)('seed %i: hand after hand, each tool pressed acted exactly when the plain rule said so, and the door said the same', (seed) => {
    const modules = () => scripted(gem(HANDS));
    const sim = createSim(start(), seed, 'computer', modules());
    /** One tool pressed at a place of the standing hand: the rule read before, the events after. */
    const tried = (tool: Tool, position: number): void => {
      const hand = handOf(sim)!;
      const where = `seed ${seed}, hand ${hand.handNo}: ${tool} at place ${position}`;
      const rule = plainRule(sim.state, hand, tool, position);
      const before = hashState(sim.state);
      const word = toolTold(sim.state, hand)[tool];
      expect(hashState(sim.state), `${where}: asking the door`).toBe(before);
      // The door tells the tool, the rule the press: a tool told other than ready is refused at every place.
      if (word !== 'ready') expect(rule, `${where}: told ${word}`).toBe(false);
      if (hand.cards[position]?.item != null || tool === 'reroll' || tool === 'skip') expect(word === 'ready', `${where}: told ${word}`).toBe(rule);
      const charges = structuredClone(sim.state.charges);
      const input: InputBody = tool === 'reroll' || tool === 'skip' ? { type: tool } : { type: tool, position };
      const events = [...press(sim, input), ...(tool === 'banish' ? press(sim, { type: 'confirm' }) : [])];
      expect(used(events, tool), where).toBe(rule);
      if (!rule) expect(sim.state.charges, `${where}: refused, nothing spent`).toEqual(charges);
      met.add(`${tool} ${rule}`);
    };
    for (let n = 0; n < HANDS; n++) {
      const open = toHand(sim);
      if (open === null) break;
      const turn = seed + n;
      // No press of the three closes the hand: each is tried on the hand that stood open.
      for (let i = 0; i < PRESSES.length; i++) tried(PRESSES[(turn + i) % PRESSES.length]!, (turn + i) % handOf(sim)!.cards.length);
      if (turn % HAND === 0) tried('skip', 0);
      // A Skip taken closed it (and the next of the queue may stand open already): the hand is picked only where it still stands.
      const hand = handOf(sim);
      if (hand !== null && hand.handNo === open.handNo) press(sim, { type: 'pick', position: turn % hand.cards.length });
    }
    const check = checkReplay(sim.replay(), modules());
    expect(check.difference).toBeNull();
    expect(check.equal).toBe(true);
  });

  it('the rides met every tool acting and refused, and Skip acting', () => {
    for (const tool of ['reroll', 'hold', 'banish'] as const) for (const rule of [true, false]) expect(met.has(`${tool} ${rule}`), `${tool} ${rule}`).toBe(true);
    expect(met.has('skip true')).toBe(true);
  });
});
