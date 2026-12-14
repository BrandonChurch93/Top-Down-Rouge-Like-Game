// The map wall's painter (src/world/floors/walls.ts): what it lays for a wall of the scene's list, that it
// changes nothing, and that it is IN the game (the manager's BUILD-47 of Dec 4, 2026, 6:05 AM MT: the third
// sheet confirmed as a working look, "a wall that is drawn"; the lead's order of 6:15 AM MT: THE SWITCH). Before
// that word nothing of it was in the game (the lead's order of 1:06 AM MT), and the last three tests held
// that; they are turned here to hold the switch. WORKING pictures, not approved. No size of the game is typed
// here: the ground's bounds and the walls' depths below are the test's own boxes, and the frames' sizes are
// the test's own pack.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, type SettingName } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MAP_WALL, MAP_WALL_IDS, blankItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import type { Bounds } from '../../../src/sim/contract/types';
import { FALLEN_BLOCK, RING_WALL, WALL_LOOK } from '../../../src/world/floors/look';
import { SOLIDS, registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import { FOOT_FRAMES, MAP_WALL_FOOT, RAIL_FRAMES, WALLS_PART, WALL_FRAMES, fitted, groundOf, sideOf, wallPainter, type WallSide } from '../../../src/world/floors/walls';
import { lookFor } from '../../../src/world/index';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf } from '../../scenes/level/run';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { withoutLineComment } from './code';
import { READ_MS, SUMS_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const PART = 'walls-test';
// The test's own ground and walls, in L: a box, a wall's half depth, how far a wall along x runs past a corner.
const GROUND: Bounds = { x0: -10, x1: 14, y0: -6, y1: 8 };
const HALF = 1.5;
const PAST = 3;
// The test's own pack: a run as long as the ground is wide (or tall), its anchor on the face line.
const RUN_TOP = { wL: 24, hL: 2, ax: 0, ay: 0.75 };
const RUN_LEFT = { wL: 1.5, hL: 14, ax: 0.8, ay: 0 };
const CORNER = { wL: 1.25, hL: 1.75, ax: 0.9, ay: 1 };
const frame = (f: { wL: number; hL: number; ax: number; ay: number }): object => ({ sheet: 0, x: 0, y: 0, w: 8, h: 8, ...f, from: [] });
const PACK = { packer: 1, pack: 'walls-test', frames: { [`${PART}/${WALL_FRAMES.run.y0}`]: frame(RUN_TOP), [`${PART}/${WALL_FRAMES.run.x0}`]: frame(RUN_LEFT), [`${PART}/${WALL_FRAMES.corner.y0[0]}`]: frame(CORNER) } };

interface Laid { what: string; x: number; y: number; sx: number; sy: number; colour: number; alpha: number; ax: number | undefined; ay: number | undefined }
function sinkOf(laid: Laid[]): WorldSink {
  return {
    add: (shape: string, x: number, y: number, sx: number, sy: number, _rot: number, colour: number, alpha: number) => { laid.push({ what: shape, x, y, sx, sy, colour, alpha, ax: undefined, ay: undefined }); },
    picture: (name: string, x: number, y: number, sx: number, sy: number, _rot: number, tint: number, alpha: number, ax?: number, ay?: number) => { laid.push({ what: name, x, y, sx, sy, colour: tint, alpha, ax, ay }); },
    now: 0,
  } as unknown as WorldSink;
}
/**
 * A wall as the scene lists it: its middle, half its run in x2 or y2, half its depth in `size`, and the legal
 * ground it stands on (R80: `bounds`, the state's own; `ground` null: an item that carries none). A wall along
 * x runs `past` beyond each corner (the scene: by the deeper of the two walls it meets), so its ends are not
 * the corners.
 */
function wall(side: WallSide, ground: Bounds | null = GROUND, past = PAST, on: Bounds = ground ?? GROUND): WorldItem {
  const along = side === 'y0' || side === 'y1';
  const lo = along ? on.x0 ?? GROUND.x0! : on.y0 ?? GROUND.y0!;
  const hi = along ? on.x1 ?? GROUND.x1! : on.y1 ?? GROUND.y1!;
  const mid = (lo + hi) / 2;
  const run = along ? (hi - lo) / 2 + past : (hi - lo) / 2;
  const face = on[side]!;
  const out = side === 'x0' || side === 'y0' ? -HALF : HALF;
  const item = { ...blankItem(), kind: 'solid', look: 'wall', id: 0, x: along ? mid : face + out, y: along ? face + out : mid, x2: along ? run : 0, y2: along ? 0 : run, size: HALF };
  return Object.freeze(ground === null ? item : { ...item, bounds: Object.freeze({ ...ground }) }) as unknown as WorldItem;
}
const painter = (side: WallSide | null) => wallPainter(PART, { side: () => side });
/** How many of the dusk's steps lie over a place, of what a wall laid. */
const stepsOver = (laid: Laid[], x: number, y: number): number => laid.filter((p) => p.what === 'box' && p.alpha === WALL_LOOK.beyond.stepAlpha && Math.abs(x - p.x) < p.sx / 2 && Math.abs(y - p.y) < p.sy / 2).length;

describe('the map wall\'s working painter', () => {
  it('fits a tile whole between two edges, and leaves it as it is where the ground is open', { timeout: SUMS_MS }, () => {
    expect(fitted(5, 0, 24)).toBe(24 / 5);
    expect(fitted(7, -6, 8)).toBe(7);
    expect(fitted(30, 0, 24)).toBe(24);
    expect(fitted(5, null, 24)).toBe(5);
    expect(fitted(5, 0, null)).toBe(5);
  });

  it('lays nothing for an item that is no wall it knows, or that carries no legal ground (R80)', { timeout: SUMS_MS }, () => {
    const laid: Laid[] = [];
    painter(null)(wall('y0'), sinkOf(laid));
    painter('y0')(wall('y0', null), sinkOf(laid));
    expect(laid).toEqual([]);
    expect(groundOf(wall('y0', null))).toBeNull();
    expect(groundOf(wall('y0'))).toEqual(GROUND);
  });

  it('with no picture held, lays the dusk past the wall alone: first one box, the wall\'s own, past the legal ground; then its steps, every one inside that box', { timeout: SUMS_MS }, () => {
    const laid: Laid[] = [];
    painter('y0')(wall('y0'), sinkOf(laid));
    const first = { what: 'box', x: 2, y: GROUND.y0! - HALF, sx: 24 + 2 * PAST, sy: 2 * HALF, colour: WALL_LOOK.beyond.colour, alpha: WALL_LOOK.beyond.alpha, ax: undefined, ay: undefined };
    expect(laid[0]).toEqual(first);
    expect(laid.length).toBeGreaterThan(1);
    for (const p of laid.slice(1)) {
      expect([p.what, p.colour, p.alpha]).toEqual(['box', WALL_LOOK.beyond.colour, WALL_LOOK.beyond.stepAlpha]);
      expect(p.sx).toBeGreaterThan(0);
      expect(p.sy).toBeGreaterThan(0);
      expect(p.x - p.sx / 2).toBeGreaterThanOrEqual(first.x - first.sx / 2 - 1e-9);
      expect(p.x + p.sx / 2).toBeLessThanOrEqual(first.x + first.sx / 2 + 1e-9);
      expect(p.y - p.sy / 2).toBeGreaterThanOrEqual(first.y - first.sy / 2 - 1e-9);
      expect(p.y + p.sy / 2).toBeLessThanOrEqual(GROUND.y0! + 1e-9);
    }
  });

  it('the dusk falls by how far a place lies from the legal ground, the same from both walls of a corner: no line where two walls meet', { timeout: SUMS_MS }, () => {
    const upper: Laid[] = [], left: Laid[] = [];
    painter('y0')(wall('y0'), sinkOf(upper));
    painter('x0')(wall('x0'), sinkOf(left));
    const d = WALL_LOOK.beyond;
    /** The steps begun at or under `far` from the ground. */
    const want = (far: number): number => Math.max(0, Math.min(d.steps, Math.floor((far - d.fromL) / d.stepL + 1e-9) + 1));
    const eps = d.stepL / 8;
    // Straight past the upper face, and past the corner (as far from the side's face as from the upper one's).
    for (let k = 0; k * eps < 2 * HALF - eps; k++) {
      const far = k * eps + eps / 2;
      expect(stepsOver(upper, 0, GROUND.y0! - far), `upper, ${far}`).toBe(want(far));
      expect(stepsOver(left, GROUND.x0! - far, 0), `left, ${far}`).toBe(want(far));
      // Across the line of the upper face, beside the corner: the upper wall's side of it and the left wall's.
      expect(stepsOver(upper, GROUND.x0! - far, GROUND.y0! - eps / 4), `corner, upper's side, ${far}`).toBe(want(far));
      expect(stepsOver(left, GROUND.x0! - far, GROUND.y0! + eps / 4), `corner, left's side, ${far}`).toBe(want(far));
      // In the corner's own square the farther of the two counts.
      expect(stepsOver(upper, GROUND.x0! - far, GROUND.y0! - HALF - eps / 2), `corner's square, ${far}`).toBe(want(Math.max(far, HALF + eps / 2)));
    }
    expect(want(2 * HALF - eps)).toBeGreaterThan(want(eps));
  });

  it('a wall across x stands its corners at the ground\'s corners by its item alone, where the wall it meets is the deeper (R80)', { timeout: SUMS_MS }, () => {
    // Two walls of one ground whose ends lie at two places (the wall they meet is as deep, then deeper), and
    // one of another ground: the corner and the run stand on the ground's corner every time, read from the item.
    const other: Bounds = { x0: GROUND.x0! + 2, x1: GROUND.x1! + 2, y0: GROUND.y0! - 1, y1: GROUND.y1! };
    hold(PACK as never);
    try {
      const p = painter('y0');
      for (const [past, ground] of [[PAST, GROUND], [2 * PAST + HALF, GROUND], [PAST, other]] as const) {
        const laid: Laid[] = [];
        p(wall('y0', ground, past), sinkOf(laid));
        const corner = laid.filter((q) => q.what === `${PART}/${WALL_FRAMES.corner.y0[0]}`);
        const run = laid.filter((q) => q.what === `${PART}/${WALL_FRAMES.run.y0}`);
        expect(corner, `${past}`).toHaveLength(1);
        expect([corner[0]!.x, corner[0]!.y], `${past}`).toEqual([ground.x0, ground.y0]);
        expect(run, `${past}`).toHaveLength(1);
        expect([run[0]!.x, run[0]!.y, run[0]!.sx], `${past}`).toEqual([ground.x0, ground.y0, RUN_TOP.wL]);
      }
    } finally { drop(PACK as never); }
  });

  it('where the way is open along the wall (a null edge), the run is laid on its own step from end to end and no corner stands', { timeout: SUMS_MS }, () => {
    const open: Bounds = { x0: null, x1: null, y0: GROUND.y0, y1: GROUND.y1 };
    const laid: Laid[] = [];
    hold(PACK as never);
    try { painter('y0')(wall('y0', open, PAST, GROUND), sinkOf(laid)); } finally { drop(PACK as never); }
    expect(laid.filter((q) => q.what.startsWith(`${PART}/corner`))).toEqual([]);
    const run = laid.filter((q) => q.what === `${PART}/${WALL_FRAMES.run.y0}`);
    const from = GROUND.x0! - PAST, to = GROUND.x1! + PAST;
    expect(run.length).toBe(Math.ceil(to / RUN_TOP.wL) - Math.floor(from / RUN_TOP.wL));
    for (const q of run) {
      expect([q.y, q.sx]).toEqual([GROUND.y0, RUN_TOP.wL]);
      expect(Math.abs(q.x / RUN_TOP.wL - Math.round(q.x / RUN_TOP.wL))).toBeLessThan(1e-9);
    }
    expect(Math.min(...run.map((q) => q.x))).toBeLessThanOrEqual(from);
    expect(Math.max(...run.map((q) => q.x + q.sx))).toBeGreaterThanOrEqual(to);
  });

  it('lays the upper wall: the dusk, the run from corner to corner with its anchor on the face line, the foot\'s small things inside the ground, the corner on the ground\'s corner', { timeout: SUMS_MS }, () => {
    const laid: Laid[] = [];
    hold(PACK as never);
    try { painter('y0')(wall('y0'), sinkOf(laid)); } finally { drop(PACK as never); }
    expect(laid[0]!.what).toBe('box');
    const pictures = laid.filter((p) => p.what !== 'box');
    const run = laid.filter((p) => p.what === `${PART}/${WALL_FRAMES.run.y0}`);
    expect(run).toHaveLength(1);
    expect([run[0]!.x, run[0]!.y, run[0]!.sx, run[0]!.sy, run[0]!.ax, run[0]!.ay]).toEqual([GROUND.x0, GROUND.y0, RUN_TOP.wL, RUN_TOP.hL, 0, RUN_TOP.ay]);
    const corner = laid[laid.length - 1]!;
    expect([corner.what, corner.x, corner.y, corner.ax, corner.ay]).toEqual([`${PART}/${WALL_FRAMES.corner.y0[0]}`, GROUND.x0, GROUND.y0, CORNER.ax, CORNER.ay]);
    // what lies between is the foot's: the kept floor's own frames (none is held here, so none is laid)
    expect(pictures).toHaveLength(2);
    expect(laid.indexOf(run[0]!)).toBeGreaterThan(laid.map((p) => p.what).lastIndexOf('box'));
  });

  it('lays a side wall as a top: its dusk ends at the ground\'s corners, its run stands on the ground\'s edge from the upper corner down', { timeout: SUMS_MS }, () => {
    const laid: Laid[] = [];
    hold(PACK as never);
    try { painter('x0')(wall('x0'), sinkOf(laid)); } finally { drop(PACK as never); }
    const boxes = laid.filter((p) => p.what === 'box');
    expect(laid).toHaveLength(boxes.length + 1);
    expect([laid[0]!.what, laid[0]!.x, laid[0]!.y, laid[0]!.sx, laid[0]!.sy]).toEqual(['box', GROUND.x0! - HALF, 1, 2 * HALF, 14]);
    // every box of the dusk ends at the ground's corners
    for (const b of boxes) expect([b.y - b.sy / 2, b.y + b.sy / 2]).toEqual([GROUND.y0, GROUND.y1]);
    const last = laid[laid.length - 1]!;
    expect([last.what, last.x, last.y, last.sx, last.sy, last.ax, last.ay]).toEqual([`${PART}/${WALL_FRAMES.run.x0}`, GROUND.x0, GROUND.y0, RUN_LEFT.wL, RUN_LEFT.hL, RUN_LEFT.ax, 0]);
  });

  it('stands the land\'s things past the wall under the dusk: laid before the first box, each past the run\'s own picture and inside the wall\'s box, none on the legal ground', { timeout: SUMS_MS }, () => {
    // The test's own pack with every thing of WALL_LOOK.past in it, each of the test's own size.
    const THING = { wL: 0.5, hL: 0.75, ax: 0.5, ay: 0.5 };
    // How much taller the side wall's ground is at each end, in L: the test's own.
    const TALLER = 6;
    const things = [...new Set<string>(WALL_LOOK.past.frames)].map((f) => `floor-la1/${f}`);
    const pack = { ...PACK, pack: 'walls-test-things', frames: { ...PACK.frames, ...Object.fromEntries(things.map((f) => [f, frame(THING)])) } };
    hold(pack as never);
    try {
      for (const side of ['y0', 'x0'] as const) {
        const laid: Laid[] = [];
        // The side wall on a taller ground of the test's own: on GROUND the one thing of the left wall stood in
        // the way of its gate, which is kept clear now (the test below).
        const ground: Bounds = side === 'x0' ? { ...GROUND, y0: GROUND.y0! - TALLER, y1: GROUND.y1! + TALLER } : GROUND;
        painter(side)(wall(side, ground), sinkOf(laid));
        const stood = laid.filter((p) => things.includes(p.what));
        expect(stood.length, side).toBeGreaterThan(0);
        // under the dusk: every one of them before the first box
        expect(laid.map((p) => p.what).indexOf('box'), side).toBe(stood.length);
        for (const p of stood) {
          expect(Math.abs(p.sx), side).toBe(THING.wL);
          if (side === 'y0') {
            // its foot (its anchor, the lower middle) past the run's own depth outward of the face, inside the wall's box
            expect([p.ax, p.ay]).toEqual([0.5, 1]);
            expect(p.y).toBeLessThan(GROUND.y0! - RUN_TOP.hL * RUN_TOP.ay);
            expect(p.y).toBeGreaterThan(GROUND.y0! - 2 * HALF);
            expect(p.x).toBeGreaterThanOrEqual(GROUND.x0! - PAST);
            expect(p.x).toBeLessThanOrEqual(GROUND.x1! + PAST);
          } else {
            // its near side past the run's own depth outward of the face; along the wall inside the ground's corners
            expect([p.ax, p.ay]).toEqual([0.5, 0.5]);
            expect(p.x + THING.wL / 2).toBeLessThan(GROUND.x0! - RUN_LEFT.wL * RUN_LEFT.ax);
            expect(p.x + THING.wL / 2).toBeGreaterThan(GROUND.x0! - 2 * HALF);
            expect(p.y).toBeGreaterThanOrEqual(ground.y0!);
            expect(p.y).toBeLessThanOrEqual(ground.y1!);
          }
        }
      }
    } finally { drop(pack as never); }
  });

  // THE GATE'S WAY IS KEPT CLEAR (the prober's sheet of Dec 10, 2026, 6:10 AM MT, his d41ebcc4, fault 5, and the
  // lead's fb21 of 6:19 AM MT: "a stone pillar stands in the line of the upper opening beyond it": "a way that
  // reads as stopped"). A run holds its gate in its own middle (assets-src/walls-la1/make.py, gate_bay: the bay
  // about the run's middle, as wide as the plan's gate by name), and the things past a wall were stood by a hash
  // of the place along it that knew no gate. The grounds below are the test's own: one box moved along each wall
  // by thirds of the things' cell, so that the middle falls on every part of a cell.
  it('stands no thing of the land past a wall in the way of its gate: on all four walls the run\'s middle is clear over the plan\'s gate width, wherever the middle falls among the things\' cells', { timeout: SUMS_MS }, () => {
    const THING = { wL: 0.5, hL: 0.75, ax: 0.5, ay: 0.5 };
    const things = [...new Set<string>(WALL_LOOK.past.frames)].map((f) => `floor-la1/${f}`);
    const pack = { ...PACK, pack: 'walls-test-way', frames: { ...PACK.frames, ...Object.fromEntries(things.map((f) => [f, frame(THING)])) } };
    const gate = settingNumber('escape_gate_width_L' as SettingName);
    const SWEEP = 60;
    let stood = 0, beside = 0;
    const inTheWay: string[] = [];
    hold(pack as never);
    try {
      for (let k = 0; k < SWEEP; k++) {
        const shift = (k * WALL_LOOK.past.cellL) / 3;
        for (const side of ['y0', 'y1', 'x0', 'x1'] as const) {
          const along = side === 'y0' || side === 'y1';
          const ground: Bounds = along ? { ...GROUND, x0: GROUND.x0! + shift, x1: GROUND.x1! + shift } : { ...GROUND, y0: GROUND.y0! + shift, y1: GROUND.y1! + shift };
          const mid = along ? (ground.x0! + ground.x1!) / 2 : (ground.y0! + ground.y1!) / 2;
          const laid: Laid[] = [];
          painter(side)(wall(side, ground), sinkOf(laid));
          for (const p of laid.filter((q) => things.includes(q.what))) {
            stood += 1;
            // Along the wall a thing reaches half its own breadth to each side of its place.
            const at = along ? p.x : p.y;
            const half = (along ? Math.abs(p.sx) : Math.abs(p.sy)) / 2;
            const clear = Math.abs(at - mid) - half - gate / 2;
            if (clear < -1e-9) inTheWay.push(`${side}, the ground moved ${shift.toFixed(2)}: ${p.what} at ${at.toFixed(2)}, the gate's middle at ${mid.toFixed(2)}`);
            else if (clear < WALL_LOOK.past.cellL) beside += 1;
          }
        }
      }
    } finally { drop(pack as never); }
    // The things still stand past the walls, and beside the way too: the way alone is clear.
    expect(stood).toBeGreaterThan(0);
    expect(beside).toBeGreaterThan(0);
    expect(inTheWay.slice(0, 8), `${inTheWay.length} things in a gate's way`).toEqual([]);
  });

  it('gives the same list for the same wall, whatever was laid before (it keeps nothing between two pictures)', { timeout: SUMS_MS }, () => {
    const a: Laid[] = [], b: Laid[] = [];
    hold(PACK as never);
    try {
      const p = painter('y0');
      p(wall('y0'), sinkOf(a)); painter('x0')(wall('x0'), sinkOf([])); p(wall('y0'), sinkOf(b));
    } finally { drop(PACK as never); }
    expect(b).toEqual(a);
  });
});

// R80 (kit/REQUESTS.md: "red test first (the painter's tests/world/floors/walls.test.ts), the scene's fill and
// the painter's read in ONE trial"). This test asks the SCENE's own list, not an item built here: it is RED on
// a tree whose scene does not fill `bounds` on its walls (the painter is handed no legal ground and lays
// nothing), and green once the scene's fill rides the same tree. The ground is the Walled Courtyard's, read by
// name; the view is put by its upper left corner, where two walls are in the picture.
describe('R80: the scene\'s own walls carry the legal ground the painter reads', () => {
  it('every wall the scene lists on a walled ground carries state.field.bounds on its item, and the painter lays each of them', { timeout: SUMS_MS }, () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const half = settingNumber('courtyard_size_L') / 2;
    const ground: Bounds = { x0: -half, y0: -half, x1: half, y1: half };
    state.field.bounds = ground;
    state.view.x = ground.x0!;
    state.view.y = ground.y0!;
    const model = new SceneModel();
    model.tick(state, dev.events);
    const walls = model.list(state, 0).filter((it) => it.kind === 'solid' && it.look === MAP_WALL).map((it) => ({ ...it }) as unknown as WorldItem);
    const byId = new Map<number, WallSide>((Object.keys(MAP_WALL_IDS) as WallSide[]).map((side) => [MAP_WALL_IDS[side], side]));
    // R116 (the lines lent to the scene's builder by the lead, Dec 4, 2026, 8:34 PM MT): the scene lists each
    // wall twice, once in the wall's own form and once more as its foot; a foot that goes missing is red here.
    const sidesOf = (form: string): (WallSide | undefined)[] => walls.filter((w) => w.form === form).map((w) => byId.get(w.id)).sort();
    expect(sidesOf('')).toEqual(['x0', 'y0']);
    expect(sidesOf(MAP_WALL_FOOT)).toEqual(['x0', 'y0']);
    expect(walls.length).toBe(sidesOf('').length + sidesOf(MAP_WALL_FOOT).length);
    for (const w of walls) {
      expect(groundOf(w), `the wall ${byId.get(w.id)} carries the legal ground`).toEqual(ground);
      // the side the painter of the game reads from the item's own place is the side the scene's id names
      expect(sideOf(w), `the wall ${byId.get(w.id)} by its own place`).toBe(byId.get(w.id));
      const laid: Laid[] = [];
      wallPainter(PART, { side: (item) => byId.get(item.id) ?? null })(w, sinkOf(laid));
      expect(laid.length, `the painter lays the wall ${byId.get(w.id)}`).toBeGreaterThan(0);
    }
    // Read and not kept: the state's ground is as it was.
    expect(state.field.bounds).toEqual({ x0: -half, y0: -half, x1: half, y1: half });
  });
});

describe('the map wall is IN the game: the switch', () => {
  const SIDES: readonly WallSide[] = ['x0', 'x1', 'y0', 'y1'];
  /** The game's own part of the wall's pictures, as a pack of the test: the same frames' names, the test's sizes. */
  const GAME = { packer: 1, pack: 'walls-game-test', frames: { [`${WALLS_PART}/${WALL_FRAMES.run.y0}`]: frame(RUN_TOP), [`${WALLS_PART}/${WALL_FRAMES.run.x0}`]: frame(RUN_LEFT), [`${WALLS_PART}/${WALL_FRAMES.run.x1}`]: frame(RUN_LEFT), [`${WALLS_PART}/${WALL_FRAMES.corner.y0[0]}`]: frame(CORNER) } };

  it('the side of a wall is read from the item\'s own place against the legal ground it carries: no id is read', { timeout: SUMS_MS }, () => {
    for (const side of SIDES) {
      expect(sideOf(wall(side)), side).toBe(side);
      // whatever id the scene gave it
      expect(sideOf({ ...wall(side), id: 7 } as WorldItem), side).toBe(side);
      // an item that carries no legal ground is no map wall
      expect(sideOf(wall(side, null)), `${side} with no bounds`).toBeNull();
    }
    // where the way is open on its side there is no wall to read: a wall along the open edge is none of the ground's
    expect(sideOf(wall('y0', { ...GROUND, y0: null }, PAST, GROUND))).toBeNull();
    // a thing with no run (a pillar that happened to carry the ground) is no wall
    expect(sideOf({ ...wall('y0'), x2: 0, y2: 0 } as WorldItem)).toBeNull();
  });

  it('the solids\' painter of the game hands a wall that carries the legal ground to the wall\'s painter, from the part walls-la1; a wall of the field that carries none is laid as before', { timeout: SUMS_MS }, () => {
    const cls = wall('y0').look;
    hold(GAME as never); registerSolids();
    try {
      const painter = lookFor('solid', cls, '');
      expect(painter, 'the game names a painter for a solid of the look wall').not.toBeNull();
      for (const side of ['y0', 'x0', 'x1'] as const) {
        const game: Laid[] = [], own: Laid[] = [];
        painter!(wall(side), sinkOf(game));
        wallPainter(WALLS_PART, { side: () => side })(wall(side), sinkOf(own));
        expect(game.some((p) => p.what === `${WALLS_PART}/${WALL_FRAMES.run[side]}`), `the run of ${side}`).toBe(true);
        expect(game, `the wall ${side} is laid as the wall's painter lays it`).toEqual(own);
      }
      // a wall of the field (no legal ground on it): nothing of the map wall's part, and what the solids' rows lay for the class or nothing
      const field: Laid[] = [];
      painter!(wall('y0', null), sinkOf(field));
      expect(field.filter((p) => p.what.startsWith(`${WALLS_PART}/`))).toEqual([]);
      // Where the land has no row of the class the wall is never unseen: the plain flat (solids.ts, plainWall), boxes alone, on the item's own place.
      if (!SOLIDS.some((r) => r.class === cls)) {
        expect(field.length).toBeGreaterThan(0);
        expect(field.every((p) => p.what === 'box')).toBe(true);
      } else expect(field.filter((p) => p.what === 'box')).toEqual([]);
    } finally { unregisterSolids(); drop(GAME as never); }
    expect(lookFor('solid', cls, '')).toBeNull();
  });

  it('its folder holds a part.json for the land\'s pack, every frame the painter names with its "from", and no dev manifest', { timeout: READ_MS }, () => {
    const dir = join(ROOT, 'assets-src', WALLS_PART);
    expect(existsSync(join(dir, 'part.dev.json'))).toBe(false);
    const part = JSON.parse(readFileSync(join(dir, 'part.json'), 'utf8')) as { part: string; pack: string; frames: { name: string; file: string; from: string }[] };
    const floor = JSON.parse(readFileSync(join(ROOT, 'assets-src', 'floor-la1', 'part.json'), 'utf8')) as { pack: string };
    expect(part.part).toBe(WALLS_PART);
    expect(part.pack).toBe(floor.pack);
    // Each run is cut along its length into pieces <run>_0, <run>_1, ... (the sheets' builder's word of Dec 4, 2026,
    // 6:18 AM MT: a run in one frame left a sheet nearly empty); the painter lays them end to end. The corners whole.
    const names = part.frames.map((f) => f.name);
    const pieces = names.filter((n) => !n.endsWith(FOOT_FRAMES.foot));
    // The lower wall too (the lead's answer to the fifth sheet, Dec 4, 2026, 7:36 AM MT: "YES, build it as on the sheet"):
    // its run's pieces and its two towers.
    const named: string[] = [...WALL_FRAMES.corner.y0, ...WALL_FRAMES.corner.y1];
    for (const run of [WALL_FRAMES.run.x0, WALL_FRAMES.run.x1, WALL_FRAMES.run.y0, WALL_FRAMES.run.y1]) {
      const count = pieces.filter((n) => n.startsWith(`${run}_`)).length;
      expect(count, `${run}: its pieces`).toBeGreaterThan(0);
      for (let k = 0; k < count; k++) named.push(`${run}_${k}`);
    }
    // The Bridge's rail (the lead's mail of Dec 4, 2026, 10:00 AM MT): its two runs' pieces and the river's tile.
    for (const run of [RAIL_FRAMES.run.y0, RAIL_FRAMES.run.y1]) {
      const count = pieces.filter((n) => n.startsWith(`${run}_`)).length;
      expect(count, `${run}: its pieces`).toBeGreaterThan(0);
      for (let k = 0; k < count; k++) named.push(`${run}_${k}`);
    }
    named.push(RAIL_FRAMES.river);
    // THE FEET (the lead's ruling of Dec 4, 2026, 1:25 PM MT): each piece whose picture lay past its face line on
    // the ground's side is cut there, and its foot is a frame of its own: the upper wall's, the two side walls',
    // the upper rail's and the two upper towers'. A lower piece has none: all of it lies past the bound.
    for (const run of [WALL_FRAMES.run.x0, WALL_FRAMES.run.x1, WALL_FRAMES.run.y0, RAIL_FRAMES.run.y0]) {
      for (const n of [...named]) if (n.startsWith(`${run}_`)) named.push(`${n}${FOOT_FRAMES.foot}`);
    }
    for (const corner of WALL_FRAMES.corner.y0) named.push(`${corner}${FOOT_FRAMES.foot}`);
    // THE WALL OF A BOSS'S RING (the lead's word of Dec 5, 2026, 4:59 AM MT; ring-wall.ts, ring-wall.test.ts): its
    // stakes, its four blue banners, the gate barred and unbarred, the three pictures of a broken stake.
    const ring = RING_WALL.frames;
    for (let k = 0; k < RING_WALL.stakes; k++) named.push(`${ring.stake}${k}`);
    for (let k = 0; k < RING_WALL.blues; k++) named.push(`${ring.blue}${k}`);
    named.push(ring.barred, ring.openLeft, ring.openRight, ...ring.broken);
    // THE GARGOYLE'S FALLEN BLOCK (the lead's ruling of Dec 5, 2026, 9:02 AM MT: "the five pictures in land 1's
    // pack"; raised.ts, raised.test.ts): the chunk whole and cracked, and its three heaps.
    named.push(FALLEN_BLOCK.whole, FALLEN_BLOCK.cracked, ...FALLEN_BLOCK.heaps);
    expect([...names].sort()).toEqual([...named].sort());
    for (const f of part.frames) {
      expect(existsSync(join(dir, f.file)), f.file).toBe(true);
      expect(existsSync(join(dir, f.from)), `${f.name}: its "from" ${f.from}`).toBe(true);
    }
  });

  it('each side wall\'s run holds its gate (O1121): as wide as the plan\'s gate, in the run\'s middle, a pier at each end, and iron', { timeout: READ_MS }, () => {
    // game-plan/BALANCE-feel.md l.307: the Walled Courtyard's gates stand "centred on its four walls", each
    // escape_gate_width_L wide. The gate is painted into the run by assets-src/walls-la1/make.py, whose facts
    // (make.json) are read here; `make.py --check` holds the pictures to those facts.
    type Gate = { setting: SettingName; x_l: number; x_r: number; piers: { side: string }[]; bars: number };
    type Run = { gate?: Gate; scale: number; wall_px: [number, number] };
    const made = JSON.parse(readFileSync(join(ROOT, 'assets-src', WALLS_PART, 'make.json'), 'utf8')) as { px_per_L: number; run_left: Run; run_right: Run };
    for (const [name, run] of [['run_left', made.run_left], ['run_right', made.run_right]] as const) {
      const gate = run.gate;
      expect(gate, `${name}: its gate`).toBeDefined();
      if (gate === undefined) continue;
      const onePx = 1 / made.px_per_L;
      expect(Math.abs((gate.x_r - gate.x_l) * run.scale / made.px_per_L - settingNumber(gate.setting)), `${name}: as wide as ${gate.setting}`).toBeLessThanOrEqual(onePx);
      expect(Math.abs((gate.x_l + gate.x_r) / 2 * run.scale - run.wall_px[1] / 2), `${name}: in the run's middle, in px`).toBeLessThanOrEqual(1);
      expect(gate.piers.map((p) => p.side)).toEqual(['first', 'last']);
      expect(gate.bars).toBeGreaterThan(0);
    }
  });

  it('a side wall\'s gate throws ONE soft shade in the ladder\'s place: no line of it in make.json, and no row of the ladder left on the grass at the left wall\'s foot', { timeout: READ_MS }, () => {
    // The lead's ruling of Dec 5, 2026, 1:06 AM MT, on the twenty-fifth sheet (row O1121): "THE LESSER OFFER IS CUT
    // (one soft shade in the ladder's place, nothing else); the far end's side is NOT cut", "red first where a test
    // can hold it (no row of the ladder left on the grass: your own measure of the darker runs)". Before it the
    // shade was a line for each bar, stile and rail (this test held `shade_lines` above the bars' count).
    // THE MEASURE, the test's own: on the feet of the left run (the pieces the game loads, joined along the run;
    // the right wall throws its shade off the field), a px is DARKER where its alpha stands RUNG.step above the
    // px RUNG.reach before it AND the px RUNG.reach after it; a run of such px along the wall is a rung (a bar's
    // or a stile's line); px that are darker ACROSS the wall, standing in one column for more than RUNG.rail px
    // along it, are a rail's line (the leaning end of a stub's own shade is darker across the wall for a few
    // rows where it runs out into the bay's light, and is no rail). One soft shade has neither: it falls one way
    // and has no second side. The wall's own shade under a stub is wider than twice the reach and is no rung.
    const RUNG = { reach: 6, step: 20, rail: 12 } as const;
    type Gate = { bars: number; shade_lines: number; shade_stripes?: number };
    type Run = { gate: Gate; pieces: { count: number } };
    const dir = join(ROOT, 'assets-src', WALLS_PART);
    const made = JSON.parse(readFileSync(join(dir, 'make.json'), 'utf8')) as Record<string, Run>;
    for (const name of [WALL_FRAMES.run.x0, WALL_FRAMES.run.x1]) {
      expect(made[name]!.gate.shade_lines, `${name}: the lines of its gate's shade`).toBe(0);
      expect(made[name]!.gate.shade_stripes, `${name}: the stripes read back on its sill`).toBe(0);
    }
    const run = WALL_FRAMES.run.x0;
    const feet = Array.from({ length: made[run]!.pieces.count }, (_, k) => decodePng(readFileSync(join(dir, `${run}_${k}${FOOT_FRAMES.foot}.png`))) as { width: number; height: number; data: Uint8Array });
    const wide = feet[0]!.width;
    const alpha: Uint8Array[] = [];
    for (const f of feet) {
      expect(f.width).toBe(wide);
      for (let y = 0; y < f.height; y++) alpha.push(Uint8Array.from({ length: wide }, (_, x) => f.data[(y * wide + x) * 4 + 3]!));
    }
    const high = alpha.length;
    const at = (x: number, y: number): number => alpha[y]![x]!;
    let rungs = 0, rails = 0;
    for (let x = 0; x < wide; x++) {
      let was = false;
      for (let y = RUNG.reach; y < high - RUNG.reach; y++) {
        const is = at(x, y) - at(x, y - RUNG.reach) > RUNG.step && at(x, y) - at(x, y + RUNG.reach) > RUNG.step;
        if (is && !was) rungs++;
        was = is;
      }
    }
    for (let x = RUNG.reach; x < wide - RUNG.reach; x++) {
      let long = 0;
      for (let y = 0; y <= high; y++) {
        const is = y < high && at(x, y) - at(x - RUNG.reach, y) > RUNG.step && at(x, y) - at(x + RUNG.reach, y) > RUNG.step;
        if (is) long++;
        else { if (long > RUNG.rail) rails++; long = 0; }
      }
    }
    expect(high).toBeGreaterThan(wide);
    expect({ rungs, rails }, 'the ladder on the grass').toEqual({ rungs: 0, rails: 0 });
  });

  it('the lower wall\'s gate stands in the wall\'s outer face: a sill through the walk\'s depth, and no iron over the lower parapet\'s tops', { timeout: READ_MS }, () => {
    // The manager's BUILD-53 by the lead's mail of Dec 4, 2026, 8:47 AM MT: "the gate's bars rise over the walk, so the
    // lower gate reads as the upper gate's picture laid on". Read from make.json (rows of the take, 0 at the
    // bound's line): the merlons of the lower parapet begin `walk - low_course_top` rows down the walk.
    type Low = { rows_src_px: { walk: number; low_course_top: number }; gate: { iron_first_row_px?: number; sill_rows_px?: [number, number]; top_rows_px: [number, number] } };
    const low = (JSON.parse(readFileSync(join(ROOT, 'assets-src', WALLS_PART, 'make.json'), 'utf8')) as { run_low: Low }).run_low;
    const merlonTop = low.rows_src_px.walk - low.rows_src_px.low_course_top;
    expect(low.gate.iron_first_row_px, 'the first row that holds iron').toBeDefined();
    expect(low.gate.iron_first_row_px ?? -1).toBeGreaterThanOrEqual(merlonTop);
    expect(Math.min(...low.gate.top_rows_px), 'the top rail').toBeGreaterThan(merlonTop);
    expect(low.gate.sill_rows_px).toEqual([0, low.rows_src_px.walk]);
  });

  it('the lower gate\'s sill is no mossier than the walk beside it, and no dark line stands across the walk at an end of the bay', { timeout: READ_MS }, () => {
    // The lead's mail of Dec 4, 2026, 9:13 AM MT: "Two of your own faults I see at 100 percent and want in your next
    // pass by script ...: the sill mossier than the walk beside it, and the dark upright line across the walk at each
    // end of the bay." Read back by make.py from the made run (sill_facts), over the walk's clear rows.
    type Sill = { moss_px_share: number; walk_beside_moss_px_share: [number, number]; line_columns_px: number };
    const sill = (JSON.parse(readFileSync(join(ROOT, 'assets-src', WALLS_PART, 'make.json'), 'utf8')) as { run_low: { gate: { sill?: Sill } } }).run_low.gate.sill;
    expect(sill, 'make.json reads the sill back').toBeDefined();
    expect(sill?.moss_px_share ?? Infinity).toBeLessThanOrEqual(Math.max(...(sill?.walk_beside_moss_px_share ?? [0])));
    expect(sill?.line_columns_px).toBe(0);
  });

  it('no dark upright joint stands on the lower wall under a pier\'s outer side: the run\'s own stones pass under the piers', { timeout: READ_MS }, () => {
    // The lead's mail of Dec 4, 2026, 10:30 AM MT, (b): "the joint under the piers by script in the same hand-in, if
    // no new piece is made" (my own fault 4 on the tenth sheet). Read back by make.py from the made run (joint_facts).
    type Joint = { columns_px: number; columns_as_the_run_px: number; of_px: number };
    const made = JSON.parse(readFileSync(join(ROOT, 'assets-src', WALLS_PART, 'make.json'), 'utf8')) as { run_low: { gate: { joint?: Joint }; pieces: { count: number } } };
    const joint = made.run_low.gate.joint;
    expect(joint, 'make.json reads the joint back').toBeDefined();
    expect(joint?.columns_px).toBe(0);
    expect(joint?.columns_as_the_run_px).toBe(joint?.of_px);
    // no new piece: the lower run is cut into as many pieces as GATES 1 had
    expect(made.run_low.pieces.count).toBe(4);
  });

  it('each of the map wall\'s two gates is a way through the wall: a threshold as deep as the lower wall\'s walk, a side of each pier, the upper\'s iron at the far side and the lower\'s in the near face', { timeout: READ_MS }, () => {
    // The lead's mail of Dec 4, 2026, 9:45 PM MT, on the nineteenth sheet: "OFFER 2 ALONE is cut, for the upper and
    // the lower wall's gate in one hand-in", after one pass: "(a) the threshold reads as a top that is walked on ...;
    // lay it as the lower wall's walk is laid ...; (b) ... one soft shade falling from the iron toward the viewer,
    // not stripes; (c) its two ends are the piers' sides, not straight uprights". Read from make.json, which
    // make.py writes from the made runs (way_through; rows and columns of the take, 0 at the run's first).
    type Way = { threshold_rows_src_px: [number, number]; deep_src_px: number; iron_columns_src_px: [number, number]; iron_foot_row_src_px: number; iron_at: string;
      sides: { side: string; columns_src_px: [number, number] }[]; shade: { stripes: number; deepest_row_src_px: number; least_row_src_px: number } };
    type Run = { rows_src_px?: { walk: number }; gate: { x_l: number; x_r: number; way?: Way } };
    const made = JSON.parse(readFileSync(join(ROOT, 'assets-src', WALLS_PART, 'make.json'), 'utf8')) as Record<string, Run>;
    const walk = made.run_low!.rows_src_px!.walk;
    for (const [name, at] of [[WALL_FRAMES.run.y0, 'the far side'], [WALL_FRAMES.run.y1, 'the near face']] as const) {
      const gate = made[name]!.gate;
      const way = gate.way;
      expect(way, `${name}: make.json reads the way back`).toBeDefined();
      if (way === undefined) continue;
      expect(way.deep_src_px, `${name}: as deep as the lower wall's walk`).toBe(walk);
      expect(way.threshold_rows_src_px[1] - way.threshold_rows_src_px[0]).toBe(way.deep_src_px);
      expect(way.iron_at, `${name}: where the iron hangs`).toBe(at);
      // a side of each pier, inside the gate's own width: the two ends are the piers' sides
      expect(way.sides.map((s) => s.side)).toEqual(['left', 'right']);
      expect(way.sides[0]!.columns_src_px[0]).toBe(gate.x_l);
      expect(way.sides[1]!.columns_src_px[1]).toBe(gate.x_r);
      if (at === 'the far side') {
        // the iron between the piers' sides, its foot at the threshold's far edge
        expect(way.iron_columns_src_px).toEqual([way.sides[0]!.columns_src_px[1], way.sides[1]!.columns_src_px[0]]);
        expect(Math.abs(way.iron_foot_row_src_px - way.threshold_rows_src_px[0])).toBeLessThanOrEqual(1);
      } else {
        // the iron over the gate's whole width, its foot at the wall's foot: the way is seen through it
        expect(way.iron_columns_src_px).toEqual([gate.x_l, gate.x_r]);
        expect(Math.abs(way.iron_foot_row_src_px - way.threshold_rows_src_px[1])).toBeLessThanOrEqual(1);
      }
      // one soft shade, read back from the made threshold: no stripes, deepest at the far edge
      expect(way.shade.stripes, `${name}: the shade's stripes`).toBe(0);
      expect(way.shade.deepest_row_src_px).toBeLessThan(way.shade.least_row_src_px);
    }
  });

  it('the threshold of each of the map wall\'s two gates is worn: toned toward the wall\'s own stone, the upper gate\'s near edge broken on the pieces the game loads, the lower gate\'s whole', { timeout: READ_MS }, () => {
    // Row O1362 of work/OWED.md (the lead's mail of Dec 5, 2026, 12:15 AM MT): "the walls threshold of the gates cut:
    // toned toward the walls own stone and its near edge broken". The lead's ruling of Dec 6, 2026, 11:13 PM MT on
    // the forty-eighth sheet: "the offer is cut in: the upper gate as on the page (the tone and the bitten near
    // edge); at the lower gate hue and saturation alone, its light as it is."
    const dir = join(ROOT, 'assets-src', WALLS_PART);
    type Worn = { the_thresholds_middle_hue_sat_light: [number, number, number]; the_walls_stone_beside_the_way: [number, number, number]; the_thresholds_middle_after: [number, number, number];
      bites?: { columns_px: [number, number]; deep_px: number }[] };
    type Run = { scale: number; gate: { x_l: number; x_r: number; way: { worn?: Worn; sides: { columns_src_px: [number, number] }[] } }; pieces: { count: number } };
    const made = JSON.parse(readFileSync(join(dir, 'make.json'), 'utf8')) as Record<string, Run>;
    // (1) THE TONE, make.py's own reading of the threshold before and after (toned_to), hue in degrees, the others of 1.
    const LIGHT_KEPT = 0.02;
    const turn = (a: number, b: number): number => Math.abs(((a - b + 540) % 360) - 180);
    for (const [name, upper] of [[WALL_FRAMES.run.y0, true], [WALL_FRAMES.run.y1, false]] as const) {
      const worn = made[name]!.gate.way.worn;
      expect(worn, `${name}: make.json reads the worn threshold back`).toBeDefined();
      if (worn === undefined) continue;
      const [h0, s0, v0] = worn.the_thresholds_middle_hue_sat_light, [hw, sw, vw] = worn.the_walls_stone_beside_the_way, [h1, s1, v1] = worn.the_thresholds_middle_after;
      expect(turn(h1, hw), `${name}: the hue nearer the wall's stone`).toBeLessThan(turn(h0, hw));
      expect(Math.abs(s1 - sw), `${name}: the saturation nearer the wall's stone`).toBeLessThan(Math.abs(s0 - sw));
      if (upper) expect(Math.abs(v1 - vw), `${name}: the light nearer the wall's stone`).toBeLessThan(Math.abs(v0 - vw));
      else expect(Math.abs(v1 - v0), `${name}: the light as it was`).toBeLessThanOrEqual(LIGHT_KEPT);
      expect((worn.bites ?? []).length > 0, `${name}: bitten`).toBe(upper);
    }
    // (2) THE NEAR EDGE, by this test's own reading of the pieces the game loads: in each column between the piers'
    // sides (INSET px of the piece off each) the lowest row painted whole (alpha FULL or more: the wall's stone and
    // what stands on it; the foot's shade under it and the ground in a bite are thinner). The edge is the row most
    // columns end on (a weed at the foot ends lower). The upper gate: at least WHOLE of the columns end on the edge
    // (it is bitten, not moved) and at least BITTEN of them end DEEP px or more over it. The lower gate, whose iron
    // stands on the edge: no column ends over it.
    const FULL = 250, INSET = 4, WHOLE = 0.25, BITTEN = 0.2, DEEP = 2;
    for (const [name, upper] of [[WALL_FRAMES.run.y0, true], [WALL_FRAMES.run.y1, false]] as const) {
      const run = made[name]!;
      const pieces = Array.from({ length: run.pieces.count }, (_, k) => decodePng(readFileSync(join(dir, `${name}_${k}.png`))) as { width: number; height: number; data: Uint8Array });
      const from = Math.ceil(run.gate.way.sides[0]!.columns_src_px[1] * run.scale) + INSET, to = Math.floor(run.gate.way.sides[1]!.columns_src_px[0] * run.scale) - INSET;
      const lowest: number[] = [];
      let x0 = 0;
      for (const p of pieces) {
        for (let x = Math.max(from - x0, 0); x < Math.min(to - x0, p.width); x++) {
          let low = -1;
          for (let y = p.height - 1; y >= 0 && low < 0; y--) if (p.data[(y * p.width + x) * 4 + 3]! >= FULL) low = y;
          lowest.push(low);
        }
        x0 += p.width;
      }
      expect(lowest.length, `${name}: the way's columns`).toBe(to - from);
      const ends = new Map<number, number>();
      for (const y of lowest) ends.set(y, (ends.get(y) ?? 0) + 1);
      const edge = [...ends].sort((p, q) => q[1] - p[1] || q[0] - p[0])[0]![0];
      const whole = lowest.filter((y) => y === edge).length / lowest.length, bitten = lowest.filter((y) => edge - y >= DEEP).length / lowest.length;
      if (upper) {
        expect(whole, `${name}: the share of the edge left whole`).toBeGreaterThanOrEqual(WHOLE);
        expect(bitten, `${name}: the share of the edge bitten ${DEEP} px or more`).toBeGreaterThanOrEqual(BITTEN);
      } else {
        expect(lowest.filter((y) => y < edge).length, `${name}: the columns that end over the edge under the iron`).toBe(0);
      }
    }
  });

  it('no dark upright line stands on the upper wall\'s face beside its gate, nor on the lower\'s: the run\'s own stones pass under the piers, and the count on the pieces the game loads is 0', { timeout: READ_MS }, () => {
    // The lead's mail of Dec 4, 2026, 4:38 PM MT, on the still of gate G1 north in the game: "the dark hairlines where
    // the wall's pieces join are a seam, a fault at every gate, and are mended with R116's rev ..., with a count that
    // holds it". MEASURED before the mend: the line is no join of two pieces; it is the bay's dark line down the
    // outer side of each pier of the upper wall, painted by make.py (gate_bay), at 1608 and 1938 px of the run.
    const dir = join(ROOT, 'assets-src', WALLS_PART);
    type Joint = { columns_px: number };
    const made = JSON.parse(readFileSync(join(dir, 'make.json'), 'utf8')) as Record<string, { gate: { joint?: Joint }; pieces: { count: number } }>;
    const part = JSON.parse(readFileSync(join(dir, 'part.json'), 'utf8')) as { size: { px: number; setting: SettingName } };
    // (1) make.py's own reading of the made upper run (joint_facts), as the lower run's is held above.
    const joint = made[WALL_FRAMES.run.y0]!.gate.joint;
    expect(joint, 'make.json reads the upper run\'s joint back').toBeDefined();
    expect(joint?.columns_px).toBe(0);
    // (2) THE COUNT, on the px of the pieces the game loads, by this test's own reading: a column is a dark upright
    // line where, on at least LINE_SHARE of the rows that are painted through in it and REACH px to each side, it is
    // darker than DARK of the darker of those two. Outside the gate's own opening (the plan's width about the run's
    // middle, and JAMB px for the jamb's line at the iron) there is none.
    const REACH = 3, DARK = 0.6, LINE_SHARE = 0.7, ROWS_LEAST = 30, SOLID = 200, JAMB = 3;
    const lum = (d: Uint8Array, i: number): number => 0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!;
    for (const run of [WALL_FRAMES.run.y0, WALL_FRAMES.run.y1]) {
      const lines: number[] = [];
      let x0 = 0;
      const pieces = Array.from({ length: made[run]!.pieces.count }, (_, k) => decodePng(readFileSync(join(dir, `${run}_${k}.png`))) as { width: number; height: number; data: Uint8Array });
      const width = pieces.reduce((n, p) => n + p.width, 0);
      expect(width).toBe(part.size.px);
      const half = (settingNumber('escape_gate_width_L') / 2) * (width / settingNumber(part.size.setting)) + JAMB;
      for (const p of pieces) {
        for (let x = REACH; x < p.width - REACH; x++) {
          let rows = 0, dark = 0;
          for (let y = 0; y < p.height; y++) {
            const i = (y * p.width + x) * 4, l = i - REACH * 4, r = i + REACH * 4;
            if (p.data[i + 3]! < SOLID || p.data[l + 3]! < SOLID || p.data[r + 3]! < SOLID) continue;
            rows++;
            if (lum(p.data, i) < DARK * Math.min(lum(p.data, l), lum(p.data, r))) dark++;
          }
          if (rows >= ROWS_LEAST && dark >= LINE_SHARE * rows && Math.abs(x0 + x + 0.5 - width / 2) > half) lines.push(x0 + x);
        }
        x0 += p.width;
      }
      expect(lines, `${run}: the dark upright lines outside the gate's opening, in px of the run`).toEqual([]);
    }
  });

  it('no code of src/ names the wall\'s painter but its own file and the solids\' painter, which hands it its walls', { timeout: READ_MS }, () => {
    const files = (dir: string, out: string[] = []): string[] => {
      for (const n of readdirSync(dir)) {
        const p = join(dir, n);
        if (statSync(p).isDirectory()) files(p, out); else if (/\.(ts|tsx|mjs|js)$/.test(n)) out.push(p);
      }
      return out;
    };
    const own = join(ROOT, 'src', 'world', 'floors', 'walls.ts');
    const named = files(join(ROOT, 'src')).filter((p) => p !== own && /wallPainter|floors\/walls['"]|\.\/walls['"]|WALL_FRAMES/.test(readFileSync(p, 'utf8')));
    expect(named.map((p) => p.slice(ROOT.length + 1).split('\\').join('/'))).toEqual(['src/world/floors/solids.ts']);
  });

  it('the painter, its dev page and its still script read no clock of the machine and no unseeded random number', { timeout: READ_MS }, () => {
    const forbidden = [/Math\s*\.\s*random/, /Date\s*\.\s*now/, /performance\s*\.\s*now/, /new\s+Date\s*\(/, /\bsetInterval\s*\(/, /\bsetTimeout\s*\(/, /crypto\s*\.\s*getRandomValues/];
    for (const file of [join('src', 'world', 'floors', 'walls.ts'), join('tests', 'world', 'floors', 'dev', 'walls.ts'), join('tests', 'world', 'floors', 'dev', 'walls-still.mjs')]) {
      const hits = readFileSync(join(ROOT, file), 'utf8').split('\n').map(withoutLineComment).filter((code) => forbidden.some((re) => re.test(code)));
      expect(hits, file).toEqual([]);
    }
  });
});
