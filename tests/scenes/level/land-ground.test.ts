// The floors' wiring (the lead's word T22 LANDED of Dec 3, 2026): the model gives the ground's item the code
// of the land the run's level lies in, the ground's row of the draw table lays that land's floor (lands.ts)
// and the first land's ground of Phase 1, the stand-ins of the floors are in the scene's list, and a painter
// of src/world/ named for one land's ground takes that land's stand-in off the list and no other's.
// Every expected word and number is read from the data, from the state or from the scene's own lists.
import { afterEach, describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { parseLevelId } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { blankItem } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { FIRST_LAND, LAND_FLOORS, LAND_STAND_INS, landFloor, landFloorParts } from '../../../src/scenes/level/lands';
import { SceneModel } from '../../../src/scenes/level/model';
import { groundStandIn } from '../../../src/scenes/level/parts';
import { COLOUR } from '../../../src/scenes/level/standin-style';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { DRAW_TABLE, GROUND_LOOKS, casesOf, layItem, standInIdsLeft, wholeKindPainted } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

const CODES = levels.map((l) => l.code!);

/** The demo state as a level of the land `code`: the land's code in the place of the state's own. */
function stateOf(code: string, window: string = PHASE_1_WINDOWS[0]): State {
  const state = demoScene(aspectOf(window)).state;
  const start = state.meta.start;
  const own = levels.find((l) => l.number === parseLevelId(start.level).land)!.code!;
  start.level = start.level.replace(own, code) as typeof start.level;
  return state;
}

function groundOf(model: SceneModel, state: State): DrawItem {
  state.clock.tick++;
  model.tick(state, []);
  return copy(model.list(state, 0.5))[0]!;
}

function laid(item: DrawItem): Part[] {
  const rec = recorder();
  expect(layItem(item, rec.sink)).toBe(false);
  expect(rec.pictures).toEqual([]);
  return rec.parts;
}

const named: string[] = [];
function paint(look: string): void {
  register('ground', look, ANY, () => {});
  named.push(look);
}
afterEach(() => {
  for (const look of named) unregister('ground', look, ANY);
  named.length = 0;
});

describe('the ground of a level, by its land', () => {
  it('carries the code of the land the run\'s level lies in, for every land of the data', () => {
    expect(CODES.length).toBeGreaterThan(1);
    expect(CODES[0]).toBe(FIRST_LAND);
    for (const code of CODES) {
      const ground = groundOf(new SceneModel(), stateOf(code));
      expect([ground.kind, ground.look, ground.form]).toEqual(['ground', code, '']);
    }
    // One model, a run after another: the land is read from the state at hand, not kept from the last.
    const model = new SceneModel();
    for (const code of [...CODES].reverse()) expect(groundOf(model, stateOf(code)).look).toBe(code);
  });

  it('says a land the data lacks aloud, by its number', () => {
    const state = stateOf(FIRST_LAND);
    const beyond = levels.length + 1;
    const start = state.meta.start;
    start.level = start.level.replace(FIRST_LAND, FIRST_LAND.replace(/[0-9]+$/, String(beyond))) as typeof start.level;
    expect(() => groundOf(new SceneModel(), state)).toThrow(new RegExp(`land ${beyond}`));
  });

  it('lays each land\'s own floor in each window of Phase 1, and the ground of Phase 1 for the first land', () => {
    for (const window of PHASE_1_WINDOWS) {
      const grounds = new Set<number>();
      for (const code of CODES) {
        const ground = groundOf(new SceneModel(), stateOf(code, window));
        const parts = laid(ground);
        expect(parts.length).toBeGreaterThan(1);
        const field = parts[0]!;
        // The flat field first, whole, over the view and past it.
        expect([field.shape, field.x, field.y, field.alpha]).toEqual(['box', ground.x, ground.y, 1]);
        expect(field.sx).toBeGreaterThan(ground.x2);
        expect(field.sy).toBeGreaterThan(ground.y2);
        if (code === FIRST_LAND) {
          expect(field.colour).toBe(COLOUR.ground);
        } else {
          expect(field.colour).toBe(landFloor(code).base);
          const rec = recorder();
          landFloorParts(ground, rec.sink);
          expect(parts).toEqual(rec.parts);
        }
        grounds.add(field.colour);
      }
      // No two lands on one ground.
      expect(grounds.size).toBe(CODES.length);
    }
  });

  it('lays the first land\'s ground for an item with no land, and says an unknown code aloud', () => {
    const state = stateOf(FIRST_LAND);
    const first = groundOf(new SceneModel(), state);
    expect(laid({ ...first, look: '' })).toEqual(laid(first));
    expect(() => laid({ ...first, look: 'no_such_land' })).toThrow(/no_such_land/);
    expect(() => laid({ ...blankItem(), kind: 'ground', look: 'no_such_land' })).toThrow(/no_such_land/);
  });
});

describe('the stand-ins of the floors, wired', () => {
  it('stand in the scene\'s list, after the stand-ins of every level, in the plan\'s order', () => {
    expect(LAND_STAND_INS.length).toBe(levels.length - 1);
    expect(STAND_INS.slice(-LAND_STAND_INS.length)).toEqual([...LAND_STAND_INS]);
    expect(LAND_STAND_INS.map((s) => s.id)).toEqual(LAND_FLOORS.map((f) => f.standIn));
    expect(LAND_FLOORS.map((f) => f.land)).toEqual(CODES.slice(1));
  });

  it('are the ground\'s row: one look a land, one stand-in a look, in the same order', () => {
    expect([...GROUND_LOOKS]).toEqual(CODES);
    expect(casesOf('ground')).toEqual(CODES.map((code) => [code, '']));
    expect(DRAW_TABLE.ground.standIns).toEqual(CODES.map((code) => groundStandIn(code)));
    for (const id of DRAW_TABLE.ground.standIns) expect(STAND_INS.some((s) => s.id === id), id).toBe(true);
  });

  it('leave the list land by land: a painter of one land\'s ground takes that land\'s stand-in and no other\'s', () => {
    const all = CODES.map((code) => groundStandIn(code));
    for (const id of all) expect(standInIdsLeft().has(id), id).toBe(true);
    const one = CODES[CODES.length - 1]!;
    paint(one);
    expect(wholeKindPainted('ground')).toBe(false);
    for (const code of CODES) expect(standInIdsLeft().has(groundStandIn(code)), code).toBe(code !== one);
    // The painter answers for its land and the scene lays nothing of its own there; the others keep theirs.
    const ground = groundOf(new SceneModel(), stateOf(one));
    const rec = recorder();
    expect(layItem(ground, rec.sink)).toBe(true);
    expect(rec.parts).toEqual([]);
    expect(laid(groundOf(new SceneModel(), stateOf(FIRST_LAND))).length).toBeGreaterThan(1);
    // A painter of every ground: none of the floors' stand-ins is left.
    paint(ANY);
    expect(wholeKindPainted('ground')).toBe(true);
    for (const id of all) expect(standInIdsLeft().has(id), id).toBe(false);
  });
});
