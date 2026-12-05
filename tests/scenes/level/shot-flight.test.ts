// A MISSILE SAYS ITS FLIGHT (the effects' painter's ask by the mapper's row O1398; the lead's ruling of
// Dec 5, 2026, 6:15 AM MT: "what a shot is owed more (how far flown, its way, the bow's mouth) keeps its
// place in your T48"; src/scenes/level/shot-flights.ts; kinds.ts, DrawItem.from and DrawItem.flown).
// WHAT IS HELD: an item of the kind `shot` says its way in `angle`, and from the first tick the scene saw
// the missile the bow's mouth in `from` (the first end of its capsule at that tick, kept as it flies on) and
// the length of the way behind its head in `flown` (the path's, between two ticks as its head is). A
// missile that stands for a tick keeps its way; one the scene saw at no tick says its way and no more; a
// second missile under the id of one that is gone begins anew; no other item says either.
// No number of the game is typed: every length is the knight's radius, the ways are the test's own.
import { describe, expect, it } from 'vitest';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
const R = riderRadius();
/** The made flight: the step of a tick in the knight's radii, the ticks flown, the ticks a made shot lives. */
const AT = { step: 0.5, ticks: 6, span: 60 } as const;
/** The ways of the test's own: along the row, up the screen, and a slant. */
const WAYS = [0, -Math.PI / 2, Math.PI * 0.75] as const;
const ALPHAS = [0, 0.25, 1] as const;

function bed(): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  dev.state.hazards = [];
  return { state: dev.state, model: new SceneModel() };
}

/** A missile as its maker lays one: live, spent by its first hit, a capsule from the place it was to the place it is. */
function loose(state: State, x: number, y: number, way: number): Hazard {
  const tick = state.clock.tick;
  const step = R * AT.step;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a missile of the test', class: 'Hit', phase: 'live',
    shape: { kind: 'capsule', x0: x, y0: y, x1: x + Math.cos(way) * step, y1: y + Math.sin(way) * step, r: R / 4 },
    liveAt: tick, endAt: tick + AT.span, once: true, own: {}, tellAt: tick,
  });
}

/** One tick of its flight on: the place it is becomes the place it was. */
function fly(h: Hazard, way: number, step = R * AT.step): void {
  const s = h.shape;
  if (s.kind !== 'capsule') throw new Error('the made missile is a capsule');
  h.shape = { kind: 'capsule', x0: s.x1, y0: s.y1, x1: s.x1 + Math.cos(way) * step, y1: s.y1 + Math.sin(way) * step, r: s.r };
}

const shotOf = (model: SceneModel, state: State, h: Hazard, alpha: number): DrawItem =>
  copy(model.list(state, alpha)).find((o) => o.kind === 'shot' && o.id === h.id)!;

describe('a missile says its flight (DrawItem.from, DrawItem.flown, the way in `angle`)', () => {
  it('from its first tick: the mouth where it was first seen to leave from, its way, and the path behind its head, between two ticks as its head is', () => {
    for (const way of WAYS) {
      const { state, model } = bed();
      const { x, y } = state.rider.pos;
      const mouth = { x: x + R * 3, y: y - R * 3 };
      const h = loose(state, mouth.x, mouth.y, way);
      const step = R * AT.step;
      for (let i = 0; i < AT.ticks; i++) {
        if (i > 0) { state.clock.tick++; fly(h, way); }
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const item = shotOf(model, state, h, alpha);
          expect(item).toBeDefined();
          expect(item.angle).toBeCloseTo(way, 12);
          expect(item.from).toEqual(mouth);
          expect(item.flown!).toBeCloseTo((i + alpha) * step, 12);
          // On a straight flight the path is the line from the mouth to the head as drawn.
          expect(Math.hypot(item.x - mouth.x, item.y - mouth.y)).toBeCloseTo(item.flown!, 12);
        }
      }
    }
  }, TEST_MS);

  it('a missile that turns: the mouth stays, the way is its last step\'s, the way flown is the path\'s and not the straight line\'s', () => {
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const mouth = { x: x + R * 3, y };
    const h = loose(state, mouth.x, mouth.y, WAYS[0]);
    model.tick(state, []);
    state.clock.tick++;
    fly(h, WAYS[1]);
    model.tick(state, []);
    const item = shotOf(model, state, h, 1);
    const step = R * AT.step;
    expect(item.from).toEqual(mouth);
    expect(item.angle).toBeCloseTo(WAYS[1], 12);
    expect(item.flown!).toBeCloseTo(step + step, 12);
    expect(Math.hypot(item.x - mouth.x, item.y - mouth.y)).toBeLessThan(item.flown!);
    // It stands for a tick: the way it had, and no length more.
    state.clock.tick++;
    fly(h, WAYS[1], 0);
    model.tick(state, []);
    const still = shotOf(model, state, h, 1);
    expect(still.angle).toBeCloseTo(WAYS[1], 12);
    expect(still.flown!).toBeCloseTo(step + step, 12);
    expect(still.from).toEqual(mouth);
  }, TEST_MS);

  it('a missile the scene saw at no tick says its way and no mouth; one under the id of a missile that is gone begins anew; reset() forgets; no other item says either', () => {
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const h = loose(state, x + R * 3, y, WAYS[2]);
    // Shown by hand: no tick of the model.
    const bare = shotOf(model, state, h, 0);
    expect(bare.angle).toBeCloseTo(WAYS[2], 12);
    expect(bare.from).toBeUndefined();
    expect(bare.flown).toBeUndefined();
    model.tick(state, []);
    state.clock.tick++;
    fly(h, WAYS[2]);
    model.tick(state, []);
    expect(shotOf(model, state, h, 0).flown!).toBeCloseTo(R * AT.step, 12);
    for (const o of model.list(state, 0)) if (o.kind !== 'shot') { expect(o.from).toBeUndefined(); expect(o.flown).toBeUndefined(); }
    // Gone for a tick, then a missile under the same id elsewhere: its own mouth, no length behind it.
    const kept = state.hazards;
    state.hazards = [];
    state.clock.tick++;
    model.tick(state, []);
    const s = h.shape;
    if (s.kind !== 'capsule') throw new Error('the made missile is a capsule');
    const again = { x: s.x1, y: s.y1 };
    fly(h, WAYS[0]);
    state.hazards = kept;
    state.clock.tick++;
    model.tick(state, []);
    const anew = shotOf(model, state, h, 0);
    expect(anew.from).toEqual(again);
    expect(anew.flown).toBe(0);
    // reset() forgets the flight: the mouth is where it is seen next.
    state.clock.tick++;
    fly(h, WAYS[0]);
    model.reset();
    model.tick(state, []);
    const after = shotOf(model, state, h, 0);
    expect(after.from).toEqual({ x: again.x + R * AT.step, y: again.y });
    expect(after.flown).toBe(0);
  }, TEST_MS);
});
