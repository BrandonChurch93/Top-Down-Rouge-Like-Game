// THE STAGE A DOOR TELLS, BY THE NAME THE TABLE GIVES IT (the lead's ruling of Dec 6, 2026, 5:11 PM MT, on the
// mapper's row O1785: "mount also gives the stage's id as the table mutations names it; a test that every stage
// the door can tell has its three keys in the text"). The plan's words: game-plan/GAME-PLAN-systems.md l.321
// ("A new stage shows with a short glow on the mount and a line on the card"); game-plan/GAME-PLAN-text.md
// l.981 ("Each stage card shows the stage name and one line ... The stage word sits above the name"), l.985 on
// (the three keys of a stage's card: card.mutation.stage, card.mutation.<id>.name and .line).
//
// The two doors are asked of every stage the rules can reach: the hand's (src/sim/cards/told.ts, cardTold) of
// a new weapon's card and of the card that takes a weapon to the ranked stage's rank, the chest's
// (src/sim/chests/told.ts, chestTold) of the evolution of each weapon. Each answer names its stage by the
// table's id (helpers.ts, stageNamed: the tests' own reading of the table, not the door's), and the text holds
// the three keys of that id. No number of the game is typed: the stages and the rank are the data's
// (proseNumber), the weapons, their elements and relics the data's rows.
import { describe, expect, it, vi } from 'vitest';
import { dataTable, proseNumber, strings } from '../../../src/data/index';
import type { TextKey } from '../../../src/data/index';
import { hashState } from '../../../src/sim/contract/index';
import type { ChestOverlay, DataId, State } from '../../../src/sim/contract/index';
import { itemCard } from '../../../src/sim/cards/hand';
import { WEAPON_IDS, partnerRelic } from '../../../src/sim/cards/pool';
import { cardTold } from '../../../src/sim/cards/told';
import type { MountTold } from '../../../src/sim/cards/told';
import { chestTold } from '../../../src/sim/chests/told';
import { factsOf, updateMutation } from '../../../src/sim/weapons/recipes';
import { cap, carry, firstRank, numbersIn, rig, stageTold } from './helpers';
import type { Rig } from './helpers';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the plan's carried tables: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const CARRIED = proseNumber('mutation_carried_stage');
const RANKED = proseNumber('mutation_ranked_stage');
const FINAL = proseNumber('mutation_final_stage');
const RANKED_AT = proseNumber('mutation_ranked_stage_rank');
/** One rank, one event: a step, no number of the game. */
const ONE = firstRank() / firstRank();
const NONE = ONE - ONE;

const elementOf = (weapon: DataId) => factsOf(weapon)!.element;
/** The weapons the weapon table gives an element, in the catalogue's order. */
const WITH_ELEMENT = WEAPON_IDS.filter((id) => factsOf(id) !== undefined);
/** Every stage of every line of the table `mutations`, by its id. */
const TABLE = dataTable('mutations');
const ALL = TABLE.order.flatMap((line) => (TABLE.rows[line].stages ?? []).map((stage) => stage.id));
/** The key every stage's card shares, and the two of a stage (GAME-PLAN-text.md l.985 on). */
const STAGE_KEY = 'card.mutation.stage';
const keysOf = (id: string) => [STAGE_KEY, `card.mutation.${id}.name`, `card.mutation.${id}.line`];

/** A made build whose mutation stages are the rules' own of it (the weapons' updateMutation, as their rebuild runs it). */
function made(lay: (state: State) => void): Rig {
  const r = rig();
  lay(r.state);
  updateMutation(r.state, r.ctx);
  r.ctx.events.length = NONE;
  return r;
}
/** The door of the hand asked of the card of an item, as a hand deals it. */
const ofCard = (r: Rig, item: DataId) => cardTold(r.state, itemCard(r.state, item, false, false)).mount;
/** The door of the chest asked of a summary whose one place is the evolution of a weapon. */
function ofEvolution(r: Rig, weapon: DataId): MountTold[] {
  const open: ChestOverlay = { kind: 'chest', chestId: NONE, stage: 'summary', count: ONE, choices: [], places: [{ kind: 'evolve', item: factsOf(weapon)!.evolvedId, rank: NONE, gold: NONE }], redraws: NONE, inputFrom: r.state.clock.tick };
  return chestTold(r.state, open)[NONE]!;
}
/** Every stage the two doors tell of a weapon: new, at the ranked stage's rank, evolved. Each on a build of its own. */
function tellings(weapon: DataId): MountTold[] {
  const fresh = ofCard(made(() => {}), weapon);
  const ranked = ofCard(made((s) => { carry(s, weapon, RANKED_AT - ONE); }), weapon);
  const final = ofEvolution(made((s) => { carry(s, weapon, cap()); carry(s, partnerRelic(weapon), firstRank()); }), weapon);
  return [fresh!, ranked!, ...final];
}

describe('the stage a door tells is named as the table mutations names it (GAME-PLAN-systems.md l.321)', () => {
  it.each(WITH_ELEMENT)('%s: its card new tells the carried stage, its card at the ranked stage\'s rank the ranked, its evolution in a chest the final, each by the table\'s id', (weapon) => {
    const element = elementOf(weapon);
    expect(tellings(weapon)).toEqual([stageTold(element, CARRIED), stageTold(element, RANKED), stageTold(element, FINAL)]);
  });

  it('the id is the table\'s own: a stage of the line of the told element, of the told number', () => {
    for (const weapon of WITH_ELEMENT) {
      for (const told of tellings(weapon)) {
        const line = TABLE.order.filter((id) => (TABLE.rows[id].stages ?? []).some((stage) => stage.id === told.id));
        expect(line, told.id).toHaveLength(ONE);
        expect(TABLE.rows[line[NONE]!].name.startsWith(told.element), `${told.id} stands in the line of ${told.element}`).toBe(true);
        expect((TABLE.rows[line[NONE]!].stages ?? []).find((stage) => stage.id === told.id)!.stage).toBe(told.stage);
      }
    }
  });

  it('the doors together tell every stage of the table, and no other', () => {
    const told = new Set(WITH_ELEMENT.flatMap((weapon) => tellings(weapon).map((stage) => stage.id)));
    expect([...told].sort()).toEqual([...ALL].sort());
    expect(ALL.length).toBe(TABLE.order.length * FINAL);
  });
});

describe('every stage a door can tell has its three keys in the text (GAME-PLAN-text.md l.981, l.985 on)', () => {
  it('the stage word, the name and the one line of each told stage are strings of the text, none empty', () => {
    for (const weapon of WITH_ELEMENT) {
      for (const told of tellings(weapon)) {
        for (const key of keysOf(told.id)) {
          expect(Object.hasOwn(strings, key), key).toBe(true);
          expect(strings[key as TextKey].trim().length, key).toBeGreaterThan(NONE);
        }
        // The keys the table itself lists for the stage are the name and the line of the same id.
        const row = TABLE.order.flatMap((line) => TABLE.rows[line].stages ?? []).find((stage) => stage.id === told.id)!;
        expect([...row.textKeys].sort()).toEqual(keysOf(told.id).filter((key) => key !== STAGE_KEY).sort());
      }
    }
  });

  it('the stage word takes the told number and names the last stage of a line', () => {
    expect(strings[STAGE_KEY as TextKey]).toContain('{n}');
    expect(numbersIn(strings[STAGE_KEY as TextKey])).toEqual([FINAL]);
    for (const line of TABLE.order) expect((TABLE.rows[line].stages ?? []).map((stage) => stage.stage)).toEqual(Array.from({ length: FINAL }, (_, i) => i + CARRIED));
  });
});

describe('the id is a word of the answer alone: nothing of the ride moves', () => {
  it('the state hashes the same, holds the same, and no event is sent, after every telling of both doors', () => {
    const weapon = WITH_ELEMENT[NONE]!;
    const r = made((s) => { carry(s, weapon, cap()); carry(s, partnerRelic(weapon), firstRank()); });
    const before = hashState(r.state);
    const whole = structuredClone(r.state);
    for (const other of WITH_ELEMENT) if (other !== weapon) ofCard(r, other);
    ofEvolution(r, weapon);
    expect(hashState(r.state)).toBe(before);
    expect(r.state).toEqual(whole);
    expect(r.ctx.events).toEqual([]);
  });
});
