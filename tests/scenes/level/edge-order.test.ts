// Where a walled map's edge lies in the list (kit/REQUESTS.md R99; the lead's ruling of Dec 4, 2026, 10:30 AM
// MT: "R99 as picked": the map's walls and gates listed after the floor's paint, under every body). A wall
// has a height: paint that lies on the floor (a danger mark, a ground shape of the knight's, a revive's floor
// paint, the ring of his safety) never lies over it, and everything that stands or lies loose is over it.
// Every place is read from the state's view; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, solidCapsule, ticksOf } from '../../../src/sim/contract/index';
import type { Bounds, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, MAP_GATE, MAP_WALL, RIDER_FORM, RING_REVIVE_FLOOR, isGroundShape, isKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { isWallFoot } from '../../../src/scenes/level/wall-foot';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The machine's time for a test that lists the demo state in every window (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const TEST_MS = 60_000;
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** The kinds that lie on the floor, under the edge; and those over it: the loose things, the bodies and all above them. */
const UNDER: readonly ItemKind[] = ['ground', 'arena', 'warning', 'hazard'];
const OVER: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'health', 'shot', 'trace', 'spark', 'burst', 'number'];

/** The edge that stands over the floor's paint: a wall's foot (wall-foot.ts, R116) is the same item listed under the marks, and is not it. */
const isEdge = (it: DrawItem): boolean => it.kind === 'solid' && (it.look === MAP_WALL || it.look === MAP_GATE) && !isWallFoot(it);

/**
 * The demo state with the rules' safety running, a ground shape of the knight's about him, a danger mark on
 * him and a gate in the upper edge. `walled`: a legal ground that is the middle half of the view each way, so
 * the view shows all four walls and every body of the demo all the same; else no legal ground, and a wall
 * laid among the solids beside the gate.
 */
function laid(name: (typeof PHASE_1_WINDOWS)[number], walled: boolean): { state: State; events: SimEvent[] } {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const v = state.view;
  const first = state.shapes![0]!;
  state.shapes!.push({ ...first, id: first.id + 1, slot: first.slot + 1, weapon: GROUND_SHAPE_LOOKS[1]!, shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: riderRadius() * 2 } });
  state.rider.reviveSafetyUntil = state.clock.tick + ticksOf(settingNumber('revive_safety_s'));
  addHazard(state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'live', shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: riderRadius() * 2 }, liveAt: state.clock.tick, endAt: state.clock.tick + ticksOf(1), once: false, own: {} });
  const top = v.y - v.h / 4;
  const depth = settingNumber('camera_wall_overscan_L');
  const bounds: Bounds = { x0: v.x - v.w / 4, y0: top, x1: v.x + v.w / 4, y1: v.y + v.h / 4 };
  const gate = { id: PHASE_1_WINDOWS.length, class: MAP_GATE, shape: solidCapsule(v.x, top - depth / 2, depth * 2, depth, 0) };
  if (walled) {
    state.field.bounds = bounds;
    state.field.solids = [gate];
  } else {
    delete state.field.bounds;
    state.field.solids = [gate, { id: PHASE_1_WINDOWS.length + 1, class: MAP_WALL, shape: solidCapsule(v.x, v.y + v.h / 4 + depth / 2, v.w, depth, 0) }];
  }
  return { state, events: [...dev.events, { type: 'revived', tick: state.clock.tick }] };
}

describe('a walled map\'s edge in the list (R99)', () => {
  for (const walled of [true, false]) {
    const what = walled ? 'the walls laid from the legal ground and a gate' : 'with no legal ground, a wall and a gate among the solids';
    it(`${what}: after everything that lies on the floor (marks, ground shapes, a revive's floor paint, the safety's ring), before the loose things, every body and the knight; the gate after the walls`, () => {
      for (const name of PHASE_1_WINDOWS) {
        const { state, events } = laid(name, walled);
        const model = new SceneModel();
        model.tick(state, events);
        for (const alpha of ALPHAS) {
          const list = copy(model.list(state, alpha));
          const edges = list.filter(isEdge);
          const walls = edges.filter((it) => it.look === MAP_WALL);
          const gates = edges.filter((it) => it.look === MAP_GATE);
          expect(walls.length, name).toBeGreaterThan(0);
          expect(gates.length, name).toBe(1);
          const firstEdge = Math.min(...edges.map((it) => list.indexOf(it)));
          const lastEdge = Math.max(...edges.map((it) => list.indexOf(it)));
          // The edge is one run of the list: nothing else between its first item and its last.
          expect(lastEdge - firstEdge + 1, name).toBe(edges.length);
          // What lies on the floor, each kind met: before the edge's first item.
          const floor = [
            ...list.filter((it) => UNDER.includes(it.kind) && it.line !== true),
            ...list.filter((it) => it.kind === 'shape' && isGroundShape(it.look)),
            ...list.filter((it) => it.kind === 'ring' && it.look === RING_REVIVE_FLOOR),
            ...list.filter((it) => it.kind === 'rider' && it.form === RIDER_FORM.safetyRing),
          ];
          expect(floor.some((it) => it.kind === 'hazard'), name).toBe(true);
          expect(floor.some((it) => it.kind === 'shape'), name).toBe(true);
          expect(floor.some((it) => it.kind === 'ring'), name).toBe(true);
          expect(floor.some((it) => it.kind === 'rider'), name).toBe(true);
          for (const it of floor) expect(list.indexOf(it), `${name} ${it.kind} ${it.look}`).toBeLessThan(firstEdge);
          // What stands or lies loose, and the knight: after its last.
          const over = [...list.filter((it) => OVER.includes(it.kind)), ...list.filter(isKnight)];
          expect(over.some((it) => it.kind === 'enemy'), name).toBe(true);
          expect(over.some((it) => it.kind === 'gem'), name).toBe(true);
          for (const it of over) expect(list.indexOf(it), `${name} ${it.kind}`).toBeGreaterThan(lastEdge);
          // The gate over the walls, as before (map-gate.test.ts).
          expect(list.indexOf(gates[0]!), name).toBeGreaterThan(Math.max(...walls.map((w) => list.indexOf(w))));
        }
      }
    }, TEST_MS);
  }
});
