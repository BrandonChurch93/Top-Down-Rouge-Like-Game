// R50 (kit/REQUESTS.md, the effects' painter's row of update 17): `sink.inMark(x, y)`, whether a place lies
// inside a drawn enemy danger mark or within shot_clear_radius_L of a drawn enemy missile
// (game-plan/BALANCE-weapons.md l.1208 to l.1210; game-plan/BALANCE-feel.md l.206). A mark counts from its
// tell on (the lead's ruling of Dec 3, 2026, 7:22 AM MT). Every length is read from the data; the shapes are
// checked against the rules' own test of a shape (src/sim/rider/geometry.ts) with a rider of no radius.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, Shape, State } from '../../../src/sim/contract/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { inMark, shotClearL } from '../../../src/scenes/level/in-mark';
import type { ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** A length of the plan to size the test's shapes by: a boss's ring. */
const R = settingNumber('boss_arena_radius_L');
/** The count of places a side of the test's grid has: the test's own, no number of the game. */
const GRID = 29;

/** A demo state with no hazard of its own left, the knight at the middle of the shapes. */
function bare(): State {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  state.hazards.length = 0;
  return state;
}

function mark(state: State, shape: Shape, phase: Hazard['phase'], more: Partial<Hazard> = {}): Hazard {
  const tick = state.clock.tick;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase, shape,
    liveAt: phase === 'tell' ? tick + 1 : tick, endAt: tick + 2, once: false, raw: 1, own: {}, ...more,
  });
}

/** The four shapes of a hazard about (cx, cy), sized by the ring. */
function shapesAt(cx: number, cy: number): Shape[] {
  return [
    { kind: 'circle', x: cx, y: cy, r: R / 3 },
    { kind: 'capsule', x0: cx - R / 2, y0: cy, x1: cx + R / 2, y1: cy + R / 4, r: R / 8 },
    { kind: 'sector', x: cx, y: cy, rInner: R / 6, rOuter: R / 2, dir: (2 * Math.PI) / 3, halfAngle: Math.PI / 5 },
    { kind: 'sector', x: cx, y: cy, rInner: 0, rOuter: R / 2, dir: -Math.PI, halfAngle: Math.PI / 3 },
    { kind: 'ring', x: cx, y: cy, rInner: R / 3, rOuter: R / 2 },
  ];
}

/** The places of the grid about (cx, cy): off every rim of the shapes above (the step is no share of R they use). */
function grid(cx: number, cy: number): [number, number][] {
  const out: [number, number][] = [];
  const step = (2 * R) / GRID;
  for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) out.push([cx - R + (i + 1 / Math.E) * step, cy - R + (j + 1 / Math.PI) * step]);
  return out;
}

describe('R50: a place inside a drawn enemy danger mark, or near a drawn enemy missile', () => {
  it('reads the missile\'s clear radius from the data', () => {
    expect(shotClearL()).toBe(settingNumber('shot_clear_radius_L'));
  });

  it('says of every shape what the rules\' own test says of a point, in the tell as when live; a spent mark is none', () => {
    const at = bare().rider.pos;
    for (const shape of shapesAt(at.x, at.y)) {
      for (const phase of ['tell', 'live'] as const) {
        const state = bare();
        mark(state, shape, phase);
        const list = new SceneModel().list(state, 0);
        let inside = 0;
        let outside = 0;
        for (const [x, y] of grid(at.x, at.y)) {
          const p = { x, y };
          const rules = shapeTouchesRider(shape, p, p, 0);
          expect(inMark(list, x, y), `${shape.kind} ${phase} at ${x}, ${y}`).toBe(rules);
          if (rules) inside++;
          else outside++;
        }
        // The grid bites: places inside the shape and places outside it.
        expect(inside, `${shape.kind} ${phase}`).toBeGreaterThan(0);
        expect(outside, `${shape.kind} ${phase}`).toBeGreaterThan(0);
      }
      const state = bare();
      mark(state, shape, 'spent');
      const list = new SceneModel().list(state, 0);
      for (const [x, y] of grid(at.x, at.y)) expect(inMark(list, x, y)).toBe(false);
    }
  });

  it('counts the rim of a round mark, and no mark of an event that deals nothing', () => {
    const state = bare();
    const at = state.rider.pos;
    const r = R / 3;
    const round: Shape = { kind: 'circle', x: 0, y: 0, r };
    mark(state, round, 'tell');
    const list = new SceneModel().list(state, 0);
    expect(list.filter((it) => it.kind === 'hazard').length).toBe(1);
    expect(inMark(list, 0, 0)).toBe(true);
    expect(inMark(list, r, 0)).toBe(true);
    expect(inMark(list, 0, -r)).toBe(true);
    expect(inMark(list, r + r, 0)).toBe(false);
    // An event's warning (it deals nothing): drawn, of the kind `warning`, and no danger mark.
    const other = bare();
    mark(other, { kind: 'circle', x: at.x, y: at.y, r }, 'tell', { raw: 0 });
    const warned = new SceneModel().list(other, 0);
    expect(warned.filter((it) => it.kind === 'warning').length).toBe(1);
    expect(warned.filter((it) => it.kind === 'hazard').length).toBe(0);
    expect(inMark(warned, at.x, at.y)).toBe(false);
  });

  it('counts the round of the clear radius about a missile where it is drawn, between two ticks too, and not its lane', () => {
    const clear = shotClearL();
    const state = bare();
    // A shot: a live capsule spent by its first hit, from where it was to where it is, longer than the clear round is wide.
    const reach = 4 * clear;
    const shot = mark(state, { kind: 'capsule', x0: 0, y0: 0, x1: reach, y1: 0, r: clear / 4 }, 'live', { once: true, own: { vx: reach, vy: 0 } });
    const model = new SceneModel();
    for (const alpha of [0, 0.5, 1]) {
      const list = model.list(state, alpha);
      const it = list.find((item) => item.kind === 'shot' && item.id === shot.id)!;
      expect(it.x).toBe(alpha * reach);
      expect(list.filter((item) => item.kind === 'hazard').length).toBe(0);
      // At the missile and half the radius to its side: inside. Twice the radius to its side: outside.
      expect(inMark(list, it.x, it.y), `alpha ${alpha}`).toBe(true);
      expect(inMark(list, it.x, it.y + clear / 2), `alpha ${alpha}`).toBe(true);
      expect(inMark(list, it.x, it.y - 2 * clear), `alpha ${alpha}`).toBe(false);
      // The lane's other end, farther than the radius from the drawn missile: outside.
      const far = alpha < 0.5 ? reach : 0;
      expect(inMark(list, far, 0), `alpha ${alpha}`).toBe(false);
      // The radius is the caller's: a wider one reaches that end.
      expect(inMark(list, far, 0, reach), `alpha ${alpha}`).toBe(true);
    }
  });

  it('answers a painter on the sink for the picture that is being laid, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      state.hazards.length = 0;
      const at = state.rider.pos;
      const r = R / 3;
      const got: boolean[][] = [];
      paint('rider', (_it, s) => { got.push([s.inMark!(at.x, at.y), s.inMark!(at.x + r + r, at.y)]); });
      const scene = new viewModule.LevelView();
      scene.resize(px.width, px.height);
      scene.tick(state, dev.events);
      scene.draw(state, 1);
      const laid = mark(state, { kind: 'circle', x: at.x, y: at.y, r }, 'tell');
      scene.draw(state, 1);
      laid.phase = 'live';
      scene.draw(state, 1);
      state.hazards.length = 0;
      scene.draw(state, 1);
      expect(got, name).toEqual([[false, false], [true, false], [true, false], [false, false]]);
      scene.destroy();
    }
  });
});
