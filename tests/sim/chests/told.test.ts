// THE DOOR OF THE CHEST'S PLACES (the lead's ruling of Dec 6, 2026, 5:11 PM MT, on the mapper's row O1785: "A
// CHEST'S PLACE THAT BRINGS A STAGE: YES, the same fact by the same reader for a chest's reward, red first, the
// fact alone; whether the Treasure summary draws the line is a row of the screens, not built now"). The plan's
// words: game-plan/GAME-PLAN-systems.md l.321 ("A new stage shows with a short glow on the mount and a line on
// the card"); game-plan/BALANCE-build.md l.140 (the three stages); exact-rules D4, D5, D8 (a chosen change
// takes the first place, each other place is one rank, Collect gives them in their order).
//
// A made chest: the build is laid by the test and the places are written as a summary holds them. The rule
// each answer is held to is the rules' own, run by the test where Collect runs it, place after place, on a
// state of its own: a change by the weapons' applyRecipe, a rank by cards.grant, the stage by updateMutation's
// event. tests/sim/chests/told.real.test.ts holds the same on chests the real rules roll. No number of the
// game is typed: the stages and their rank are the data's (proseNumber), the cap and the overflow's gold its
// settings, the weapons, their elements, relics and fusions the data's rows, chosen by what they are.
import { describe, expect, it, vi } from 'vitest';
import { fusions, proseNumber, settingNumber } from '../../../src/data/index';
import { hashState } from '../../../src/sim/contract/index';
import type { ChestOverlay, ChestPlace, DataId, State } from '../../../src/sim/contract/index';
import { RELIC_IDS, WEAPON_IDS, partnerRelic } from '../../../src/sim/cards/pool';
import { chestTold } from '../../../src/sim/chests/told';
import { applyRecipe, factsOf, readyRecipes, updateMutation } from '../../../src/sim/weapons/recipes';
import { cap, carry, firstRank, rig, stageTold } from '../cards/helpers';
import type { Rig } from '../cards/helpers';
import { CARRIED_FILE_MS } from '../cards/helpers';

/** Every test of this file reads the plan's carried tables: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const RANKED = proseNumber('mutation_ranked_stage');
const FINAL = proseNumber('mutation_final_stage');
const RANKED_AT = proseNumber('mutation_ranked_stage_rank');
/** One rank, one place: a step, no number of the game. */
const ONE = firstRank() / firstRank();
/** No redraw, no event, the first chest: a count of none, not a number of the game. */
const NONE = ONE - ONE;

const elementOf = (weapon: DataId) => factsOf(weapon)!.element;
/** The weapons the weapon table gives an element, in the catalogue's order. */
const BASES = WEAPON_IDS.filter((id) => factsOf(id) !== undefined);
/** A fusion of two base weapons of two elements, its parents, and two weapons of two other elements, and a weapon of the first one's element. */
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => BASES.includes(p)) && new Set(fusions[id]!.parents.map(elementOf)).size > ONE)!;
const [A, B] = fusions[FUSION]!.parents as [DataId, DataId];
const THIRD = BASES.find((id) => ![A, B].map(elementOf).includes(elementOf(id)))!;
const FOURTH = BASES.find((id) => ![A, B, THIRD].map(elementOf).includes(elementOf(id)))!;
const KIN = BASES.find((id) => id !== THIRD && elementOf(id) === elementOf(THIRD))!;

/** A made build whose mutation stages are the rules' own of it (the weapons' updateMutation, as their rebuild runs it). */
function made(lay: (state: State) => void): Rig {
  const r = rig();
  lay(r.state);
  updateMutation(r.state, r.ctx);
  r.ctx.events.length = NONE;
  return r;
}
/** The places of a summary, as the chests write them: a change, a rank of a carried item (the rank it would then have), the overflow's gold. */
const change = (kind: 'evolve' | 'fuse', into: DataId): ChestPlace => ({ kind, item: into, rank: NONE, gold: NONE });
const gold = (): ChestPlace => ({ kind: 'gold', item: null, rank: NONE, gold: settingNumber('chest_overflow_gold') });
function ranks(state: State, items: readonly DataId[]): ChestPlace[] {
  const given = new Map<DataId, number>();
  return items.map((item) => {
    given.set(item, (given.get(item) ?? [...state.build.weapons, ...state.build.relics].find((slot) => slot.item === item)!.rank) + ONE);
    return { kind: 'rank', item, rank: given.get(item)!, gold: NONE };
  });
}
/** An open chest at its summary with these places: the overlay as the chests keep it. */
const chest = (state: State, places: ChestPlace[]): ChestOverlay => ({ kind: 'chest', chestId: NONE, stage: 'summary', count: places.length, choices: [], places, redraws: NONE, inputFrom: state.clock.tick });

/** What the rules do when the chest is collected, place after place, on a rig of its own: the stage events of each place. */
function collected(lay: (state: State) => void, places: (state: State) => ChestPlace[]) {
  const r = made(lay);
  return places(r.state).map((place) => {
    r.ctx.events.length = NONE;
    if (place.kind === 'evolve' || place.kind === 'fuse') applyRecipe(r.state, r.ctx, readyRecipes(r.state, r.ctx).find((x) => x.into === place.item)!);
    else if (place.kind === 'rank') r.modules.cards.grant(r.state, r.ctx, place.item!);
    updateMutation(r.state, r.ctx);
    return r.ctx.events.flatMap((e) => (e.type === 'mutationStage' ? [stageTold(e.element, e.stage)] : []));
  });
}
/** The door's answer for a chest of these places on a made build, held to the rules' own of the same Collect. */
function told(lay: (state: State) => void, places: (state: State) => ChestPlace[]) {
  const r = made(lay);
  const answer = chestTold(r.state, chest(r.state, places(r.state)));
  expect(answer, 'the stages the rules give, place after place').toEqual(collected(lay, places));
  return answer;
}

describe('the data the made chests stand on', () => {
  it('holds a fusion of two base weapons of two elements, two weapons of two elements more, a second weapon of one of them, and a second stage two ranks above the first rank at least', () => {
    for (const item of [FUSION, A, B, THIRD, FOURTH, KIN]) expect(item).toBeDefined();
    expect(new Set([A, B, THIRD, FOURTH].map(elementOf)).size).toBe([A, B, THIRD, FOURTH].length);
    expect(RANKED_AT - ONE - ONE).toBeGreaterThanOrEqual(firstRank());
    expect(RANKED_AT).toBeLessThan(cap());
  });
});

describe('chestTold: the mount\'s stage each place of a chest would show (GAME-PLAN-systems.md l.321; BALANCE-build.md l.140)', () => {
  it('a rank that reaches the ranked stage tells it at its own place, not at the place before: the places are given in their order', () => {
    const answer = told((s) => { carry(s, THIRD, RANKED_AT - ONE - ONE); }, (s) => ranks(s, [THIRD, THIRD]));
    expect(answer).toEqual([[], [stageTold(elementOf(THIRD), RANKED)]]);
  });

  it('two places of two weapons, each one rank under the ranked stage: each place tells its own weapon\'s', () => {
    const answer = told((s) => { carry(s, THIRD, RANKED_AT - ONE); carry(s, FOURTH, RANKED_AT - ONE); }, (s) => ranks(s, [FOURTH, THIRD]));
    expect(answer).toEqual([[stageTold(elementOf(FOURTH), RANKED)], [stageTold(elementOf(THIRD), RANKED)]]);
  });

  it('an evolution chosen tells the final stage of its weapon\'s element, at the first place; a rank after it tells its own', () => {
    const lay = (s: State) => { carry(s, A, cap()); carry(s, partnerRelic(A), firstRank()); carry(s, THIRD, RANKED_AT - ONE); };
    const answer = told(lay, (s) => [change('evolve', factsOf(A)!.evolvedId), ...ranks(s, [THIRD])]);
    expect(answer).toEqual([[stageTold(elementOf(A), FINAL)], [stageTold(elementOf(THIRD), RANKED)]]);
  });

  it('a fusion chosen tells the final stage of both its parents\' elements, at its one place', () => {
    const answer = told((s) => { carry(s, A, cap()); carry(s, B, cap()); }, () => [change('fuse', FUSION)]);
    expect(answer).toHaveLength(ONE);
    expect(answer[NONE]!.map((stage) => stage.element).sort()).toEqual([elementOf(A), elementOf(B)].sort());
    for (const stage of answer[NONE]!) expect(stage).toEqual(stageTold(stage.element, FINAL));
  });

  it('a stage is told once: the second weapon of an element that reaches a stage its line shows already tells none', () => {
    const answer = told((s) => { carry(s, THIRD, RANKED_AT - ONE); carry(s, KIN, RANKED_AT - ONE); }, (s) => ranks(s, [THIRD, KIN]));
    expect(answer).toEqual([[stageTold(elementOf(THIRD), RANKED)], []]);
  });

  it('a rank that reaches no stage, a relic\'s rank and the overflow\'s gold tell none', () => {
    const lay = (s: State) => { carry(s, THIRD, RANKED_AT); carry(s, RELIC_IDS[NONE]!, firstRank()); };
    expect(told(lay, (s) => [...ranks(s, [THIRD, RELIC_IDS[NONE]!]), gold()])).toEqual([[], [], []]);
  });

  it('a stage never falls: the element of a weapon no longer at its rank keeps its stage, and the rank shows none', () => {
    const r = made((s) => { carry(s, THIRD, RANKED_AT); });
    r.state.build.weapons[NONE]!.rank = RANKED_AT - ONE;
    expect(chestTold(r.state, chest(r.state, ranks(r.state, [THIRD])))).toEqual([[]]);
  });

  it('a stage the build shows already is never said a place\'s: on a build whose stages the rules have not settled yet, a relic\'s rank tells none and the weapon\'s rank its own alone, the gold after it none', () => {
    const r = rig();
    carry(r.state, THIRD, RANKED_AT - ONE);
    carry(r.state, FOURTH, firstRank());
    carry(r.state, RELIC_IDS[NONE]!, firstRank());
    expect(r.state.build.mutation).toEqual({});
    expect(chestTold(r.state, chest(r.state, [...ranks(r.state, [RELIC_IDS[NONE]!, THIRD]), gold()]))).toEqual([[], [stageTold(elementOf(THIRD), RANKED)], []]);
    expect(r.state.build.mutation).toEqual({});
  });

  it('a chest with no place yet (a choice standing) tells nothing; a change that is not ready tells none and stops nothing', () => {
    const r = made((s) => { carry(s, A, cap() - ONE); carry(s, THIRD, RANKED_AT - ONE); });
    expect(chestTold(r.state, { ...chest(r.state, []), stage: 'choice', choices: [factsOf(A)!.evolvedId] })).toEqual([]);
    expect(chestTold(r.state, chest(r.state, [change('evolve', factsOf(A)!.evolvedId), ...ranks(r.state, [THIRD])]))).toEqual([[], [stageTold(elementOf(THIRD), RANKED)]]);
  });
});

describe('the chest\'s door moves nothing: no hash, no event, no draw', () => {
  it('the state hashes the same, holds the same, and the context holds no event after every question', () => {
    const r = made((s) => { carry(s, A, cap()); carry(s, B, cap()); carry(s, partnerRelic(A), firstRank()); carry(s, THIRD, RANKED_AT - ONE); });
    const before = hashState(r.state);
    const whole = structuredClone(r.state);
    for (const places of [[change('fuse', FUSION), ...ranks(r.state, [THIRD])], [change('evolve', factsOf(A)!.evolvedId), gold()], ranks(r.state, [THIRD, THIRD])]) {
      const open = chest(r.state, places);
      const laid = structuredClone(open);
      const answer = chestTold(r.state, open);
      answer.length = NONE;
      expect(open).toEqual(laid);
    }
    expect(hashState(r.state)).toBe(before);
    expect(r.state).toEqual(whole);
    expect(r.ctx.events).toEqual([]);
  });
});
