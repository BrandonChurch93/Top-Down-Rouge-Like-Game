// The looks of the ice that the sheets alone show (src/world/bodies/dev/ice-offers.ts; the lead's mails of
// Dec 4, 2026, 6:00 and 7:39 AM MT): the former block and offer A, the cut block. NOT built in the game: the
// game's ice is the crystals (src/world/bodies/ice.ts; tests/world/bodies/frozen.test.ts). What the sheets
// say of the two is held here: what each costs in shapes, that each is boxes and points in the plan's colours
// alone, that the cut block leaves no straight side whole, and that the game reads neither.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldShape, WorldSink } from '../../../src/contracts/world';
import { ICE, iceLeanOf, layIce } from '../../../src/world/bodies/ice';
import { iceBlock } from '../../../src/world/bodies/plan';
import { layBlock, layCutBlock, layOffered, shapesOf } from '../../../src/world/bodies/dev/ice-offers';

/** This file's own time limit, in ms: it reads the tree's files, it rides no loop. */
const LIMIT_MS = 60_000;
type Shape = { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Lay = typeof layIce;
/** A proof's own: a device px in L, as a window of 80 px a L has it; a body's box and place, no numbers of the game. */
const PIXEL_L = 1 / 80, CX = 3, CY = 4, W = 1.6, H = 1.8;
function laid(lay: Lay, id = 0, alpha = 1, w = W, h = H): Shape[] {
  const shapes: Shape[] = [];
  const sink = { now: 0, pixelL: PIXEL_L, add: (shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number, a: number) => { shapes.push({ shape, x, y, sx, sy, rot, colour, alpha: a }); }, picture: () => { throw new Error('an offer lays no picture'); } } as unknown as WorldSink;
  lay(sink, CX, CY, w, h, id, alpha);
  return shapes;
}
const OFFERS: readonly (readonly [string, Lay])[] = [['the former block', layBlock], ['the cut block', layCutBlock]];
/** Whether a colour lies between the plan's ice and its ivory line or its dark edge, channel by channel. */
function ofThePlan(colour: number): boolean {
  const ice = iceBlock();
  const between = (to: number): boolean => [16, 8, 0].every((s) => { const c = (colour >> s) & 0xff, a = (ice.rgb >> s) & 0xff, b = (to >> s) & 0xff; return c >= Math.min(a, b) && c <= Math.max(a, b); });
  return between(ice.lightRgb) || between(ice.darkRgb);
}

describe('the two looks of the ice that the sheets alone show (dev only; the lead\'s mails of Dec 4, 2026, 6:00 and 7:39 AM MT)', () => {
  it('neither costs more shapes than the game\'s ice, and the game\'s costs what it says', () => {
    expect(shapesOf(layIce)).toBe(ICE.parts);
    expect(shapesOf(layBlock)).toBeLessThanOrEqual(ICE.parts);
    expect(shapesOf(layCutBlock)).toBeLessThanOrEqual(ICE.parts);
  }, LIMIT_MS);

  it.each(OFFERS)('%s is boxes and points alone, as many on every body, in the plan\'s ice, its ivory, its dark edge and mixes of them', (_name, lay) => {
    const s = laid(lay);
    expect(s.length).toBe(shapesOf(lay));
    expect(s.every((p) => p.shape === 'box' || p.shape === 'tri')).toBe(true);
    expect(s.every((p) => ofThePlan(p.colour))).toBe(true);
    expect(s.every((p) => p.alpha > 0 && p.alpha <= 1 && p.sx > 0 && p.sy > 0)).toBe(true);
    // a pack's cost is its bodies times one block's: the count does not move with the body's size or id
    for (const [w, h, id] of [[0.5, 0.6, 1], [2.4, 3.2, 7], [1.2, 0.7, 12]] as const) expect(laid(lay, id, 1, w, h).length).toBe(s.length);
  }, LIMIT_MS);

  it.each(OFFERS)('%s fades with its body, lays nothing on no body, and is the same picture for the same body', (_name, lay) => {
    const whole = laid(lay), half = laid(lay, 0, 1 / 2);
    expect(half.map((p) => p.alpha)).toEqual(whole.map((p) => p.alpha / 2));
    expect(laid(lay, 0, 0)).toHaveLength(0);
    expect(laid(lay, 0, 1, 0, H)).toHaveLength(0);
    expect(laid(lay)).toEqual(whole);
    // it leans as the game's ice leans, by the body's id: another body, another picture, by that lean alone
    const other = laid(lay, 5);
    expect(other).not.toEqual(whole);
    expect(other.map((p) => p.rot - whole[other.indexOf(p)]!.rot).every((d) => Math.abs(d - (iceLeanOf(5) - iceLeanOf(0))) < 1e-12)).toBe(true);
  }, LIMIT_MS);

  it('the cut block leaves no straight side whole: no box as tall as the block reaches its side, and each side comes to a point past it', () => {
    const s = laid(layCutBlock, 0), rot = iceLeanOf(0);
    const bw = W * (1 + 2 * ICE.pad), bh = H * (1 + 2 * ICE.pad);
    // a shape's middle in the block's own leaning space
    const own = (p: Shape): [number, number] => { const dx = p.x - CX, dy = p.y - CY; return [dx * Math.cos(rot) + dy * Math.sin(rot), -dx * Math.sin(rot) + dy * Math.cos(rot)]; };
    const tall = s.filter((p) => p.shape === 'box' && p.rot === rot && p.sy >= bh * (1 - 1e-9));
    expect(tall.length).toBeGreaterThan(0);
    for (const p of tall) expect(Math.abs(own(p)[0]) + p.sx / 2).toBeLessThan(bw / 2);
    // the bevels: a point along the block's own x to each side, its tip past the block's side, its foot shorter than the side
    const bevels = s.filter((p) => p.shape === 'tri' && (Math.abs(p.rot - rot) < 1e-9 || Math.abs(p.rot - rot - Math.PI) < 1e-9));
    const tips = bevels.map((p) => own(p)[0] + Math.cos(p.rot - rot) * p.sx / 2);
    expect(Math.max(...tips)).toBeGreaterThan(bw / 2);
    expect(Math.min(...tips)).toBeLessThan(-bw / 2);
    for (const p of bevels) expect(p.sy).toBeLessThan(bh);
    // and no line of the block runs a side's whole height: every dark or light line upright in the block's space is shorter than the block
    const upright = s.filter((p) => p.shape === 'box' && p !== tall[0] && Math.abs(Math.abs(Math.sin(p.rot - rot)) - 1) < 1e-9);
    for (const p of upright) expect(p.sx).toBeLessThan(bh);
  }, LIMIT_MS);

  it('the former block is a block: its first box covers the body\'s box across and nearly its height, and the game\'s ice lays no such box', () => {
    const block = laid(layBlock, 0)[0]!;
    expect(block.shape).toBe('box');
    expect(block.sx).toBeGreaterThan(W);
    expect(block.sy).toBeGreaterThan(H);
    expect(laid(layIce, 0).some((p) => p.shape === 'box' && p.sx >= W && p.sy >= H)).toBe(false);
    // and the three looks are three pictures
    const pictures = [layIce, layBlock, layCutBlock].map((lay) => JSON.stringify(laid(lay, 0)));
    expect(new Set(pictures).size).toBe(pictures.length);
  }, LIMIT_MS);

  it('the offer as the sheet showed it (the control of the first hold) is the game\'s crystals but for the two shards before the tall crystal: every other shape the same', () => {
    const game = laid(layIce), offered = laid(layOffered as Lay);
    expect(offered).toHaveLength(game.length);
    // the two shards before the crystal are the last shapes, two each (frozen.test.ts)
    const before = 4;
    expect(offered.slice(0, game.length - before)).toEqual(game.slice(0, game.length - before));
    for (let i = game.length - before; i < game.length; i++) expect(offered[i], `shape ${i}`).not.toEqual(game[i]);
  }, LIMIT_MS);

  it('the crystal\'s two halves round a body that wears a rim are the whole crystal: the first ICE.under shapes, then the others', () => {
    const half = (which: 'under' | 'over'): Shape[] => laid(((sink, cx, cy, w, h, id, alpha) => layIce(sink, cx, cy, w, h, id, alpha, which)) as Lay);
    const whole = laid(layIce);
    expect(half('under')).toEqual(whole.slice(0, ICE.under));
    expect(half('over')).toEqual(whole.slice(ICE.under));
    expect(ICE.under).toBeGreaterThan(0);
    expect(ICE.under).toBeLessThan(ICE.parts);
  }, LIMIT_MS);

  it('the game reads neither: no file of src/ outside src/world/bodies/dev/ names ice-offers', () => {
    const hits: string[] = [];
    const walk = (dir: string): void => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) { if (!path.endsWith(join('world', 'bodies', 'dev'))) walk(path); continue; }
        if (/\.(ts|tsx|mjs|js|html)$/.test(name) && readFileSync(path, 'utf8').includes('ice-offers')) hits.push(path);
      }
    };
    walk('src');
    expect(hits).toEqual([]);
  }, LIMIT_MS);
});
