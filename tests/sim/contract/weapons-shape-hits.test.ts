// `WeaponsModule.shapeHits` and the contract's reader `shapeHits` (the mapper's row O580; the lead's ruling
// of Dec 5, 2026, 4:39 AM MT: "a READER behind a door of the contract ... you name ONE door's type in the
// contract (state and shape in; is a hit box out), its module fills it, and the glamour's rule and the land
// rules read it in place of their three guesses; no module of the rules imports another"). WeaponShape.phase
// says 'live' is "while it hits", and some 'live' shapes are pictures that hit nothing; only the weapons know
// which. The contract holds the word, its sentence and the one way to ask; the weapons fill it. No number of
// the game is typed: the one length is a setting of the plan, the ids are counts of this file.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, makeFixture, shapeHits, stubModules, stubWeapons } from '../../../src/sim/contract/index';
import type { State, WeaponShape, WeaponsModule } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const R = settingNumber('mark_paint_outset_L');
const PHASES: readonly WeaponShape['phase'][] = ['tell', 'armed', 'live'];

/** A shape of a carried weapon as the weapons' frame would write it, in the phase asked. */
function shapeIn(state: State, phase: WeaponShape['phase']): WeaponShape {
  return {
    id: PHASES.indexOf(phase), slot: 0, weapon: state.meta.start.loadout.starter, form: 'base',
    from: state.clock.tick, until: state.clock.tick, phase, shape: { kind: 'circle', x: 0, y: 0, r: R },
  };
}

describe('WeaponsModule.shapeHits: is this shape of state.shapes a box that hits on this tick', () => {
  it('is a word of the weapons\' module that takes the state and one shape and answers yes or no', () => {
    const asked: number[] = [];
    const weapons: WeaponsModule = { ...stubWeapons, shapeHits: (_state: State, shape: WeaponShape): boolean => { asked.push(shape.id); return false; } };
    const { state } = makeFixture();
    const live = shapeIn(state, 'live');
    expect(weapons.shapeHits?.(state, live)).toBe(false);
    expect(asked).toEqual([live.id]);
  });

  it('is optional, and the stub holds none', () => {
    expect('shapeHits' in stubWeapons).toBe(false);
    const { state } = makeFixture();
    expect(stubModules().weapons.shapeHits?.(state, shapeIn(state, 'live'))).toBeUndefined();
  });
});

describe('shapeHits of the contract: the one way a rule that is not the weapons\' asks it', () => {
  it('with no door filled it is the word of `phase`: a live shape hits, one in its tell or armed does not', () => {
    const { state, ctx } = makeFixture();
    expect(PHASES.map((phase) => shapeHits(state, ctx, shapeIn(state, phase)))).toEqual(PHASES.map((phase) => phase === 'live'));
  });

  it('with the door filled the weapons\' answer stands, whatever the phase says: a live picture hits nothing', () => {
    for (const answer of [false, true]) {
      const asked: number[] = [];
      const { state, ctx } = makeFixture({ modules: { weapons: { ...stubWeapons, shapeHits: (_s, shape) => { asked.push(shape.id); return answer; } } } });
      const shapes = PHASES.map((phase) => shapeIn(state, phase));
      expect(shapes.map((shape) => shapeHits(state, ctx, shape))).toEqual(PHASES.map(() => answer));
      expect(asked).toEqual(shapes.map((shape) => shape.id));
    }
  });

  it('asks and writes nothing: the state and the shape stand as they stood', () => {
    const { state, ctx } = makeFixture();
    const live = shapeIn(state, 'live');
    state.shapes = [live];
    const before = hashState(state);
    const shapeBefore = JSON.stringify(live);
    shapeHits(state, ctx, live);
    expect(hashState(state)).toBe(before);
    expect(JSON.stringify(live)).toBe(shapeBefore);
  });
});
