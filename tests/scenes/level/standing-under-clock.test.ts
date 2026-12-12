// What stands at the edge of a walled map is drawn thin under a box the app names (the mapper's row O2577;
// the lead's sc167 of Dec 10, 2026, 4:45 AM MT, point 4: "the runs clock stands with its feet on the spikes
// of the upper gate of Land 1 ... the outline stays 0.12 em; the fault is one of place, yours and the kit
// builders to settle"; the kit's builder's pick of 5:31 AM MT: the kit moves nothing, the scene gives; the
// screens' app builder's YES of 5:36 AM MT to the door's second list, `standing`: the run's clock's box
// while the HUD shows it, in the pixels of resize). The box here is the test's own, in shares of the window.
// No number of the game is typed: the windows are config/showcase.json's, the lengths the data's, the share
// a solid is seen through the scene's own word (kinds.ts, solidSeenThroughShare).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Bounds, Solid, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { fieldNumbersPt } from '../../../src/app/field-numbers';
import { settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FOOT_RAMP_STEPS } from '../../../src/scenes/level/give-way';
import { MAP_GATE, MAP_WALL, solidSeenThroughShare } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { layoutWindow, referenceWindow } from '../../../src/ui/window-rule';
import { ANY, register, unregister } from '../../../src/world/index';
import { PACKER, drop, hold } from '../../../src/world/sheets/pack';
import type { FrameInfo, PackJson } from '../../../src/world/sheets/pack';
import showcase from '../../../config/showcase.json';
import { aspectOf, copy, recorder, windowPx } from './run';

/** The judged windows of config/showcase.json, by their keys. */
const JUDGED = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e) => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1])
  .map((e) => e[0]);
/** How near two lengths in L are one (a rounding of the sums, no number of the game). */
const NEAR = 9;
/** An area under this is none: what `toBeCloseTo(0, NEAR)` takes for nothing. */
const NO_AREA = 10 ** -NEAR / 2;
/** The test's own box, in shares of the window: about its middle, a quarter of its width and an eighth of its height. */
const BOX = { left: 3 / 8, right: 5 / 8, top: 7 / 16, foot: 9 / 16 } as const;
/** The test's second count of pixels in a point. */
const PX_PER_PT = 2;
/** The strength the test's painter lays a picture at, and its tint. */
const LAID = 0.75;
const WHITE = 0xffffff;
/** How many times the box's width and height the test's picture is, about the box's middle. */
const TIMES = 4;
const TEST_MS = 60_000;

/** Half the depth of a wall and of a gate as the field lays them, the gate's opening, half the Courtyard. */
const R = settingNumber('camera_wall_overscan_L') / 2;
const WIDTH = settingNumber('escape_gate_width_L');
const COURT = settingNumber('courtyard_size_L') / 2;
const courtyard = (): Bounds => ({ x0: -COURT, y0: -COURT, x1: COURT, y1: COURT });
/** The gate of the upper wall, at its middle, and one Small solid inside the ground. */
const GATE_ID = 7;
const SMALL_ID = 8;
const gate = (): Solid => ({ id: GATE_ID, class: 'gate', shape: { kind: 'capsule', x: 0, y: -COURT - R, hx: WIDTH / 2 + R, hy: 0, r: R } });
const small = (): Solid => ({ id: SMALL_ID, class: 'small', shape: solidCircle(0, -COURT + WIDTH, settingNumber('prop_small_radius_L')) });

/** A frame of the test's pack that says it lies flat, and one no pack holds (it says nothing). */
const FLAT = 'under-clock-test/flat';
const SILENT = 'a test';
const frame = (more: Partial<FrameInfo>): FrameInfo => ({ sheet: 0, x: 0, y: 0, w: 1, h: 1, wL: 1, hL: 1, ax: 0.5, ay: 0.5, ...more });
const PACK = {
  pack: 'under-clock-test', packer: PACKER, format: 'png', pxPerL: 1,
  sheets: [{ file: 'none.png', width: 1, height: 1, bytes: 0, sha256: '' }],
  parts: {}, looks: [], sources: {}, originals: {}, memoryBytes: 0,
  frames: { [FLAT]: frame({ lies: 'flat' }) },
} as unknown as PackJson;

/** A box as the contract's door names it (src/contracts/level-scene.ts at the contract builder's head 296899ab, l.160 to l.163): its top left, `w` and `h` its size. */
interface Rect { x: number; y: number; w: number; h: number }
type Covers = { setCovered(figures: readonly Rect[] | null, standing?: readonly Rect[] | null): void };
type Thin = DrawItem & { thinIn?: readonly number[] };
interface Piece { x0: number; y0: number; x1: number; y1: number; alpha: number }

let painted = false;
function paint(painter: WorldPainter): void {
  if (painted) unregister('solid', ANY, ANY);
  register('solid', ANY, ANY, painter);
  painted = true;
}
beforeEach(() => hold(PACK));
afterEach(() => {
  if (painted) unregister('solid', ANY, ANY);
  painted = false;
  drop(PACK);
});

/** The demo state of a window as a walled Courtyard, the view's middle on the upper gate; the box in pixels and on the ground. */
function court(key: string, pxPerPt = 1): { state: State; model: SceneModel; door: Covers; box: Rect; boxL: number[] } {
  const win = referenceWindow(key, windowPx(key));
  const widthPt = win.width / win.deviceScale;
  const heightPt = win.height / win.deviceScale;
  const dev = demoScene(aspectOf(key));
  const state = dev.state;
  state.field.bounds = courtyard();
  state.field.solids = [gate(), small()];
  state.view.x = 0;
  state.view.y = -COURT - R;
  const v = state.view;
  const point = 1 / Math.max(widthPt / v.w, heightPt / v.h);
  const model = new SceneModel();
  model.setScreen(widthPt, heightPt, fieldNumbersPt(layoutWindow(win)), pxPerPt);
  model.tick(state, dev.events);
  const box = { x: widthPt * BOX.left * pxPerPt, y: heightPt * BOX.top * pxPerPt, w: widthPt * (BOX.right - BOX.left) * pxPerPt, h: heightPt * (BOX.foot - BOX.top) * pxPerPt };
  const boxL = [
    v.x + (BOX.left - 1 / 2) * widthPt * point, v.y + (BOX.top - 1 / 2) * heightPt * point,
    v.x + (BOX.right - 1 / 2) * widthPt * point, v.y + (BOX.foot - 1 / 2) * heightPt * point,
  ];
  return { state, model, door: model as unknown as Covers, box, boxL };
}
const solidsOf = (model: SceneModel, state: State): Thin[] => copy(model.list(state, 0)).filter((it) => it.kind === 'solid') as Thin[];
const isEdge = (it: DrawItem): boolean => it.look === MAP_WALL || it.look === MAP_GATE;

/** Lays an item through a sink that can cut a picture; what came whole and what came in pieces. */
function laid(item: DrawItem): { whole: number; pieces: Piece[] } {
  const rec = recorder();
  const pieces: Piece[] = [];
  const part = (_f: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _tint: number, alpha: number, _ax: number | undefined, _ay: number | undefined, _add: boolean, x0: number, y0: number, x1: number, y1: number): void => { pieces.push({ x0, y0, x1, y1, alpha }); };
  layItem(item, { ...rec.sink, part });
  return { whole: rec.pictures.length, pieces };
}
/** The area two boxes share; a box may be without end, so both are held to the box `in`. */
function shared(a: Piece, b: { x0: number; y0: number; x1: number; y1: number }): number {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  return w > 0 && h > 0 ? w * h : 0;
}

describe('what stands at a walled map\'s edge is drawn thin under a box the app names (O2577, the run\'s clock)', () => {
  it('RED CONTROL: with no word of a box no solid carries a box to thin in, in every judged window', () => {
    expect(JUDGED.length).toBeGreaterThan(1);
    for (const key of JUDGED) {
      const got = court(key);
      const solids = solidsOf(got.model, got.state);
      expect(solids.filter(isEdge).length).toBeGreaterThan(1);
      expect(solids.some((it) => it.look === MAP_GATE)).toBe(true);
      for (const it of solids) expect(it.thinIn).toBeUndefined();
    }
  }, TEST_MS);

  it('hands the box, on the ground, to the walls and the gate of the map\'s edge and to no other solid; null takes it back', () => {
    for (const key of JUDGED) for (const pxPerPt of [1, PX_PER_PT]) {
      const got = court(key, pxPerPt);
      got.door.setCovered(null, [got.box]);
      const solids = solidsOf(got.model, got.state);
      const edge = solids.filter(isEdge);
      expect(edge.some((it) => it.look === MAP_GATE)).toBe(true);
      expect(edge.some((it) => it.look === MAP_WALL)).toBe(true);
      for (const it of edge) {
        expect(it.thinIn).toBeDefined();
        for (let i = 0; i < got.boxL.length; i++) expect(it.thinIn![i]).toBeCloseTo(got.boxL[i]!, NEAR);
      }
      const other = solids.filter((it) => !isEdge(it));
      expect(other.length).toBeGreaterThan(0);
      for (const it of other) expect(it.thinIn).toBeUndefined();
      got.door.setCovered(null, null);
      for (const it of solidsOf(got.model, got.state)) expect(it.thinIn).toBeUndefined();
    }
  }, TEST_MS);

  it('lays a picture of the gate in pieces: thin in the box, whole away from it, a ramp of steps between, and nothing twice or left out', () => {
    const got = court(JUDGED[0]!);
    got.door.setCovered(null, [got.box]);
    const item = solidsOf(got.model, got.state).find((it) => it.look === MAP_GATE)!;
    const [x0, y0, x1, y1] = got.boxL as [number, number, number, number];
    const wide = (x1 - x0) * TIMES;
    const high = (y1 - y0) * TIMES;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    paint((_it, sink) => sink.picture(SILENT, cx, cy, wide, high, 0, WHITE, LAID, 0.5, 0.5));
    const out = laid(item);
    expect(out.whole).toBe(0);
    const thin = LAID * solidSeenThroughShare();
    // In the box: the one piece that is the box, at the share a solid is seen through.
    // A neighbour that meets the box at a side shares no area with it, as the tiling below counts none (NEAR): the
    // view counts a piece's sides back from the picture's place, and at the start view 0.67 a neighbour's side
    // comes back a float's last place inside the box's (2.01 for 2.0100000000000002: an area of 5e-16; row O3283).
    const inside = out.pieces.filter((p) => shared(p, { x0, y0, x1, y1 }) > NO_AREA);
    expect(inside.length).toBe(1);
    expect(inside[0]!.alpha).toBeCloseTo(thin, NEAR);
    for (const [a, b] of [[inside[0]!.x0, x0], [inside[0]!.y0, y0], [inside[0]!.x1, x1], [inside[0]!.y1, y1]] as const) expect(a).toBeCloseTo(b, NEAR);
    // Away from it: stronger everywhere, whole somewhere, and as many strengths between as the ramp has steps.
    const strengths = [...new Set(out.pieces.map((p) => Number(p.alpha.toFixed(NEAR))))].sort((a, b) => a - b);
    expect(strengths.length).toBe(FOOT_RAMP_STEPS + 2);
    expect(strengths[0]).toBeCloseTo(thin, NEAR);
    expect(strengths[strengths.length - 1]).toBeCloseTo(LAID, NEAR);
    // The pieces tile the picture: none over another, and together the whole of it.
    const pic = { x0: cx - wide / 2, y0: cy - high / 2, x1: cx + wide / 2, y1: cy + high / 2 };
    let area = 0;
    for (let i = 0; i < out.pieces.length; i++) {
      const p = out.pieces[i]!;
      const held = { x0: Math.max(p.x0, pic.x0), y0: Math.max(p.y0, pic.y0), x1: Math.min(p.x1, pic.x1), y1: Math.min(p.y1, pic.y1), alpha: p.alpha };
      area += shared(held, pic);
      for (let j = i + 1; j < out.pieces.length; j++) expect(shared(held, out.pieces[j]!)).toBeCloseTo(0, NEAR);
    }
    expect(area).toBeCloseTo(wide * high, NEAR);
  }, TEST_MS);

  it('lays whole a picture that lies away from the box, and one whose frame says it lies flat', () => {
    const got = court(JUDGED[0]!);
    got.door.setCovered(null, [got.box]);
    const item = solidsOf(got.model, got.state).find((it) => it.look === MAP_GATE)!;
    const [x0, y0, x1, y1] = got.boxL as [number, number, number, number];
    const wide = x1 - x0;
    const high = y1 - y0;
    // Away: its nearest side stands the box's own width from the box.
    paint((_it, sink) => sink.picture(SILENT, x1 + wide * 2, (y0 + y1) / 2, wide, high, 0, WHITE, LAID, 0.5, 0.5));
    let out = laid(item);
    expect(out.whole).toBe(1);
    expect(out.pieces.length).toBe(0);
    paint((_it, sink) => sink.picture(FLAT, (x0 + x1) / 2, (y0 + y1) / 2, wide * TIMES, high * TIMES, 0, WHITE, LAID, 0.5, 0.5));
    out = laid(item);
    expect(out.whole).toBe(1);
    expect(out.pieces.length).toBe(0);
  }, TEST_MS);
});
