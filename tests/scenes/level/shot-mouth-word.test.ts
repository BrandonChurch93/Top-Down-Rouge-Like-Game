// A MISSILE'S MOUTH AND WAY FLOWN, FROM THE RULES' OWN WORDS (T49: src/sim/contract/types.ts, Hazard.mouth and
// Hazard.flown; the lead's yes of Dec 5, 2026, 11:11 AM MT, on the effects' painter's ask by the mapper's row
// O1398). Where a shot's maker writes them the item of the kind `shot` says them, and the scene's own memory
// of the flight (shot-flights.ts: the place it first saw the missile come from, the path it saw) is not
// asked: so a missile the scene first sees in mid flight says its true mouth and its whole way. Where the
// maker writes neither, the memory stands (shot-flight.test.ts). No maker of main writes them yet (STATED):
// the missile here is laid by hand on the scene's demo state, as the contract words its maker.
// WHICH END (T51, the same lines of types.ts, on the second boss roles' builder's question of Dec 6, 2026,
// 1:36 AM MT): "a shot is laid each tick as the piece of its line flown in that tick, and `flown` is the way
// from the mouth to the first end of the piece laid on that tick (the place of `prev`), not to the shot's
// place now. So it is nought on the tick of the release, whose piece runs from the mouth". The head of a
// picture between two ticks is that and the picture's share of the tick's piece. RED before this row: the
// scene read the word as the way to the shot's place now, a whole step short on a maker of this wording.
// The rule reads no view: the bed is laid at no view by name.
// No number of the game is typed: every length is the knight's radius, the ways are the test's own.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, addHazard } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
const R = riderRadius();
/** The made flight: the step of a tick in the knight's radii, the ticks flown, the ticks a made shot lives, the ticks flown before the scene's first look. */
const AT = { step: 0.5, ticks: 6, span: 60, unseen: 3 } as const;
const WAYS = [0, -Math.PI / 2, Math.PI * 0.75] as const;
const ALPHAS = [0, 0.25, 1] as const;
const STEP = R * AT.step;

function bed(): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  dev.state.hazards = [];
  return { state: dev.state, model: new SceneModel() };
}

/** A missile at its release as the contract words its maker: the tick's piece runs from its mouth, and nought lies behind that piece. */
function release(state: State, x: number, y: number, words: boolean, way: number): Hazard {
  const tick = state.clock.tick;
  const h = addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a missile of the test', class: 'Hit', phase: 'live',
    shape: { kind: 'capsule', x0: x, y0: y, x1: x + Math.cos(way) * STEP, y1: y + Math.sin(way) * STEP, r: R / 4 },
    liveAt: tick, endAt: tick + AT.span, once: true, own: {}, tellAt: tick,
  });
  if (words) {
    h.mouth = { x, y };
    h.flown = 0;
  }
  return h;
}

/** One tick of its flight on: the place it is becomes the first end of the new piece, and its maker adds the piece it leaves behind to the way flown. */
function fly(h: Hazard, way: number): void {
  const s = h.shape;
  if (s.kind !== 'capsule') throw new Error('the made missile is a capsule');
  if (h.flown !== undefined) h.flown += Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
  h.shape = { kind: 'capsule', x0: s.x1, y0: s.y1, x1: s.x1 + Math.cos(way) * STEP, y1: s.y1 + Math.sin(way) * STEP, r: s.r };
}

const shotOf = (model: SceneModel, state: State, h: Hazard, alpha: number): DrawItem =>
  copy(model.list(state, alpha)).find((o) => o.kind === 'shot' && o.id === h.id)!;

describe('a missile says its mouth and its way flown from the rules\' own words, where its maker writes them', () => {
  it('first seen in mid flight: the maker\'s mouth and the whole way behind its head, not the place and the way the scene saw', () => {
    for (const way of WAYS) {
      const { state, model } = bed();
      const { x, y } = state.rider.pos;
      const mouth = { x: x + R * 3, y: y - R * 3 };
      const h = release(state, mouth.x, mouth.y, true, way);
      // It flies before the scene's first look at the state.
      for (let i = 0; i < AT.unseen; i++) { state.clock.tick++; fly(h, way); }
      for (let i = AT.unseen; i < AT.unseen + AT.ticks; i++) {
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const item = shotOf(model, state, h, alpha);
          expect(item).toBeDefined();
          expect(item.from).toEqual(mouth);
          // The pieces behind this tick's piece, and the picture's share of this one.
          expect(item.flown!).toBeCloseTo((i + alpha) * STEP, 12);
          // On a straight flight the way flown is the line from the mouth to the head as drawn.
          expect(Math.hypot(item.x - mouth.x, item.y - mouth.y)).toBeCloseTo(item.flown!, 12);
          expect(item.angle).toBeCloseTo(way, 12);
        }
        state.clock.tick++;
        fly(h, way);
      }
    }
  }, TEST_MS);

  it('on the tick of its release the piece runs from its mouth: nought behind it at the tick\'s first picture, the picture\'s share of the piece after; the way flown is never under nought', () => {
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const h = release(state, x + R * 3, y - R * 3, true, WAYS[0]);
    model.tick(state, []);
    for (const alpha of ALPHAS) {
      const item = shotOf(model, state, h, alpha);
      expect(item.from).toEqual({ x: x + R * 3, y: y - R * 3 });
      expect(item.flown!).toBeCloseTo(alpha * STEP, 12);
      expect(item.flown!).toBeGreaterThanOrEqual(0);
      expect(Math.hypot(item.x - item.from!.x, item.y - item.from!.y)).toBeCloseTo(item.flown!, 12);
    }
  }, TEST_MS);

  it('RED CONTROL: the same flight with neither word says the place and the way the scene saw (its memory stands)', () => {
    const way = WAYS[0];
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const h = release(state, x + R * 3, y - R * 3, false, way);
    for (let i = 0; i < AT.unseen; i++) { state.clock.tick++; fly(h, way); }
    const s = h.shape;
    if (s.kind !== 'capsule') throw new Error('the made missile is a capsule');
    const seenFrom = { x: s.x0, y: s.y0 };
    model.tick(state, []);
    const item = shotOf(model, state, h, 1);
    expect(item.from).toEqual(seenFrom);
    expect(item.flown!).toBeCloseTo(STEP, 12);
  }, TEST_MS);
});
