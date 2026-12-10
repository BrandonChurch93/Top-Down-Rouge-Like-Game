// THE DOOR OF THE HAND, HELD TO THE REAL RULES (the lead's ruling of Dec 5, 2026, 9:46 AM MT; the door is
// src/sim/cards/told.ts): rides of the game's own registry (createSim on buildModules()), hand after hand
// through the loop's own inputs. Before each pick the door is asked of every card of the standing hand; then
// one card is picked and what the rules do in that step is read: the events mutationStage the weapons send
// and the evolutions their readyRecipes then lists. The door said the same, of the card picked, each time;
// and asking it moved no hash.
//
// tests/sim/cards/told.test.ts holds the door on made hands, case by case; this file holds that the made
// hands' rule is the ride's. No number of the game is typed: the hands' size, the cap and the slots are
// settings of the data; the seeds and the count of hands are the test's own bounds and are said so.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { DataId, HandCard, HandOverlay, Sim, SimEvent } from '../../../src/sim/index';
import { hashState } from '../../../src/sim/contract/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { cardTold, slotReady } from '../../../src/sim/cards/told';
import type { CardTold } from '../../../src/sim/cards/told';
import { xpNeed } from '../../../src/sim/cards/xp';
import { scripted, stageTold } from './helpers';
import type { Script } from './helpers';
import { REAL_RIDE_MS } from './helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The first tick of the world, the first level, one step: a count of one, not a number of the game. */
const FIRST = 1;
const CAP = settingNumber('rank_cap');
const [WEAPON_SLOTS] = settingNumbers('slot_counts') as [number, number];
/** How many hands a ride of this test answers, and how many seeds it rides: bounds of the test (a weapon to the cap in every slot; a hand's size of seeds). */
const HANDS = CAP * WEAPON_SLOTS;
const SEEDS = Array.from({ length: settingNumber('hand_size') }, (_, i) => i + FIRST);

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

const rankOf = (sim: Sim, item: DataId) => [...sim.state.build.weapons, ...sim.state.build.relics].find((slot) => slot.item === item)?.rank ?? 0;
/**
 * Which card the test picks: one the door says leaves a weapon ready, else one it says shows a stage, else the
 * relic of a carried weapon, else the carried weapon of the highest rank, else the first. The order is the
 * test's own, so that a ride of few hands meets every answer of the door.
 */
function choose(sim: Sim, cards: HandCard[], told: CardTold[]): number {
  const carried = sim.state.build.weapons.map((slot) => slot.item);
  const first = (found: number) => (found >= 0 ? found : null);
  return first(told.findIndex((t) => t.ready))
    ?? first(told.findIndex((t) => t.mount !== null))
    ?? first(cards.findIndex((c) => c.kind === 'relic' && c.isNew && carried.some((w) => partnerRelic(w) === c.item)))
    ?? first(cards.reduce((best, c, i) => (c.kind === 'weapon' && !c.isNew && (best < 0 || rankOf(sim, c.item!) > rankOf(sim, cards[best]!.item!)) ? i : best), -1))
    ?? 0;
}

const evolutions = (sim: Sim) => sim.ctx.modules.weapons.readyRecipes(sim.state, sim.ctx).filter((recipe) => recipe.kind === 'evolve').map((recipe) => recipe.from[0]!);
const stagesOf = (events: SimEvent[]) => events.flatMap((e) => (e.type === 'mutationStage' ? [stageTold(e.element, e.stage)] : []));

describe('the door of the hand on rides of the real rules', () => {
  const seen = { hands: 0, mounts: 0, readies: 0, quiet: 0 };

  it.each(SEEDS)('seed %i: hand after hand, the door said of the picked card what the rules then did, and moved no hash', (seed) => {
    const modules = () => scripted(gem(HANDS));
    const sim = createSim(firstRideStart(), seed, 'computer', modules());
    for (let n = 0; n < HANDS; n++) {
      const hand = toHand(sim);
      if (hand === null) break;
      const before = hashState(sim.state);
      const told = hand.cards.map((card) => cardTold(sim.state, card));
      const readyNow = evolutions(sim);
      for (const slot of sim.state.build.weapons) expect(slotReady(sim.state, slot.item), `hand ${hand.handNo}: the slot of ${slot.item}`).toBe(readyNow.includes(slot.item));
      expect(hashState(sim.state), `hand ${hand.handNo}: asking the door`).toBe(before);

      const at = choose(sim, hand.cards, told);
      const events = sim.step([{ type: 'pick', position: at }]).events;
      expect(events.some((e) => e.type === 'handPicked'), `hand ${hand.handNo}: the pick was taken`).toBe(true);
      const item = hand.cards[at]!.item;
      expect(stagesOf(events), `hand ${hand.handNo}: the stage of ${item}`).toEqual(told[at]!.mount === null ? [] : [told[at]!.mount]);
      const readyNew = evolutions(sim).filter((weapon) => !readyNow.includes(weapon));
      expect(readyNew.length > 0, `hand ${hand.handNo}: ready after ${item}`).toBe(told[at]!.ready);
      for (const weapon of readyNew) expect(slotReady(sim.state, weapon)).toBe(true);

      seen.hands += FIRST;
      if (told[at]!.mount !== null) seen.mounts += FIRST;
      if (told[at]!.ready) seen.readies += FIRST;
      if (told[at]!.mount === null && !told[at]!.ready) seen.quiet += FIRST;
    }
    const check = checkReplay(sim.replay(), modules());
    expect(check.difference).toBeNull();
    expect(check.equal).toBe(true);
  });

  it('the rides met every answer of the door: a stage, a ready, and neither', () => {
    expect(seen.hands).toBeGreaterThan(0);
    expect(seen.mounts).toBeGreaterThan(0);
    expect(seen.readies).toBeGreaterThan(0);
    expect(seen.quiet).toBeGreaterThan(0);
  });
});
