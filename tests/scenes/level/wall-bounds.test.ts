// R80 (the floors' painter's request, ruled YES by the lead as a working ruling, Dec 4, 2026, 2:56 AM MT):
// "on the MAP_WALL item a field bounds = the state's own field.bounds (the legal ground's four edges in L:
// x0, y0, x1, y1; null where the way is open), read and not kept, as lordRing is on the ground's item. The
// contract agent writes the field in src/contracts/world.ts, YOU fill it in mapWalls, the painter reads it".
// Here: every wall the scene lays from the bounds carries them, edge for edge, and no other item does.
// The item is read as the scene's own (kinds.ts, DrawItem.bounds): the contract's word for it
// (src/contracts/world.ts, WorldItem.bounds) is the contract agent's rev, and the two ride one trial.
// Every edge is read from the data or from the state; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { solidCapsule } from '../../../src/sim/contract/index';
import type { Bounds, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MAP_GATE, MAP_WALL } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** How far past a wall's inner face the camera shows at the most (BALANCE-feel.md l.175). */
const PAST = settingNumber('camera_wall_overscan_L');
/** The two walled shapes' legal ground about the start (src/sim/field/maps.ts, boundsOf; BALANCE-feel.md l.304, l.306). */
const COURT = settingNumber('courtyard_size_L') / 2;
const BRIDGE = settingNumber('bridge_width_L') / 2;
const courtyard = (): Bounds => ({ x0: -COURT, y0: -COURT, x1: COURT, y1: COURT });
const bridge = (): Bounds => ({ x0: null, y0: -BRIDGE, x1: null, y1: BRIDGE });
const EDGES = ['x0', 'y0', 'x1', 'y1'] as const;
/** A made-up state in every window of Phase 1, read from no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const BOUNDS_TEST_MS = 60_000;

/** The view put where it shows most past the walls it can meet: each corner of the legal ground, or its rail. */
function places(b: Bounds, v: State['view']): { x: number; y: number }[] {
  const xs = b.x0 !== null && b.x1 !== null ? [b.x0 - PAST + v.w / 2, b.x1 + PAST - v.w / 2] : [v.x];
  const ys = b.y0 !== null && b.y1 !== null ? [b.y0 - PAST + v.h / 2, b.y1 + PAST - v.h / 2] : [v.y];
  return xs.flatMap((x) => ys.map((y) => ({ x, y })));
}
function listAt(model: SceneModel, state: State, events: Parameters<SceneModel['tick']>[1]): DrawItem[] {
  model.tick(state, events);
  return copy(model.list(state, 0));
}
const wallsOf = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'solid' && it.look === MAP_WALL);

describe('the legal ground on a map\'s wall (R80)', () => {
  it('every wall laid from the bounds carries the state\'s own bounds, edge for edge, an open way as null; beside the ground and a gate (R106) no other item carries any, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      for (const make of [courtyard, bridge]) {
        const dev = demoScene(aspectOf(name));
        const state = dev.state;
        const laid = make();
        state.field.bounds = laid;
        let met = 0;
        for (const to of places(laid, state.view)) {
          state.view.x = to.x;
          state.view.y = to.y;
          const list = listAt(new SceneModel(), state, dev.events);
          const walls = wallsOf(list);
          expect(walls.length, name).toBeGreaterThan(0);
          met += walls.length;
          for (const w of walls) {
            const on = w.bounds;
            expect(on, name).toBeDefined();
            for (const edge of EDGES) expect(on![edge], `${name} ${edge}`).toBe(state.field.bounds![edge]);
            expect(on).toEqual(make());
          }
          // Beside the walls the ground's item and a gate's carry them (R106; ground-bounds.test.ts); no other does.
          for (const it of list) if (!walls.includes(it) && it.kind !== 'ground' && !(it.kind === 'solid' && it.look === MAP_GATE)) expect(it.bounds, `${name} ${it.kind}`).toBeUndefined();
        }
        expect(met).toBeGreaterThan(0);
        // The state's own bounds are read, not written.
        expect(state.field.bounds).toEqual(make());
      }
    }
  }, BOUNDS_TEST_MS);

  it('a wall drawn as it lies among the solids, in a state with no legal ground, carries none (RED CONTROL: the same model, the bounds taken away, carries none on any item it uses again)', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    const laid = courtyard();
    state.field.bounds = laid;
    const to = places(laid, state.view)[0]!;
    state.view.x = to.x;
    state.view.y = to.y;
    const before = wallsOf(listAt(model, state, dev.events));
    expect(before.length).toBeGreaterThan(0);
    for (const w of before) expect(w.bounds).toEqual(courtyard());
    // The bounds taken away and a wall laid among the solids: the same model lists it by the solid alone.
    delete state.field.bounds;
    const v = state.view;
    state.field.solids = [{ id: PHASE_1_WINDOWS.length, class: MAP_WALL, shape: solidCapsule(v.x + v.w / 2 - PAST / 2, v.y, v.h, PAST, Math.PI / 2) }];
    state.clock.tick += 1;
    const after = listAt(model, state, []);
    expect(wallsOf(after).length).toBe(1);
    for (const it of after) expect(it.bounds, it.kind).toBeUndefined();
  }, BOUNDS_TEST_MS);
});
