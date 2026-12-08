// The Quarrelmaster's crank: the shaft stays whole while the handle turns (my row of Dec 7, 2026, 3:50 PM MT, named
// to the lead with my pick: "the level layer's turn cut again by the down layer's means, no take, red first").
//
// SEEN on a look sheet at four times the source's pixels (STATED, my eye): the LEVEL layer's turn showed a gap in
// the shaft beside the knuckle at its second place, because the first cut lifted the knuckle and the shaft's first
// collar with the arm and squashed them with it. The cut of the layers of a steep aim down keeps the knuckle's disc
// as painted and squashes the arm alone. THE MEASURE: along the shaft's own line, from the knuckle to the second
// point of that line the part's layers.json names, the picture holds more paint than not at every half pixel, in a
// band of a few pixels about the line, in every place of the turn of every layer of both forms. The line and its
// points are read from the part's own file; the pictures are the part's frames as they are cut.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { layersOf } from '../../../../src/world/bodies/big/layered';
import { QUARRELMASTER_PART } from '../../../../src/world/bodies/big/quarrelmaster';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { readPng } from '../png';

const ROOT = resolve('.');
const P = QUARRELMASTER_PART;
const l = layersOf(P);
/** The measure's own breadth, in pixels of the keys' canvas to each side of the line (a pick of this test: the shaft as painted is broader). */
const BAND = 3;
/** More paint than not. */
const PAINT = 127;

interface Frame { name: string; file: string; anchor?: number[] }
const part = wholePart(P, ROOT) as { anchor: number[]; frames: Frame[] };
type Outline = { knuckle: number[]; shaftTo: number[]; shift?: number[] };
const source = JSON.parse(readFileSync(join(ROOT, 'assets-src', P, 'layers.json'), 'utf8')) as Record<string, Outline | undefined>;
const canvas = (JSON.parse(readFileSync(join(ROOT, 'assets-src', P, 'layers', 'index.json'), 'utf8')) as { canvas: { width: number; height: number } }).canvas;

const LAYERS: { said: string; turn: readonly string[] | undefined; outline: string }[] = [
  { said: 'the level layer', turn: l.crankTurn, outline: 'crank' },
  { said: 'the layer of a steep aim down', turn: l.downTurn, outline: 'crankDown' },
  { said: 'the stronger form\'s level layer', turn: l.stronger?.crankTurn, outline: 'dreadCrank' },
  { said: 'the stronger form\'s layer of a steep aim down', turn: l.stronger?.downTurn, outline: 'dreadCrankDown' },
];

/** The least paint (0: clear; 255: whole) the picture holds in the band about the line from `a` to `b`, and where. */
function leastPaint(file: string, a: number[], b: number[]): { least: number; at: [number, number] } {
  const p = readPng(join(ROOT, 'assets-src', P, file));
  expect([p.width, p.height], file).toEqual([canvas.width, canvas.height]);
  const far = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!), u = [(b[0]! - a[0]!) / far, (b[1]! - a[1]!) / far], n = [-u[1]!, u[0]!];
  let least = 255, at: [number, number] = [0, 0];
  for (let t = 0; t <= far; t += 0.5) {
    for (let off = -BAND; off <= BAND; off++) {
      const x = Math.round(a[0]! + u[0]! * t + n[0]! * off), y = Math.round(a[1]! + u[1]! * t + n[1]! * off);
      const paint = p.rgba[(y * p.width + x) * 4 + 3]!;
      if (paint < least) { least = paint; at = [x, y]; }
    }
  }
  return { least, at };
}

describe('the shaft of the crank through the turn', () => {
  for (const row of LAYERS) {
    it(`${row.said}: the shaft holds its paint from the knuckle to its line's second point in every place of the turn`, () => {
      const spec = source[row.outline];
      expect(spec, row.outline).toBeDefined();
      expect(row.turn, `${row.said}: no turn`).toBeDefined();
      const shift = spec!.shift ?? [0, 0];
      const a = [spec!.knuckle[0]! + shift[0]!, spec!.knuckle[1]! + shift[1]!], b = [spec!.shaftTo[0]! + shift[0]!, spec!.shaftTo[1]! + shift[1]!];
      const names = [...new Set(row.turn!)];
      expect(names.length).toBeGreaterThan(1);
      const holes: string[] = [];
      for (const name of names) {
        const f = part.frames.find((g) => g.name === name);
        expect(f, `the part holds no frame ${name}`).toBeDefined();
        const { least, at } = leastPaint(f!.file, a, b);
        if (least <= PAINT) holes.push(`${name}: paint ${least} of 255 at (${at[0]}, ${at[1]})`);
      }
      expect(holes).toEqual([]);
    });
  }
});
