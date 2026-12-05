// THE DOOR OF THE HAND (the lead's ruling of Dec 5, 2026, 9:46 AM MT): what a card of a hand tells of its pick,
// read by the screen from the rules ("the screen works out no rule"), and whether a carried weapon stands
// ready, for the HUD's slot. The plan's words: game-plan/GAME-PLAN-text.md l.143 (the tag Evolve Ready), l.144
// (the tag Mutation: "Card that will show a new mount stage"), l.151 ("Your mount gains {stage}.": "Stage this
// card's pick would show"); game-plan/BALANCE-build.md l.140 (the three stages); exact-rules D3 (ready).
//
// A made hand: the build is laid by the test and the cards are the cards' own (itemCard, fallbackCard). The
// rule each answer is held to is the weapons' own, run by the test where the rules run it: the pick placed by
// cards.grant, the stage by updateMutation's event, the readiness by readyRecipes. No number of the game is
// typed: the stages and their rank are the data's (proseNumber), the cap its setting, the weapons, their
// elements, relics and fusions the data's rows, chosen by what they are, not by a typed id.
import { describe, expect, it, vi } from 'vitest';
import { fusions, proseNumber } from '../../../src/data/index';
import { hashState } from '../../../src/sim/contract/index';
import type { DataId, HandCard, State } from '../../../src/sim/contract/index';
import { fallbackCard, itemCard } from '../../../src/sim/cards/hand';
import { RELIC_IDS, WEAPON_IDS, partnerRelic } from '../../../src/sim/cards/pool';
import { cardTold, slotReady } from '../../../src/sim/cards/told';
import { factsOf, readyRecipes, updateMutation } from '../../../src/sim/weapons/recipes';
import { cap, carry, firstRank, rig } from './helpers';
import type { Rig } from './helpers';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the plan's carried tables: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const CARRIED = proseNumber('mutation_carried_stage');
const RANKED = proseNumber('mutation_ranked_stage');
const RANKED_AT = proseNumber('mutation_ranked_stage_rank');
/** One rank: a step, no number of the game. */
const ONE = firstRank() / firstRank();

/** The card of an item as a hand deals it: not held, not the guarantee's. */
const card = (state: State, item: DataId) => itemCard(state, item, false, false);
const elementOf = (weapon: DataId) => factsOf(weapon)!.element;
/** The weapons the weapon table gives an element, in the catalogue's order. */
const WITH_ELEMENT = WEAPON_IDS.filter((id) => factsOf(id) !== undefined);
/** A weapon, and another of another element, and a third of the first one's element: the data's first such. */
const FIRST = WITH_ELEMENT[0]!;
const OTHER = WITH_ELEMENT.find((id) => elementOf(id) !== elementOf(FIRST))!;
const KIN = WITH_ELEMENT.find((id) => id !== FIRST && elementOf(id) === elementOf(FIRST));
/** A fusion both of whose parents are base weapons of the table, and its parents. */
const FUSION = Object.keys(fusions).find((id) => (fusions[id]!.parents ?? []).length > ONE && fusions[id]!.parents.every((p) => WITH_ELEMENT.includes(p)))!;
const PARENTS = fusions[FUSION]!.parents;

/** A made build whose mutation stages are the rules' own of it (the weapons' updateMutation, as their rebuild runs it). */
function made(lay: (state: State) => void): Rig {
  const r = rig();
  lay(r.state);
  updateMutation(r.state, r.ctx);
  r.ctx.events.length = 0;
  return r;
}

/** What the rules do when the card is picked, on a rig of its own: the stage events of the pick and the evolutions newly ready. */
function picked(lay: (state: State) => void, item: DataId): { stages: { element: string; stage: number }[]; ready: DataId[] } {
  const r = made(lay);
  const before = readyRecipes(r.state, r.ctx).filter((x) => x.kind === 'evolve').map((x) => x.into);
  r.modules.cards.grant(r.state, r.ctx, item);
  updateMutation(r.state, r.ctx);
  const stages = r.ctx.events.flatMap((e) => (e.type === 'mutationStage' ? [{ element: e.element, stage: e.stage }] : []));
  const ready = readyRecipes(r.state, r.ctx).filter((x) => x.kind === 'evolve' && !before.includes(x.into)).map((x) => x.into);
  return { stages, ready };
}

/** The door's answer for the card of an item on a made build, held to the rules' own of the same pick. */
function told(lay: (state: State) => void, item: DataId) {
  const r = made(lay);
  const answer = cardTold(r.state, card(r.state, item));
  const rules = picked(lay, item);
  expect(answer.mount, 'the stage the rules give on the pick').toEqual(rules.stages[0] ?? null);
  expect(answer.ready, 'ready as the rules have it after the pick').toBe(rules.ready.length > 0);
  return answer;
}

describe('the data the made hands stand on', () => {
  it('holds two weapons of two elements, a fusion of two base weapons, and a second stage above the first rank and under the cap', () => {
    expect(OTHER).toBeDefined();
    expect(FUSION).toBeDefined();
    expect(RANKED_AT).toBeGreaterThan(firstRank());
    expect(RANKED_AT).toBeLessThan(cap());
    expect(RANKED).toBeGreaterThan(CARRIED);
  });
});

describe('cardTold: the mount\'s stage a pick would show (GAME-PLAN-text.md l.144, l.151; BALANCE-build.md l.140)', () => {
  it('the first weapon of an element shows the carried stage of that element', () => {
    const answer = told((s) => { carry(s, FIRST, firstRank()); }, OTHER);
    expect(answer).toEqual({ mount: { element: elementOf(OTHER), stage: CARRIED }, ready: false });
  });

  it('the rank that the second stage stands at shows the ranked stage', () => {
    const answer = told((s) => { carry(s, FIRST, firstRank()); carry(s, OTHER, RANKED_AT - ONE); }, OTHER);
    expect(answer).toEqual({ mount: { element: elementOf(OTHER), stage: RANKED }, ready: false });
  });

  it('a rank that reaches no stage shows none', () => {
    for (const rank of [firstRank(), RANKED_AT]) {
      if (rank + ONE === RANKED_AT || rank + ONE > cap()) continue;
      expect(told((s) => { carry(s, OTHER, rank); }, OTHER), `rank ${rank}`).toEqual({ mount: null, ready: false });
    }
  });

  it.skipIf(KIN === undefined)('a second weapon of an element already shown shows none; of an element at its ranked stage, none', () => {
    expect(told((s) => { carry(s, FIRST, firstRank()); }, KIN!)).toEqual({ mount: null, ready: false });
    expect(told((s) => { carry(s, FIRST, RANKED_AT); carry(s, KIN!, RANKED_AT - ONE); }, KIN!)).toEqual({ mount: null, ready: false });
  });

  it('a stage never falls: the element of a weapon no longer at its rank keeps its stage, and the pick shows none', () => {
    const r = made((s) => { carry(s, OTHER, firstRank()); });
    r.state.build.mutation[elementOf(OTHER)] = RANKED;
    expect(cardTold(r.state, card(r.state, OTHER)).mount).toBeNull();
  });

  it('a relic\'s card shows no stage', () => {
    expect(told((s) => { carry(s, FIRST, firstRank()); }, RELIC_IDS[0]!).mount).toBeNull();
  });

  it('a fallback card tells nothing', () => {
    const r = made((s) => { carry(s, FIRST, firstRank()); });
    for (const kind of ['heal', 'gold'] as const) expect(cardTold(r.state, fallbackCard(kind))).toEqual({ mount: null, ready: false });
  });
});

describe('cardTold: ready (GAME-PLAN-text.md l.143; exact-rules D3; the lead\'s two rulings of Dec 5, 2026, 9:46 AM MT)', () => {
  it('the weapon\'s last rank, its relic carried, leaves it ready', () => {
    const answer = told((s) => { carry(s, OTHER, cap() - ONE); carry(s, partnerRelic(OTHER), firstRank()); }, OTHER);
    expect(answer.ready).toBe(true);
  });

  it('the weapon\'s last rank without its relic does not', () => {
    expect(told((s) => { carry(s, OTHER, cap() - ONE); }, OTHER).ready).toBe(false);
  });

  it('a rank short of the cap does not, the relic carried', () => {
    expect(told((s) => { carry(s, OTHER, firstRank()); carry(s, partnerRelic(OTHER), firstRank()); }, OTHER).ready).toBe(false);
  });

  it('RULED (a): the relic\'s card that gives a weapon at the cap its partner shows ready', () => {
    expect(told((s) => { carry(s, OTHER, cap()); }, partnerRelic(OTHER))).toEqual({ mount: null, ready: true });
  });

  it('a relic\'s card whose weapon is short of the cap does not; nor a rank of a relic whose weapon is ready already', () => {
    expect(told((s) => { carry(s, OTHER, cap() - ONE); }, partnerRelic(OTHER)).ready).toBe(false);
    expect(told((s) => { carry(s, OTHER, cap()); carry(s, partnerRelic(OTHER), firstRank()); }, partnerRelic(OTHER)).ready).toBe(false);
  });

  it('RULED (b): ready is said of evolutions alone: a pick that makes a fusion ready shows none', () => {
    const [a, b] = PARENTS as [DataId, DataId];
    const lay = (s: State) => { carry(s, a, cap()); carry(s, b, cap() - ONE); };
    const r = made(lay);
    r.modules.cards.grant(r.state, r.ctx, b);
    expect(readyRecipes(r.state, r.ctx).map((x) => x.into), 'the fusion is ready after the pick').toContain(FUSION);
    expect(told(lay, b).ready).toBe(false);
  });
});

describe('slotReady: the HUD\'s slot (SCREENS-run.md l.406; the same word as the hand\'s tag)', () => {
  it('a base weapon at the cap whose relic is carried is ready; short of the cap, or without the relic, it is not', () => {
    const relic = partnerRelic(OTHER);
    expect(slotReady(made((s) => { carry(s, OTHER, cap()); carry(s, relic, firstRank()); }).state, OTHER)).toBe(true);
    expect(slotReady(made((s) => { carry(s, OTHER, cap() - ONE); carry(s, relic, firstRank()); }).state, OTHER)).toBe(false);
    expect(slotReady(made((s) => { carry(s, OTHER, cap()); }).state, OTHER)).toBe(false);
  });

  it('is said of the weapon alone: not of its relic, not of another weapon, not of an item not carried', () => {
    const state = made((s) => { carry(s, OTHER, cap()); carry(s, partnerRelic(OTHER), firstRank()); carry(s, FIRST, cap()); }).state;
    expect(slotReady(state, partnerRelic(OTHER))).toBe(false);
    expect(slotReady(state, FIRST)).toBe(false);
    expect(slotReady(made(() => {}).state, OTHER)).toBe(false);
  });

  it('an evolved weapon is ready no more; parents of a ready fusion are not ready (RULED (b))', () => {
    expect(slotReady(made((s) => { carry(s, OTHER, cap(), 'evolved'); carry(s, partnerRelic(OTHER), firstRank()); }).state, OTHER)).toBe(false);
    const fused = made((s) => { for (const p of PARENTS) carry(s, p, cap()); }).state;
    for (const p of PARENTS) expect(slotReady(fused, p)).toBe(false);
  });

  it('a card that leaves a weapon ready, picked, leaves its slot ready: one word for the tag and the slot', () => {
    const r = made((s) => { carry(s, OTHER, cap() - ONE); carry(s, partnerRelic(OTHER), firstRank()); });
    expect(slotReady(r.state, OTHER)).toBe(false);
    expect(cardTold(r.state, card(r.state, OTHER)).ready).toBe(true);
    r.modules.cards.grant(r.state, r.ctx, OTHER);
    expect(slotReady(r.state, OTHER)).toBe(true);
  });
});

describe('the door moves nothing: no hash, no event, no draw', () => {
  it('the state hashes the same and the context holds no event after every question', () => {
    const r = made((s) => { carry(s, FIRST, firstRank()); carry(s, OTHER, cap() - ONE); carry(s, partnerRelic(OTHER), firstRank()); });
    const before = hashState(r.state);
    const whole = structuredClone(r.state);
    const cards: HandCard[] = [card(r.state, OTHER), card(r.state, FIRST), card(r.state, partnerRelic(FIRST)), fallbackCard('heal')];
    for (const card of cards) cardTold(r.state, card);
    for (const item of [FIRST, OTHER]) slotReady(r.state, item);
    expect(hashState(r.state)).toBe(before);
    expect(r.state).toEqual(whole);
    expect(r.ctx.events).toEqual([]);
  });
});
