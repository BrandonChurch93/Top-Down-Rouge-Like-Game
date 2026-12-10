// THE HOLD OF THE GOLD CUE IS ONE FUNCTION (src/scenes/level/model.ts, comingHold): the lead's order of Dec 9,
// 2026, 5:57 AM MT, on the marks' painter's mend of his tests, whose helper said the hold's lines over:
// "the hold as ONE exported function of the scene ... the model calling it, nothing drawn otherwise".
// So a test that lays a cue as the scene lists it asks the function. Held here: what the list lists as the
// second place of a cue IS the function's answer for his drawn place, his way, his radius and the field of the
// picture, in the four windows, with a screen and with none, with a strip and with none, through every edge,
// outside and inside. Where the place itself must lie is held by coming-border.test.ts (hudSafe's rectangle)
// and coming.test.ts, unchanged. Every length is a share of his radius; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING } from '../../../src/scenes/level/kinds';
import { SceneModel, comingHold } from '../../../src/scenes/level/model';
import type { ComingField } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, windowPx } from './run';

const WINDOWS = [...PHASE_1_WINDOWS, 'phoneSideways'] as const;
/** A strip and a zoom to try, as coming-border.test.ts tries them: shares of the test's own; 0: no strip. */
const STRIP_SHARE = 0.125;
const ZOOMS = [0, 1, 1.5] as const;
/** How far inside the edge he comes through he stands, in his radii (under 0: outside). */
const INSIDE = [-2, 0.5, 3] as const;
/** How far from the field's middle across his way he stands, in shares of half the field there (1: on its edge). */
const ACROSS = [0, 1] as const;

const EDGES = ['left', 'right', 'up', 'down'] as const;

/** The field of a picture: the view, less the top strip the rules hold. */
function fieldOf(state: State): ComingField {
  const v = state.view;
  return { left: v.x - v.w / 2, right: v.x + v.w / 2, top: v.y - v.h / 2 + v.base.hudTop * v.zoom, bottom: v.y + v.h / 2 };
}
function put(e: Enemy, x: number, y: number): void {
  e.pos = { x, y };
  e.prev = { x, y };
  e.vel = { x: 0, y: 0 };
  e.onScreenTick = -1;
}

describe('the hold of the gold cue is one function of the scene, and the list asks it', () => {
  it('the second place the list lists is comingHold\'s answer, at every edge, outside and inside, in the middle and at a corner', () => {
    let asked = 0;
    let held = 0;
    for (const n of WINDOWS) {
      for (const screen of [null, windowPx(n)]) {
        for (const zoom of ZOOMS) {
          for (const form of ELITE_FORMS) {
            for (const edge of EDGES) {
              for (const inside of INSIDE) {
                for (const across of ACROSS) {
                  const state = demoScene(aspectOf(n)).state;
                  if (zoom > 0) {
                    const base = state.view.base;
                    base.hudTop = base.h * STRIP_SHARE;
                    state.view.zoom = zoom;
                    state.view.w = base.w * zoom;
                    state.view.h = base.h * zoom;
                  }
                  const e = state.enemies.find((o) => o.form === form)!;
                  const f = fieldOf(state);
                  const inL = inside * e.radius;
                  const midX = (f.left + f.right) / 2;
                  const midY = (f.top + f.bottom) / 2;
                  const level = edge === 'left' || edge === 'right';
                  const x = edge === 'left' ? f.left + inL : edge === 'right' ? f.right - inL : midX + across * (f.right - midX);
                  const y = edge === 'up' ? f.top + inL : edge === 'down' ? f.bottom - inL : midY - across * (midY - f.top);
                  put(e, x, y);
                  const model = new SceneModel();
                  if (screen !== null) model.setScreen(screen.width, screen.height);
                  model.tick(state, []);
                  const cues = copy(model.list(state, 0).filter((o) => o.kind === 'ring' && o.look === RING_COMING));
                  const said = `window ${n}, ${screen === null ? 'no screen' : 'its screen'}, ${zoom > 0 ? `a strip at x${zoom}` : 'no strip'}, ${form}, through ${edge}, ${inside} radii in, ${across} across`;
                  // One whose box is in the field has no cue yet unheld: the rules have him not on screen here, so a cue stands.
                  expect(cues.length, said).toBe(1);
                  const cue = cues[0]!;
                  const upright = Math.abs(Math.sin(cue.angle)) > Math.abs(Math.cos(cue.angle));
                  // His way is the model's (the nearest edge), which this test does not name: at a corner it may be the other edge's.
                  if (across === 0) expect(upright, said).toBe(!level);
                  const pointL = screen === null ? 0 : 1 / Math.max(screen.width / state.view.w, screen.height / state.view.h);
                  const want = comingHold({ x: cue.x, y: cue.y, upright, radius: e.radius, field: f, pointL });
                  expect([cue.x2, cue.y2], said).toEqual([want.x, want.y]);
                  if (cue.x2 !== cue.x || cue.y2 !== cue.y) held++;
                  asked++;
                }
              }
            }
          }
        }
      }
    }
    expect(asked).toBe(WINDOWS.length * 2 * ZOOMS.length * ELITE_FORMS.length * EDGES.length * INSIDE.length * ACROSS.length);
    // RED CONTROL: the cases are not all of one whose place stands as it is.
    expect(held).toBeGreaterThan(0);
    expect(held).toBeLessThan(asked);
  });

  it('writes the object it is handed and gives it back, and makes one where none is handed', () => {
    const state = demoScene(aspectOf(WINDOWS[0])).state;
    const f = fieldOf(state);
    const e = state.enemies.find((o) => o.form === ELITE_FORMS[0])!;
    const ask = { x: f.left - e.radius, y: (f.top + f.bottom) / 2, upright: false, radius: e.radius, field: f, pointL: 0 };
    const out = { x: 0, y: 0 };
    expect(comingHold(ask, out)).toBe(out);
    const made = comingHold(ask);
    expect(made).not.toBe(out);
    expect(made).toEqual(out);
    expect(out.x).toBeGreaterThan(f.left);
    expect(out.y).toBe(ask.y);
  });
});
