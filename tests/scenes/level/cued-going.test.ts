// One body, one edge cue, for a going as for a coming (the lead's YES of Dec 4, 2026, 12:30 AM MT, on the
// scene's ask (e): "the coming's rule mirrored for a going (the scene names goings in cuedBodies, the app lays
// no square while it does)"; src/contracts/level-scene.ts, LevelScene.cuedBodies: "every body whose edge cue
// of the scene's own those pictures list (an elite coming on; one soon going off where the scene lists its
// cue at the edge), and no other"). The app keeps a square of its own for an elite that withdrew while the
// warning stands (src/ui/edge-marker.ts, withdrawCues, by the id he had): while the scene lists his gold
// cue, the scene names that id at tick(); when the scene lists it no more, it names him no more and the
// app's square stands again. Held here: the ids it gives and the ids of the going cues in the pictures of
// that tick are one list, at every tick of a going through each edge. Every number is read from the data
// or from the state.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_GOING, eliteGoing } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

const SHARES = [0, 1 / 4, 1 / 2, 3 / 4] as const;
const EDGES = ['left', 'right', 'up', 'down'] as const;
type Edge = (typeof EDGES)[number];
/** A made-up run of a whole going through four edges in three windows: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const GOING_CUE_TEST_MS = 60_000;

/** Put a body a little inside one edge of the view, and well inside the three others. */
function putNear(state: State, e: Enemy, edge: Edge): void {
  const v = state.view;
  const near = e.radius;
  const x = edge === 'left' ? v.x - v.w / 2 + near : edge === 'right' ? v.x + v.w / 2 - near : v.x;
  const y = edge === 'up' ? v.y - v.h / 2 + near : edge === 'down' ? v.y + v.h / 2 - near : v.y;
  e.pos = { x, y };
  e.prev = { x, y };
  e.vel = { x: 0, y: 0 };
}
/** The rules take a body off and say so: the event, and the body out of the list. */
function withdraw(state: State, e: Enemy): SimEvent {
  state.enemies = state.enemies.filter((o) => o.id !== e.id);
  return { type: 'eliteWithdrawn', tick: state.clock.tick, id: e.id, body: e.body, hp: e.hp };
}
/** The ids of the going cues in the picture at `alpha`. */
const drawn = (model: SceneModel, state: State, alpha: number): number[] => model.list(state, alpha).filter((o) => o.kind === 'ring' && o.look === RING_GOING).map((o) => o.id);
/** Whether his going body is in the picture at `alpha`. */
const bodyDrawn = (model: SceneModel, state: State, id: number, alpha: number): boolean => model.list(state, alpha).some((o) => o.kind === 'enemy' && o.id === id);

/** The demo state with one elite a little inside an edge, seen alive for one tick. */
function begin(name: (typeof PHASE_1_WINDOWS)[number], edge: Edge): { state: State; model: SceneModel; e: Enemy } {
  const state = demoScene(aspectOf(name)).state;
  const e = state.enemies.find((o) => ELITE_FORMS.includes(o.form))!;
  putNear(state, e, edge);
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, e };
}

describe('whose going cue the scene lists, said at the tick (cuedBodies)', () => {
  const lasts = ticksOf(eliteGoing().lastS);

  it('names nobody for an elite that lives on the field, and him from the tick he is taken off', () => {
    const { state, model, e } = begin(PHASE_1_WINDOWS[0], 'right');
    // RED CONTROL: alive and in sight he has no cue of the scene's, and is not named.
    expect(model.cuedBodies()).toEqual([]);
    expect(drawn(model, state, 0)).toEqual([]);
    state.clock.tick++;
    model.tick(state, [withdraw(state, e)]);
    expect(drawn(model, state, 0)).toEqual([e.id]);
    expect(model.cuedBodies()).toEqual([e.id]);
  }, GOING_CUE_TEST_MS);

  it('is the list of the going cues in every picture of that tick, through each edge and in every window of Phase 1, to the tick he is off and after it', () => {
    for (const name of PHASE_1_WINDOWS) for (const edge of EDGES) {
      const { state, model, e } = begin(name, edge);
      state.clock.tick++;
      model.tick(state, [withdraw(state, e)]);
      let named = 0;
      let bare = 0;
      let after = 0;
      for (let n = 0; n <= lasts; n++) {
        const where = `${name}, ${edge}, ${n} ticks after he was taken off`;
        const said = [...model.cuedBodies()];
        for (const alpha of SHARES) expect(drawn(model, state, alpha), `${where}, alpha ${alpha}`).toEqual(said);
        if (said.length > 0) {
          expect(said, where).toEqual([e.id]);
          // Once he is named no more he is not named again: the app's square stands from there on.
          expect(after, where).toBe(0);
          named++;
        } else {
          after++;
          // Not named, he is in no picture of the tick at its end: the cue is not dropped under a body in sight.
          if (bodyDrawn(model, state, e.id, 1)) bare++;
        }
        state.clock.tick++;
        model.tick(state, []);
      }
      // He is named for a part of his going and not for the whole of the warning: he is off before its end.
      expect(named, `${name}, ${edge}`).toBeGreaterThan(0);
      expect(after, `${name}, ${edge}`).toBeGreaterThan(0);
      expect(bare, `${name}, ${edge}`).toBe(0);
    }
  }, GOING_CUE_TEST_MS);

  it('names nobody with the Guide arrows off, and him again with them on; nobody after a reset', () => {
    const { state, model, e } = begin(PHASE_1_WINDOWS[0], 'left');
    state.clock.tick++;
    model.tick(state, [withdraw(state, e)]);
    expect(model.cuedBodies()).toEqual([e.id]);
    model.setGuideArrows(false);
    expect(model.cuedBodies()).toEqual([]);
    expect(drawn(model, state, 0)).toEqual([]);
    // His body goes off as before.
    expect(bodyDrawn(model, state, e.id, 0)).toBe(true);
    model.setGuideArrows(true);
    expect(model.cuedBodies()).toEqual([e.id]);
    expect(drawn(model, state, 0)).toEqual([e.id]);
    model.reset();
    expect(model.cuedBodies()).toEqual([]);
  }, GOING_CUE_TEST_MS);
});
