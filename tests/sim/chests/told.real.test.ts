// THE DOOR OF THE CHEST'S PLACES, HELD TO THE REAL RULES (the lead's ruling of Dec 6, 2026, 5:11 PM MT; the door
// is src/sim/chests/told.ts): chests the game's own registry rolls (tests/sim/chests/fixtures.ts: createSim on
// buildModules(), the build made through cards.grant, the chest opened by the loop). At the summary the door
// is asked; then Collect is pressed through the loop's own input and the events mutationStage the weapons send
// in that step are read. The door said the same, in the same order; and asking it moved no hash.
//
// tests/sim/chests/told.test.ts holds the door on made chests, case by case; this file holds that the made
// chests' rule is the ride's. No number of the game is typed: the count of places is one of the data's own
// odds, the ranks are counted from the data's stage rank and from rank_cap.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber, settings } from '../../../src/data/index';
import { checkReplay } from '../../../src/sim/index';
import type { ChestOverlay, ChestPlace, Ctx, DataId, SimEvent, State } from '../../../src/sim/index';
import { hashState } from '../../../src/sim/contract/index';
import { kindOf, partnerRelic } from '../../../src/sim/cards/pool';
import { chestTold } from '../../../src/sim/chests/told';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { REAL_RIDE_MS, stageTold } from '../cards/helpers';
import { chestRide, waitGuard } from './fixtures';
import type { ChestRide } from './fixtures';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** One rank, one place: a step, no number of the game. */
const ONE = 1;
const CAP = settingNumber('rank_cap');
const RANKED = proseNumber('mutation_ranked_stage');
const FINAL = proseNumber('mutation_final_stage');
const RANKED_AT = proseNumber('mutation_ranked_stage_rank');
/** The counts of places a chest of the data can hold, rising (the keys of chest_odds): the least and the one above it. */
const COUNTS = Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
const LEAST = COUNTS[ONE - ONE]!;
const MORE = COUNTS[ONE]!;

const slotOf = (state: State, item: DataId) => [...state.build.weapons, ...state.build.relics].find((slot) => slot.item === item);
/** An item carried at `rank` at least, through cards.grant (one rank a call, as a hand or a chest gives it). */
function carry(state: State, ctx: Ctx, item: DataId, rank: number): void {
  for (let r = slotOf(state, item)?.rank ?? 0; r < rank; r++) ctx.modules.cards.grant(state, ctx, item);
}
const stagesOf = (events: SimEvent[]) => events.flatMap((e) => (e.type === 'mutationStage' ? [stageTold(e.element, e.stage)] : []));
const weaponRank = (place: ChestPlace) => place.kind === 'rank' && kindOf(place.item!) === 'weapon';

/** The chest as it stands open in the ride now. */
function open(ride: ChestRide): ChestOverlay {
  const overlay = ride.sim.state.run.overlay;
  if (overlay === null || overlay.kind !== 'chest') throw new Error('No chest is open');
  return overlay;
}

/** The door asked at the summary, then Collect pressed: what the door said and what the rules then sent, and the hash unmoved by the asking. */
function collect(ride: ChestRide) {
  const before = hashState(ride.sim.state);
  const told = chestTold(ride.sim.state, open(ride));
  expect(hashState(ride.sim.state), 'asking the door').toBe(before);
  const places = structuredClone(open(ride).places);
  waitGuard(ride.sim);
  const events = ride.sim.step([{ type: 'prompt', prompt: 'chestCollect' }]).events;
  expect(events.some((e) => e.type === 'chestCollected'), 'the chest was collected').toBe(true);
  const check = checkReplay(ride.sim.replay(), ride.modules());
  expect(check.difference).toBeNull();
  expect(check.equal).toBe(true);
  return { told, places, sent: stagesOf(events) };
}

describe('the door of the chest on chests of the real rules', () => {
  it('ranks: every weapon one rank under the ranked stage, so each weapon\'s first place tells its stage, as Collect then sends it', () => {
    const build = (state: State, ctx: Ctx) => { for (const slot of [...state.build.weapons]) carry(state, ctx, slot.item, RANKED_AT - ONE); };
    const ride = chestRide({ source: 'elite', count: MORE, build, holds: (places) => places.some(weaponRank) });
    const { told, places, sent } = collect(ride);
    expect(told).toHaveLength(places.length);
    expect(told.flat()).toEqual(sent);
    expect(sent.length).toBeGreaterThan(ONE - ONE);
    const first = new Set<string>();
    places.forEach((place, i) => {
      const fresh = weaponRank(place) && !first.has(factsOf(place.item!)!.element);
      if (weaponRank(place)) first.add(factsOf(place.item!)!.element);
      expect(told[i], `place ${i}: ${place.kind} ${place.item}`).toEqual(fresh ? [stageTold(factsOf(place.item!)!.element, RANKED)] : []);
    });
  });

  it('an evolution chosen: the first place tells the final stage of its weapon\'s element, as Collect then sends it', () => {
    let starter: DataId | undefined;
    const build = (state: State, ctx: Ctx) => {
      starter = state.build.weapons[ONE - ONE]!.item;
      carry(state, ctx, starter, CAP);
      carry(state, ctx, partnerRelic(starter), ONE);
    };
    const ride = chestRide({ source: 'elite', count: LEAST, build });
    const into = factsOf(starter!)!.evolvedId;
    expect(open(ride).stage).toBe('choice');
    expect(chestTold(ride.sim.state, open(ride)), 'no place before the choice').toEqual([]);
    ride.sim.step([{ type: 'prompt', prompt: 'chestChoice', choice: into }]);
    expect(open(ride).stage).toBe('summary');
    const { told, places, sent } = collect(ride);
    expect(places[ONE - ONE]).toEqual(expect.objectContaining({ kind: 'evolve', item: into }));
    expect(told[ONE - ONE]).toEqual([stageTold(factsOf(starter!)!.element, FINAL)]);
    expect(told.flat()).toEqual(sent);
  });
});
