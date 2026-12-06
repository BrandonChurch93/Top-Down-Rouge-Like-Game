// R50 (kit/REQUESTS.md, the effects' painter's row of update 17): `sink.inMark(x, y)`, whether a place lies
// inside a drawn enemy danger mark or within shot_clear_radius_L of a drawn enemy missile
// (game-plan/BALANCE-weapons.md l.1208 to l.1210; game-plan/BALANCE-feel.md l.206). A mark counts from its
// tell on (the lead's ruling of Dec 3, 2026, 7:22 AM MT). Every length is read from the data; the shapes are
// checked against the rules' own test of a shape (src/sim/rider/geometry.ts) with a rider of no radius.
// R87 (kit/REQUESTS.md; the lead's ruling of Dec 4, 2026, 4:18 AM MT): a danger mark is answered AS PAINTED,
// the card's shape grown outward by `mark_paint_outset_L` on every side, a true offset with round corners
// (game-plan/BALANCE-feel.md l.189). A true offset by a length is every place a round of that radius about it
// touches the shape, so the rules' own test with a rider of that radius is the judge; a lane the marks paint
// with square ends is the rectangle that holds it (src/world/marks/paint.ts, squareEnded), grown the same.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, Shape, State } from '../../../src/sim/contract/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { inMark, inPaintedMark, markOutsetL, shotClearL } from '../../../src/scenes/level/in-mark';
import { shotLiftL } from '../../../src/scenes/level/kinds';
import type { ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { squareEnded } from '../../../src/world/marks/paint';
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

function mark(state: State, shape: Hazard['shape'], phase: Hazard['phase'], more: Partial<Hazard> = {}): Hazard {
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

/**
 * The shape the marks paint for a hazard's shape before it is grown: a lane with square ends (the marks' own
 * word, squareEnded, of a hazard that names no footprint, and their switch squareLanes) is the rectangle that
 * holds the capsule, as a box of the contract; every other shape is itself.
 */
function paintedOf(shape: Shape): AnyShape {
  if (shape.kind !== 'capsule' || !(paintNumbers().squareLanes && squareEnded(undefined))) return shape;
  const dx = shape.x1 - shape.x0;
  const dy = shape.y1 - shape.y0;
  const len = Math.hypot(dx, dy);
  const half = len / 2 + shape.r;
  return { kind: 'box', x: (shape.x0 + shape.x1) / 2, y: (shape.y0 + shape.y1) / 2, hx: (dx / len) * half, hy: (dy / len) * half, w: shape.r };
}

describe('R50: a place inside a drawn enemy danger mark, or near a drawn enemy missile', () => {
  it('reads the missile\'s clear radius from the data', () => {
    expect(shotClearL()).toBe(settingNumber('shot_clear_radius_L'));
  });

  it('reads the paint\'s outset from the data', () => {
    expect(markOutsetL()).toBe(settingNumber('mark_paint_outset_L'));
    expect(markOutsetL()).toBeGreaterThan(0);
  });

  it('R87: says of every shape what the rules\' own test says of a round of the paint\'s outset about the place: the mark as painted, in the tell as when live; a spent mark is none', () => {
    const at = bare().rider.pos;
    const outset = markOutsetL();
    for (const shape of shapesAt(at.x, at.y)) {
      const painted = paintedOf(shape);
      for (const phase of ['tell', 'live'] as const) {
        const state = bare();
        mark(state, shape, phase);
        const list = new SceneModel().list(state, 0);
        let inside = 0;
        let outside = 0;
        // The places the card's own shape leaves out and the paint holds: the border R87 is about.
        let border = 0;
        for (const [x, y] of grid(at.x, at.y)) {
          const p = { x, y };
          const rules = shapeTouchesRider(painted, p, p, outset);
          expect(inMark(list, x, y), `${shape.kind} ${phase} at ${x}, ${y}`).toBe(rules);
          if (rules) inside++;
          else outside++;
          if (rules && !shapeTouchesRider(shape, p, p, 0)) border++;
        }
        // The grid bites: places inside the paint, places outside it, and places of the border alone.
        expect(inside, `${shape.kind} ${phase}`).toBeGreaterThan(0);
        expect(outside, `${shape.kind} ${phase}`).toBeGreaterThan(0);
        expect(border, `${shape.kind} ${phase}`).toBeGreaterThan(0);
      }
      const state = bare();
      mark(state, shape, 'spent');
      const list = new SceneModel().list(state, 0);
      for (const [x, y] of grid(at.x, at.y)) expect(inMark(list, x, y)).toBe(false);
    }
  });

  it('R87: a box\'s mark is its own rectangle grown, longer than wide and shorter than wide, by the rules\' test of the box with a round of the outset', () => {
    const at = bare().rider.pos;
    const outset = markOutsetL();
    const way = Math.PI / 7;
    for (const [half, w] of [[R / 2, R / 8], [R / 8, R / 3]] as const) {
      const box: AnyShape = { kind: 'box', x: at.x, y: at.y, hx: Math.cos(way) * half, hy: Math.sin(way) * half, w };
      const state = bare();
      mark(state, box, 'tell');
      const list = new SceneModel().list(state, 0);
      expect(list.filter((it) => it.kind === 'hazard' && it.line !== true).length).toBe(1);
      let inside = 0;
      let border = 0;
      let outside = 0;
      for (const [x, y] of grid(at.x, at.y)) {
        const p = { x, y };
        const rules = shapeTouchesRider(box, p, p, outset);
        expect(inMark(list, x, y), `box ${half} by ${w} at ${x}, ${y}`).toBe(rules);
        if (!rules) outside++;
        else if (shapeTouchesRider(box, p, p, 0)) inside++;
        else border++;
      }
      expect(Math.min(inside, border, outside)).toBeGreaterThan(0);
    }
  });

  it('R87: a hole is smaller by the outset on every side, and a cut at the walls stops the paint where a wall stops the card', () => {
    const state = bare();
    const at = state.rider.pos;
    const outset = markOutsetL();
    const r = R / 2;
    mark(state, { kind: 'circle', x: at.x, y: at.y, r }, 'tell');
    const item = { ...new SceneModel().list(state, 0).find((it) => it.kind === 'hazard')! };
    // A hole as the item says one (kinds.ts, DrawItem.hole): a lane along x through the middle.
    const half = r / 2;
    const wide = 2 * outset;
    const holed = { ...item, hole: { x: at.x - half, y: at.y, x2: at.x + half, y2: at.y, size: wide, size2: half, angle: 0 } };
    expect(inPaintedMark(item, at.x, at.y)).toBe(true);
    // Deeper in the hole than the outset: clear. Within the outset of its side or of its end: paint.
    expect(inPaintedMark(holed, at.x, at.y)).toBe(false);
    expect(inPaintedMark(holed, at.x, at.y + wide - outset / 2)).toBe(true);
    expect(inPaintedMark(holed, at.x + half - outset / 2, at.y)).toBe(true);
    expect(inPaintedMark(holed, at.x, at.y + wide + outset)).toBe(true);
    // A hole no wider than twice the outset closes whole.
    expect(inPaintedMark({ ...holed, hole: { ...holed.hole, size: outset } }, at.x, at.y)).toBe(true);
    // A cut: the half round toward +x reaches the card's rim, the half toward -x is stopped by a wall at half the radius.
    const cut = { ...item, cut: [{ from: -Math.PI / 2, to: Math.PI / 2, r }, { from: Math.PI / 2, to: (3 * Math.PI) / 2, r: r / 2 }] };
    expect(inPaintedMark(cut, at.x + r + outset / 2, at.y)).toBe(true);
    expect(inPaintedMark(cut, at.x + r + outset + outset / GRID, at.y)).toBe(false);
    expect(inPaintedMark(cut, at.x - r / 4, at.y)).toBe(true);
    expect(inPaintedMark(cut, at.x - (r / 2 + outset / 2), at.y)).toBe(false);
    expect(inPaintedMark(cut, at.x - (r + outset / 2), at.y)).toBe(false);
    // RED CONTROL: with no cut the same three places toward -x are paint.
    expect(inPaintedMark(item, at.x - (r / 2 + outset / 2), at.y)).toBe(true);
    expect(inPaintedMark(item, at.x - (r + outset / 2), at.y)).toBe(true);
  });

  it('counts the rim of a round mark, and no mark of an event that deals nothing', () => {
    const state = bare();
    const at = state.rider.pos;
    const r = R / 3;
    const round: Shape = { kind: 'circle', x: 0, y: 0, r };
    mark(state, round, 'tell');
    const list = new SceneModel().list(state, 0);
    expect(list.filter((it) => it.kind === 'hazard' && it.line !== true).length).toBe(1);
    const outset = markOutsetL();
    expect(inMark(list, 0, 0)).toBe(true);
    expect(inMark(list, r, 0)).toBe(true);
    expect(inMark(list, 0, -r)).toBe(true);
    // The painted rim (R87): the card's rim grown by the outset counts, and a hair beyond it does not.
    expect(inMark(list, r + outset, 0)).toBe(true);
    expect(inMark(list, 0, -(r + outset))).toBe(true);
    expect(inMark(list, r + outset + outset / GRID, 0)).toBe(false);
    expect(inMark(list, r + r + outset, 0)).toBe(false);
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
      // The missile is drawn its flight height up the screen from its ground point (kinds.ts, shotLiftL;
      // game-plan/BALANCE-feel.md l.198), and the round is about the drawn missile (l.206).
      const up = it.y - shotLiftL();
      // At the missile and half the radius to its side: inside. Twice the radius to its side: outside.
      expect(inMark(list, it.x, up), `alpha ${alpha}`).toBe(true);
      expect(inMark(list, it.x, up + clear / 2), `alpha ${alpha}`).toBe(true);
      expect(inMark(list, it.x, up - 2 * clear), `alpha ${alpha}`).toBe(false);
      // The lane's other end, at the missile's height, farther than the radius from the drawn missile: outside.
      const far = alpha < 0.5 ? reach : 0;
      expect(inMark(list, far, up), `alpha ${alpha}`).toBe(false);
      // The radius is the caller's: a wider one reaches that end.
      expect(inMark(list, far, up, reach), `alpha ${alpha}`).toBe(true);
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
