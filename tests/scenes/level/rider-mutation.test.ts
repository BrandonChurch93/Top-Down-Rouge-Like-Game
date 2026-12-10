// kit/REQUESTS.md R120 (the lead, a row owed since Dec 4, 2026, 4:02 PM MT): "The rider's item says the
// mount's mutation in its `look`", so that the mount's mutation is drawn on the knight's horse by a painter.
// The words are the knight's painter's own reading (src/world/rider/index.ts, frostRank: "the item's `look`
// holds a word a line of the mount's mutation, `<line><stage>`, with spaces between; '' with none").
// The state is the scene's demo state with the build's mutation laid by hand; every stage is one of the
// plan's own three (src/sim/weapons/recipes.ts, updateMutation). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { RIDER_FORM, asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { FROST, frostRank } from '../../../src/world/rider/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A made-up state that reads no file: the machine's time for it. No number of the game. */
const TEST_MS = 60_000;
const CARRIED = proseNumber('mutation_carried_stage');
const RANKED = proseNumber('mutation_ranked_stage');
const FINAL = proseNumber('mutation_final_stage');
/** An element as the rules key it (a weapon's element of the data, its first letter a capital): the line's name is it in small letters. */
const element = (line: string): string => line[0]!.toUpperCase() + line.slice(1);

function begin(): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  return { state: dev.state, model };
}

const knightOf = (list: readonly DrawItem[]): DrawItem => list.find(isKnight)!;

describe('the rider\'s item says the mount\'s mutation in its look (R120)', () => {
  it('says no word with no line shown, and a line at stage none says none (RED CONTROL)', () => {
    const { state, model } = begin();
    state.build.mutation = {};
    expect(knightOf(copy(model.list(state, 0))).look).toBe('');
    state.build.mutation = { [element(FROST)]: 0 };
    expect(knightOf(copy(model.list(state, 0))).look).toBe('');
  }, TEST_MS);

  it('says a word a line, `<line><stage>`, with spaces between, in the lines\' own order of letters whatever order the build holds them in; the knight\'s painter reads the frost\'s stage from it', () => {
    const { state, model } = begin();
    state.build.mutation = { [element('steel')]: CARRIED, [element(FROST)]: RANKED };
    const knight = knightOf(copy(model.list(state, 0)));
    expect(knight.look).toBe(`${FROST}${RANKED} steel${CARRIED}`);
    expect(frostRank(asWorldItem(knight))).toBe(RANKED);
    // The same build held the other way round says the same words.
    state.build.mutation = { [element(FROST)]: RANKED, [element('steel')]: CARRIED };
    expect(knightOf(copy(model.list(state, 0))).look).toBe(knight.look);
  }, TEST_MS);

  it('follows the build at the very next picture: a stage that rose, a line that came, and a build of another run', () => {
    const { state, model } = begin();
    state.build.mutation = { [element(FROST)]: CARRIED };
    expect(frostRank(asWorldItem(knightOf(copy(model.list(state, 0)))))).toBe(CARRIED);
    state.build.mutation[element(FROST)] = FINAL;
    expect(frostRank(asWorldItem(knightOf(copy(model.list(state, 0)))))).toBe(FINAL);
    state.build.mutation[element('fire')] = CARRIED;
    expect(knightOf(copy(model.list(state, 0))).look).toBe(`fire${CARRIED} ${FROST}${FINAL}`);
    state.build.mutation = {};
    expect(knightOf(copy(model.list(state, 0))).look).toBe('');
  }, TEST_MS);

  it('leaves the ring of his safety with no word: it lays no horse', () => {
    const { state, model } = begin();
    state.build.mutation = { [element(FROST)]: CARRIED };
    for (const it of copy(model.list(state, 0))) if (it.kind === 'rider' && it.form === RIDER_FORM.safetyRing) expect(it.look).toBe('');
  }, TEST_MS);
});
