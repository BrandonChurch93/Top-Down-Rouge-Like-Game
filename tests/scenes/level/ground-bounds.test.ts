// The legal ground on the ground's item and on a gate's (kit/REQUESTS.md R106, the floors' painter's two
// asks; the lead's mail of Dec 4, 2026, 11:07 AM MT: "the floors' painter asks that the ground's item carries
// bounds as a wall's item does under R80"; the floors' builder's mail of 11:50 AM MT: "a gate's item carries
// `bounds` as a wall's item does under R80 (today I tell its wall from the sign of y or x about the start)").
// As R80 has it on a wall: the state's own field.bounds, edge for edge, an open way as null, read at the
// picture and not kept. Every edge is read from the data or from the state; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { solidCapsule } from '../../../src/sim/contract/index';
import type { Bounds } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MAP_GATE, MAP_WALL } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A made-up state in every window of Phase 1, read from no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const TEST_MS = 60_000;
/** The two walled shapes' legal ground about the start (src/sim/field/maps.ts, boundsOf; BALANCE-feel.md l.304, l.306). */
const COURT = settingNumber('courtyard_size_L') / 2;
const BRIDGE = settingNumber('bridge_width_L') / 2;
const courtyard = (): Bounds => ({ x0: -COURT, y0: -COURT, x1: COURT, y1: COURT });
const bridge = (): Bounds => ({ x0: null, y0: -BRIDGE, x1: null, y1: BRIDGE });
const EDGES = ['x0', 'y0', 'x1', 'y1'] as const;
/** The radius of a gate laid for the test: the rider's, a length of the data, so the gate is seen and is no number typed. */
const GATE_R = settingNumber('rider_body_radius_L');

/** The demo scene with this legal ground (or none) and one gate in the middle of the view; the list of a first picture. */
function listed(window: (typeof PHASE_1_WINDOWS)[number], bounds: Bounds | undefined): { list: DrawItem[]; held: Bounds | undefined } {
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  if (bounds) state.field.bounds = bounds; else delete state.field.bounds;
  const v = state.view;
  state.field.solids = [{ id: PHASE_1_WINDOWS.length, class: MAP_GATE, shape: solidCapsule(v.x, v.y, GATE_R * 2, GATE_R * 2, 0) }];
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { list: copy(model.list(state, 0)), held: state.field.bounds };
}
const groundOf = (list: DrawItem[]): DrawItem => list.find((it) => it.kind === 'ground')!;
const gatesOf = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'solid' && it.look === MAP_GATE);

describe('the legal ground on the ground\'s item and on a gate\'s (R106)', () => {
  it('the ground and every gate carry the state\'s own bounds, edge for edge, an open way as null, in every window of Phase 1; beside them a wall alone carries any', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const make of [courtyard, bridge]) {
        const { list, held } = listed(window, make());
        const carriers = [groundOf(list), ...gatesOf(list)];
        expect(gatesOf(list).length, window).toBe(1);
        for (const it of carriers) {
          expect(it.bounds, `${window} ${it.kind} ${it.look}`).toBeDefined();
          for (const edge of EDGES) expect(it.bounds![edge], `${window} ${it.kind} ${edge}`).toBe(held![edge]);
          expect(it.bounds).toEqual(make());
        }
        for (const it of list) if (!carriers.includes(it) && !(it.kind === 'solid' && it.look === MAP_WALL)) expect(it.bounds, `${window} ${it.kind}`).toBeUndefined();
        // The state's own bounds are read, not written.
        expect(held).toEqual(make());
      }
    }
  }, TEST_MS);

  it('in a state with no legal ground neither carries any (RED CONTROL: the gate and the ground are listed all the same)', () => {
    for (const window of PHASE_1_WINDOWS) {
      const { list } = listed(window, undefined);
      expect(gatesOf(list).length, window).toBe(1);
      expect(groundOf(list), window).toBeDefined();
      for (const it of list) expect(it.bounds, `${window} ${it.kind}`).toBeUndefined();
    }
  }, TEST_MS);
});
