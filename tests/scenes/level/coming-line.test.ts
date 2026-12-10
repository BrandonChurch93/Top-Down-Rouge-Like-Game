// The gold cue of an elite who stands on the line his cue is listed from (kinds.ts, RING_COMING; model.ts,
// tick: whose cue the pictures list). MEASURED by the marks' painter on Dec 9, 2026, 10:28 AM MT and by the
// scene on the same ride (judged/la1-1-none-seed-20261202-phone-upright, elite 645): his time began, he went
// out through the right edge and stood there with the time resting (the lead's ruling H1 of 8:56 AM MT), his
// place 1.977 to 2.089 L outside the edge; the line a cue is listed from stood at 2.04 L for him (the margin
// the rules bring one back at and his culled reach), and he stepped over it and back: his one cue was listed
// in 12 pieces, two of them one step long, six showings in 35 steps. The lead's ruling of 10:31 AM MT: "A cue
// that shows for one step or a few and goes again reads as a flicker at the edge, and that is a fault".
// THE CURE ASKED HERE (the scene's pick, said to the lead at 10:41 AM MT before it was built): SLACK ON THE
// LINE. A cue not listed is listed first inside the line, as before. A cue once listed stays listed until
// his place is his radius beyond the line.
// The cases, through each edge: he comes in for a share of his grace, goes out to the line and steps over it
// and back by a share of his radius, in runs as short as one tick, as elite 645 did: one cue, in every
// picture, his time resting; the app is told of him at each tick (cuedBodies). Then the slack from both
// sides; beyond it no cue; back inside the slack but outside the line, none yet; inside the line, his cue
// again with the time where it rested; and in the field it runs on to its end.
// No number of the game is typed: every length is one of the state's or the scene's times a share of the test's.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING, eliteComingFromL, eliteComingS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { RATIO } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** Shares of the way between two ticks a picture is asked at. */
const SHARES = [0, 0.5] as const;
/** The share of his grace he is in the field for before he goes out again. */
const IN_SHARE = 1 / 3;
/** How far inside and beyond the line he steps while he stands on it, in his radii: less than the slack. */
const HOVER = 0.25;
/** The runs he stands on the line in, as elite 645 did: ticks inside it, then ticks beyond it. Counts of the test's. */
const RUNS: readonly (readonly [number, number])[] = [[3, 6], [8, 2], [1, 5], [1, 4], [3, 1], [1, 1]];
/** The slack from both sides, in his radii: the cue stands at the first, and is gone at the second. */
const SLACK_HELD = 0.9;
const SLACK_PAST = 1.1;

const EDGES = ['left', 'right', 'up', 'down'] as const;
type Edge = (typeof EDGES)[number];
/** The way into the view through each edge. */
const INTO: Record<Edge, { dx: number; dy: number }> = { left: { dx: 1, dy: 0 }, right: { dx: -1, dy: 0 }, up: { dx: 0, dy: 1 }, down: { dx: 0, dy: -1 } };

/** Where a place lies that is `out` L outside an edge of the view (under 0: inside), at the middle of that edge. */
function placeAt(state: State, edge: Edge, out: number): { x: number; y: number } {
  const v = state.view;
  return { x: edge === 'left' ? v.x - v.w / 2 - out : edge === 'right' ? v.x + v.w / 2 + out : v.x, y: edge === 'up' ? v.y - v.h / 2 - out : edge === 'down' ? v.y + v.h / 2 + out : v.y };
}
/** Some of his box in the view: the rules' own word for "on screen". */
function onScreen(state: State, e: Enemy): boolean {
  const v = state.view;
  return Math.max(Math.abs(e.pos.x - v.x) - v.w / 2 - e.radius, Math.abs(e.pos.y - v.y) - v.h / 2 - e.radius) < 0;
}
/** One tick as the rules run a body, to the place given. */
function stepTo(state: State, e: Enemy, to: { x: number; y: number }): void {
  state.clock.tick++;
  e.prev = { x: e.pos.x, y: e.pos.y };
  if (e.onScreenTick < 0 && onScreen(state, e)) e.onScreenTick = state.clock.tick;
  e.pos = { ...to };
}
const cues = (model: SceneModel, state: State, alpha: number): DrawItem[] => copy(model.list(state, alpha).filter((o) => o.kind === 'ring' && o.look === RING_COMING));

describe('the gold cue of an elite who stands on the line his cue is listed from does not go on and off', () => {
  const grace = ticksOf(eliteComingS());
  const step = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s') * stepSeconds();
  const inTicks = Math.max(1, Math.floor(grace * IN_SHARE));

  for (const edge of EDGES) {
    it(`through ${edge}: one cue while he steps over the line and back, gone his radius beyond it, again inside it`, () => {
      let runs = 0;
      for (const n of PHASE_1_WINDOWS) {
        for (const form of ELITE_FORMS) {
          const said = `window ${n}, ${form}`;
          const state = demoScene(aspectOf(n)).state;
          // No strip: the field is the view, and the line is counted from the view's own edge.
          expect(state.view.base.hudTop).toBe(0);
          const e = state.enemies.find((o) => o.form === form)!;
          // THE LINE, as the scene has it: the margin the rules bring one back at and his culled reach.
          const line = eliteComingFromL() + e.radius * RATIO.cull;
          const hover = e.radius * HOVER;
          const start = placeAt(state, edge, settingNumber('spawn_ring_margin_L') + e.radius);
          e.pos = { ...start };
          e.prev = { ...start };
          e.vel = { x: 0, y: 0 };
          e.onScreenTick = -1;
          const model = new SceneModel();
          model.tick(state, []);
          /** The cue of this tick: in every picture and said to the app, or in none and not said. Its time, or null. */
          const cue = (at: string): number | null => {
            const where = `${said}, ${at}, tick ${state.clock.tick}`;
            const got = SHARES.map((alpha) => cues(model, state, alpha));
            for (const g of got) expect(g.length, where).toBe(got[0]!.length);
            expect(got[0]!.length, where).toBeLessThanOrEqual(1);
            expect([...model.cuedBodies()], `${where}: what the app is told`).toEqual(got[0]!.length === 1 ? [e.id] : []);
            return got[0]!.length === 1 ? got[0]![0]!.t : null;
          };
          const go = (out: number): void => { stepTo(state, e, placeAt(state, edge, out)); model.tick(state, []); };
          const outNow = (): number => { const p = placeAt(state, edge, 0); return (e.pos.x - p.x) * -INTO[edge].dx + (e.pos.y - p.y) * -INTO[edge].dy; };

          // In: until his place has been in the view for the share of his grace.
          let inFor = 0;
          while (inFor < inTicks) { go(outNow() - step); if (outNow() < 0) inFor++; expect(cue('coming in'), said).not.toBeNull(); }
          // Out again the way he came, to just inside the line: his cue stands, the time rests.
          while (outNow() + step < line - hover) { go(outNow() + step); expect(cue('going out'), said).not.toBeNull(); }
          go(line - hover);
          const rested = cue('inside the line');
          expect(rested, said).not.toBeNull();
          // RED CONTROL: the time began and is not spent.
          expect(rested!, said).toBeGreaterThan(0);
          expect(rested!, said).toBeLessThan(1);

          // ON THE LINE, over it and back: one cue at every tick, the time resting.
          for (const [inside, beyond] of RUNS) {
            for (let k = 0; k < inside; k++) { go(line - hover); expect(cue('on the line, inside it'), said).toBeCloseTo(rested!, 12); }
            for (let k = 0; k < beyond; k++) { go(line + hover); expect(cue(`on the line, ${HOVER} radii beyond it`), said).toBeCloseTo(rested!, 12); }
          }
          // THE SLACK, from both sides: his radius.
          go(line + e.radius * SLACK_HELD);
          expect(cue(`${SLACK_HELD} radii beyond the line`), said).toBeCloseTo(rested!, 12);
          go(line + e.radius * SLACK_PAST);
          expect(cue(`${SLACK_PAST} radii beyond the line`), said).toBeNull();
          // Back inside the slack and still beyond the line: no cue yet. A cue is listed first inside the line.
          for (let k = 0; k < RUNS.length; k++) { go(line + hover); expect(cue('beyond the line again, inside the slack'), said).toBeNull(); }
          // Inside the line: his cue again, the time where it rested.
          go(line - hover);
          expect(cue('inside the line again'), said).toBeCloseTo(rested!, 12);
          // In again: the time runs on to its end.
          let ended = false;
          while (outNow() > -e.radius) { go(outNow() - step); if (cue('coming in again') === null) { ended = true; break; } }
          for (let k = 0; k <= grace && !ended; k++) { go(outNow()); ended = cue('standing in the view') === null; }
          expect(ended, said).toBe(true);
          expect(outNow(), said).toBeLessThan(0);
          runs++;
        }
      }
      expect(runs).toBe(PHASE_1_WINDOWS.length * ELITE_FORMS.length);
    });
  }
});
