// The map wall's WORKING painter (src/world/floors/walls.ts): what it lays for a wall of the scene's list,
// that it changes nothing, and that nothing of it is in the game (the lead's order of Dec 4, 2026, 1:06 AM
// MT: "nothing goes into the game, the pack or the register before my word on the sheet and the manager's
// word on the look"). No size of the game is typed here: the ground's bounds and the walls' depths below are
// the test's own boxes, and the frames' sizes are the test's own pack.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import type { Bounds } from '../../../src/sim/contract/types';
import { WALL_LOOK } from '../../../src/world/floors/look';
import { WALL_FRAMES, fitted, wallPainter, type WallSide } from '../../../src/world/floors/walls';
import { drop, hold } from '../../../src/world/sheets/pack';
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
/** A wall as the scene lists it: its middle, half its run in x2 or y2, half its depth in `size`. */
function wall(side: WallSide): WorldItem {
  const along = side === 'y0' || side === 'y1';
  const mid = along ? (GROUND.x0! + GROUND.x1!) / 2 : (GROUND.y0! + GROUND.y1!) / 2;
  const run = along ? (GROUND.x1! - GROUND.x0!) / 2 + PAST : (GROUND.y1! - GROUND.y0!) / 2;
  const face = GROUND[side]!;
  const out = side === 'x0' || side === 'y0' ? -HALF : HALF;
  return Object.freeze({ ...blankItem(), kind: 'solid', look: 'wall', id: 0, x: along ? mid : face + out, y: along ? face + out : mid, x2: along ? run : 0, y2: along ? 0 : run, size: HALF }) as unknown as WorldItem;
}
const painter = (side: WallSide | null, ground: Bounds | null = GROUND) => wallPainter(PART, { side: () => side, ground: () => ground });

describe('the map wall\'s working painter', () => {
  it('fits a tile whole between two edges, and leaves it as it is where the ground is open', { timeout: SUMS_MS }, () => {
    expect(fitted(5, 0, 24)).toBe(24 / 5);
    expect(fitted(7, -6, 8)).toBe(7);
    expect(fitted(30, 0, 24)).toBe(24);
    expect(fitted(5, null, 24)).toBe(5);
    expect(fitted(5, 0, null)).toBe(5);
  });

  it('lays nothing for an item that is no wall it knows, or where the ground is not told', { timeout: SUMS_MS }, () => {
    const laid: Laid[] = [];
    painter(null)(wall('y0'), sinkOf(laid));
    painter('y0', null)(wall('y0'), sinkOf(laid));
    expect(laid).toEqual([]);
  });

  it('with no picture held, lays the dusk past the wall alone: one box, the wall\'s own, past the legal ground', { timeout: SUMS_MS }, () => {
    const laid: Laid[] = [];
    painter('y0')(wall('y0'), sinkOf(laid));
    expect(laid).toEqual([{ what: 'box', x: 2, y: GROUND.y0! - HALF, sx: 24 + 2 * PAST, sy: 2 * HALF, colour: WALL_LOOK.beyond.colour, alpha: WALL_LOOK.beyond.alpha, ax: undefined, ay: undefined }]);
  });

  it('lays the upper wall: the dusk, the run from corner to corner with its anchor on the face line, the foot\'s small things inside the ground, the corner on the ground\'s corner', { timeout: SUMS_MS }, () => {
    const laid: Laid[] = [];
    hold(PACK as never);
    try { painter('y0')(wall('y0'), sinkOf(laid)); } finally { drop(PACK as never); }
    expect(laid[0]!.what).toBe('box');
    const run = laid.filter((p) => p.what === `${PART}/${WALL_FRAMES.run.y0}`);
    expect(run).toHaveLength(1);
    expect([run[0]!.x, run[0]!.y, run[0]!.sx, run[0]!.sy, run[0]!.ax, run[0]!.ay]).toEqual([GROUND.x0, GROUND.y0, RUN_TOP.wL, RUN_TOP.hL, 0, RUN_TOP.ay]);
    const corner = laid[laid.length - 1]!;
    expect([corner.what, corner.x, corner.y, corner.ax, corner.ay]).toEqual([`${PART}/${WALL_FRAMES.corner.y0[0]}`, GROUND.x0, GROUND.y0, CORNER.ax, CORNER.ay]);
    // what lies between is the foot's: the kept floor's own frames (none is held here, so none is laid)
    expect(laid).toHaveLength(3);
  });

  it('lays a side wall as a top: its dusk ends at the ground\'s corners, its run stands on the ground\'s edge from the upper corner down', { timeout: SUMS_MS }, () => {
    const laid: Laid[] = [];
    hold(PACK as never);
    try { painter('x0')(wall('x0'), sinkOf(laid)); } finally { drop(PACK as never); }
    expect(laid).toHaveLength(2);
    expect([laid[0]!.what, laid[0]!.x, laid[0]!.y, laid[0]!.sx, laid[0]!.sy]).toEqual(['box', GROUND.x0! - HALF, 1, 2 * HALF, 14]);
    expect([laid[1]!.what, laid[1]!.x, laid[1]!.y, laid[1]!.sx, laid[1]!.sy, laid[1]!.ax, laid[1]!.ay]).toEqual([`${PART}/${WALL_FRAMES.run.x0}`, GROUND.x0, GROUND.y0, RUN_LEFT.wL, RUN_LEFT.hL, RUN_LEFT.ax, 0]);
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

describe('the map wall is WORKING: nothing of it is in the game', () => {
  const files = (dir: string, out: string[] = []): string[] => {
    for (const n of readdirSync(dir)) {
      const p = join(dir, n);
      if (statSync(p).isDirectory()) files(p, out); else if (/\.(ts|tsx|mjs|js)$/.test(n)) out.push(p);
    }
    return out;
  };

  it('no code of src/ names the wall\'s painter but the file that holds it', { timeout: READ_MS }, () => {
    const own = join(ROOT, 'src', 'world', 'floors', 'walls.ts');
    const named = files(join(ROOT, 'src')).filter((p) => p !== own && /wallPainter|floors\/walls['"]|WALL_FRAMES/.test(readFileSync(p, 'utf8')));
    expect(named.map((p) => p.slice(ROOT.length + 1))).toEqual([]);
  });

  it('its folder holds no part.json, so the packer, the register and the ledger do not take it', { timeout: READ_MS }, () => {
    expect(existsSync(join(ROOT, 'assets-src', 'walls-la1', 'part.json'))).toBe(false);
  });

  it('the painter, its dev page and its still script read no clock of the machine and no unseeded random number', { timeout: READ_MS }, () => {
    const forbidden = [/Math\s*\.\s*random/, /Date\s*\.\s*now/, /performance\s*\.\s*now/, /new\s+Date\s*\(/, /\bsetInterval\s*\(/, /\bsetTimeout\s*\(/, /crypto\s*\.\s*getRandomValues/];
    for (const file of [join('src', 'world', 'floors', 'walls.ts'), join('tests', 'world', 'floors', 'dev', 'walls.ts'), join('tests', 'world', 'floors', 'dev', 'walls-still.mjs')]) {
      const hits = readFileSync(join(ROOT, file), 'utf8').split('\n').map((line) => line.replace(/\/\/.*$/, '')).filter((code) => forbidden.some((re) => re.test(code)));
      expect(hits, file).toEqual([]);
    }
  });
});
