// The gold cue of an elite that comes on, goes out of the field again and comes back (kinds.ts, RING_COMING;
// model.ts, tick: the cue's time). The lead's ruling of Dec 9, 2026, 8:56 AM MT (H1), on the scene's read of
// five rides (work/reports/scene_builder.md, THE CUE'S TIME RUNS FROM THE FIRST TICK HIS PLACE IS IN THE
// FIELD: 7 of 43 cues were done with his place outside the field, every one of them one who came in and
// went out again): "The cues time rests on the steps his place is out of the field and runs on when it is
// in again. It agrees with my earlier yes that one who is never in the field keeps his cue at time 0."
// So the time asked here is counted in the ticks the rules have him and his place is in the field: a tick
// his place is in it gives its share between two ticks, as before; at a tick his place is out, the time
// stands at the whole ticks counted, for as long as he is out. The cue is done when the count is his
// arrival's grace, and so never on a tick his place is outside.
// The cases: through each edge of the field he comes in for a share of his grace, goes out again the way
// he came (with some of his box still in the field, and with none of it), stands there for longer than his
// grace, and comes in again.
// No number of the game is typed: every length is one of the state's times a share of the test's.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING, eliteComingS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** Shares of the way between two ticks a picture is asked at: no number of the game. */
const SHARES = [0, 0.5] as const;
/** A strip and zooms to try, as coming-field.test.ts tries them: shares of the test's own. */
const STRIP_SHARE = 0.125;
const ZOOMS = [1, 1.5] as const;
/** The share of his grace he is in the field for before he goes out again. */
const IN_SHARE = 1 / 3;
/** How far outside the edge his place stands while he is out, in his radii: some of his box in the field, and none. */
const OUT_BY = [0.5, 1.5] as const;
/** The share of how far out the rules bring one on that he starts at, and is never farther out than: inside where his cue is listed. */
const LISTED_SHARE = 0.9;

const EDGES = ['left', 'right', 'up', 'down'] as const;
type Edge = (typeof EDGES)[number];
/** The way into the field through each edge. */
const INTO: Record<Edge, { dx: number; dy: number }> = { left: { dx: 1, dy: 0 }, right: { dx: -1, dy: 0 }, up: { dx: 0, dy: 1 }, down: { dx: 0, dy: -1 } };

/** A rectangle of the world, in L. */
interface Box { left: number; right: number; top: number; bottom: number }
function viewOf(state: State): Box {
  const v = state.view;
  return { left: v.x - v.w / 2, right: v.x + v.w / 2, top: v.y - v.h / 2, bottom: v.y + v.h / 2 };
}
/** The field: the view, less the top strip the rules hold. */
function fieldOf(state: State): Box {
  const v = state.view;
  return { ...viewOf(state), top: v.y - v.h / 2 + v.base.hudTop * v.zoom };
}
const placeIn = (b: Box, e: Enemy): boolean => e.pos.x > b.left && e.pos.x < b.right && e.pos.y > b.top && e.pos.y < b.bottom;
const boxIn = (b: Box, e: Enemy): boolean => e.pos.x + e.radius > b.left && e.pos.x - e.radius < b.right && e.pos.y + e.radius > b.top && e.pos.y - e.radius < b.bottom;
/** How far inside an edge of a rectangle his place is (under 0: outside it). */
const inside = (b: Box, e: Enemy, edge: Edge): number => (edge === 'left' ? e.pos.x - b.left : edge === 'right' ? b.right - e.pos.x : edge === 'up' ? e.pos.y - b.top : b.bottom - e.pos.y);

/** The window at 1.00x with a strip, and a zoom that stands (coming-field.test.ts, withStrip). */
function withStrip(state: State, zoom: number): void {
  const base = state.view.base;
  expect(base.hudTop).toBe(0);
  base.hudTop = base.h * STRIP_SHARE;
  state.view.zoom = zoom;
  state.view.w = base.w * zoom;
  state.view.h = base.h * zoom;
}
/** One tick as the rules run a body (coming-field.test.ts, walk). */
function walk(state: State, e: Enemy, dx: number, dy: number): void {
  state.clock.tick++;
  e.prev = { x: e.pos.x, y: e.pos.y };
  if (e.onScreenTick < 0 && boxIn(viewOf(state), e)) e.onScreenTick = state.clock.tick;
  e.pos = { x: e.pos.x + dx, y: e.pos.y + dy };
}
const cues = (model: SceneModel, state: State, alpha: number): DrawItem[] => copy(model.list(state, alpha).filter((o) => o.kind === 'ring' && o.look === RING_COMING));

describe('the time of the gold cue rests while his place is out of the field and runs on when it is in again', () => {
  const grace = ticksOf(eliteComingS());
  const step = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s') * stepSeconds();
  const inTicks = Math.max(1, Math.floor(grace * IN_SHARE));

  for (const edge of EDGES) {
    for (const zoom of ZOOMS) {
      it(`through ${edge} at x${zoom}: in for a share of his grace, out again for longer than his grace, in again`, () => {
        let runs = 0;
        for (const n of PHASE_1_WINDOWS) {
          for (const form of ELITE_FORMS) {
            for (const outBy of OUT_BY) {
              const said = `window ${n}, x${zoom}, ${form}, ${outBy} radii out`;
              const state = demoScene(aspectOf(n)).state;
              withStrip(state, zoom);
              const e = state.enemies.find((o) => o.form === form)!;
              const field = fieldOf(state);
              const listedTo = (settingNumber('spawn_ring_margin_L') + e.radius) * LISTED_SHARE;
              const way = INTO[edge];
              // Outside the edge in the middle of it, where his cue is listed.
              const midX = (field.left + field.right) / 2;
              const midY = (field.top + field.bottom) / 2;
              const start = { x: edge === 'left' ? field.left - listedTo : edge === 'right' ? field.right + listedTo : midX, y: edge === 'up' ? field.top - listedTo : edge === 'down' ? field.bottom + listedTo : midY };
              e.pos = { ...start };
              e.prev = { ...start };
              e.vel = { x: 0, y: 0 };
              e.onScreenTick = -1;
              expect(placeIn(field, e), said).toBe(false);

              const model = new SceneModel();
              model.tick(state, []);
              // The ruling, kept by the test: the ticks the rules have him and his place is in the field.
              let counted = 0;
              let ended = false;
              const ask = (at: string): void => {
                const now = state.clock.tick;
                const isIn = placeIn(field, e) && e.onScreenTick >= 0;
                if (isIn) counted++;
                for (const alpha of SHARES) {
                  // A tick in the field gives its share; a tick out of it, the whole ticks counted.
                  const spent = counted === 0 ? 0 : (isIn ? counted - 1 + alpha : counted) / grace;
                  const got = cues(model, state, alpha);
                  const where = `${said}, ${at}, tick ${now} share ${alpha}, ${counted} counted, his place ${isIn ? 'in' : 'out'}`;
                  if (spent >= 1) {
                    expect(got, where).toEqual([]);
                    ended = true;
                    continue;
                  }
                  expect(got.length, where).toBe(1);
                  expect(got[0]!.t, `${where}: the time`).toBeCloseTo(spent, 12);
                  // The way he came by is kept, in the field and out of it again.
                  if (counted > 0) expect(got[0]!.angle, `${where}: the way`).toBeCloseTo(Math.atan2(way.dy, way.dx), 12);
                }
              };
              const go = (dx: number, dy: number, at: string): void => { walk(state, e, dx, dy); model.tick(state, []); ask(at); };
              ask('where he is first seen');

              // In: until his place has been in the field for the share of his grace.
              while (counted < inTicks) go(way.dx * step, way.dy * step, 'coming in');
              expect(ended, said).toBe(false);
              // Out again the way he came, to where he stands outside.
              const outL = Math.min(outBy * e.radius, listedTo);
              while (inside(field, e, edge) > -outL) go(-way.dx * step, -way.dy * step, 'going out');
              expect(placeIn(field, e), said).toBe(false);
              expect(boxIn(field, e), said).toBe(inside(field, e, edge) > -e.radius);
              // RED CONTROL: he was in the field for less than his grace, and the time rests from here on.
              const had = counted;
              expect(had).toBeGreaterThan(0);
              expect(had).toBeLessThan(grace);
              // Standing there for longer than his grace: his cue stands, the time rests.
              for (let k = 0; k < grace + grace; k++) go(0, 0, 'standing outside');
              expect(counted, said).toBe(had);
              expect(ended, said).toBe(false);
              // In again, and standing in the field until the cue is done: the time runs on from where it rested.
              while (inside(field, e, edge) < e.radius && !ended) go(way.dx * step, way.dy * step, 'coming in again');
              for (let k = 0; k <= grace && !ended; k++) go(0, 0, 'standing in the field');
              expect(ended, said).toBe(true);
              // Done on a tick his place is in the field, with his grace whole in the count.
              expect(placeIn(field, e), said).toBe(true);
              expect(counted, said).toBeGreaterThanOrEqual(grace);
              runs++;
            }
          }
        }
        expect(runs).toBe(PHASE_1_WINDOWS.length * ELITE_FORMS.length * OUT_BY.length);
      });
    }
  }
});
