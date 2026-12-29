import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { beastMarks } from '../../src/world/rider/beast-marks';
import { earnedBlight } from '../../src/world/rider/earned-blight';
import type { FrameBook } from '../../src/world/rider/index';

const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as {
  frames: Record<string, ReturnType<FrameBook>>;
};
const sink = { add() {}, picture() {} };
const boar = 'ride-mount_giant_boar';
const gallop = [104, 22, 106, 80, 9, 75, 24, 43];

function paint(part: string, key: string, rank: number, marks: number[]) {
  const frames: FrameBook = name => pack.frames[name] ?? null;
  const draws: Parameters<Parameters<typeof earnedBlight>[6]>[] = [];
  expect(earnedBlight(sink, frames, part, key, rank, marks, (...args) => draws.push(args))).toBe(true);
  for (const [name, , , w, h, , ax, ay] of draws) {
    expect(frames(name)).toBeTruthy();
    expect(w * h).toBeGreaterThan(0);
    expect(ax > 0 && ax < 1 && ay > 0 && ay < 1).toBe(true);
  }
  return draws;
}

it('uses packed MU7 cuts at the moving thigh, not the horse pivot or saddle', () => {
  const thigh = (part: string, key: string, rank: number, marks: number[]) => {
    const cuts = paint(part, key, rank, marks).filter(([name]) => name === `mount-destrier/blight-${rank}-horse-${key}`);
    expect(cuts).toHaveLength(rank === 1 ? 1 : 2);
    return cuts[cuts.length - 1]!;
  };
  let span = 0;
  for (const rank of [1, 2, 3]) {
    const [, u, v, w, h] = thigh(boar, 'gallop-1', rank, gallop);
    expect(u >= 25 && u <= 34 && v >= 48 && v <= 57).toBe(true);
    expect(Math.hypot(w, h)).toBeGreaterThan(span);
    span = Math.hypot(w, h);
  }
  // Gryphon's haunch mark is on the wing edge: the skin lies below it.
  const [, x, y] = thigh('ride-mount_gryphon', 'rear-2', 2, [65, 11, 101, 53, 24, 138, 28, 91]);
  expect(x >= 34 && x <= 46 && y >= 98 && y <= 111).toBe(true);
  // At full extension the Hart's leg folds back behind the blanket.
  const [, hx, hy] = thigh('ride-mount_ninth', 'gallop-5', 2, [96, 46, 75, 119, 9, 95, 31, 70]);
  expect(hx >= 17 && hx <= 24 && hy >= 71 && hy <= 80).toBe(true);
});

it('keeps Blightborn on the rearing Gryphon’s eye, thigh below the wing and wrist above the talons', () => {
  const cuts = paint('ride-mount_gryphon', 'rear-2', 3, [65, 11, 101, 53, 24, 138, 28, 91]);
  const skin = 'mount-destrier/blight-3-horse-halt-1';
  expect(cuts.map(([name, x, y]) => [name, x, y])).toEqual([
    ['fx-rings/spark', 63, 12], ['fx-rings/spark', 63, 12],
    [skin, 37, 100], [skin, 37, 100], [skin, 81, 53], [skin, 81, 53],
  ]);
});

it('carries Blightborn below the White Hart’s blanket at full extension', () => {
  const cuts = paint('ride-mount_ninth', 'gallop-5', 3, [96, 46, 75, 119, 9, 95, 31, 70]);
  const skin = 'mount-destrier/blight-3-horse-halt-1';
  expect(cuts.map(([name, x, y]) => [name, x, y])).toEqual([
    ['fx-rings/spark', 98, 47], ['fx-rings/spark', 98, 47],
    [skin, 24, 84], [skin, 24, 84], [skin, 69, 82],
  ]);
});

it('keeps the Boar cheek, foreleg and thigh distinct from the Drake’s three scale beds at Blightborn', () => {
  const skin = 'mount-destrier/blight-3-horse-halt-1';
  const eye = 'fx-rings/spark';
  const leg = 'mount-destrier/blight-3-horse-gallop-1';
  const boarCuts = paint(boar, 'gallop-1', 3, gallop);
  expect(boarCuts.filter(cut => !cut[10]).map(([name, x, y]) => [name, x, y])).toEqual([
    [skin, 97, 25], [skin, 83, 59], [skin, 83, 59],
    [eye, 102, 24], [eye, 102, 24], [leg, 29, 51], [leg, 29, 51],
  ]);
  const drakeCuts = paint('ride-mount_wingless_drake', 'gallop-1', 3, [122, 19, 123, 73, 47, 73, 55, 36]);
  expect(drakeCuts.map(([name, x, y]) => [name, x, y])).toEqual([
    [skin, 102, 21], [skin, 102, 21], [skin, 92, 47], [skin, 92, 47],
    [skin, 52, 39], [skin, 52, 39], [eye, 125, 20], [eye, 125, 20],
  ]);
});

it('clips the Boar’s Blightborn hide below the mail as its hind leg folds under the purchased cloth', () => {
  for (const [key, hock, knee] of [
    ['gallop-1', [24,64], [83,59]],
    ['gallop-3', [49,66], [75,58]],
  ] as const) {
    const frame = pack.frames[boar + '/' + key]!;
    const patches: number[][] = [];
    beastMarks({ add() {}, picture() {}, part(name, x, y, _w, _h, _angle, _tint, _alpha, ax, ay, _light, l, t, r, b) {
      if (name !== 'mount-destrier/blight-3-horse-halt-1') return;
      expect([ax, ay]).toEqual([14 / 108, 67 / 87]);
      patches.push([x, y, r - l, b - t].map(n => Math.round(n * 98.534446)));
    } }, boar, key, 'blight3 steel3', frame, frame.ax * frame.wL, frame.ay * frame.hL, 1, 0,
    name => pack.frames[name] ?? null);
    expect(patches).toEqual([[...hock, 12, 10], [...knee, 12, 12]]);
  }
});

it('draws the Sabre Cat’s Blightborn shoulder and eye through a stride, a halt and a rear', () => {
  const part = 'ride-mount_sabre_cat';
  const frames: FrameBook = name => pack.frames[name] ?? null;
  for (const [key, eyeX, eyeY, shoulderX, shoulderY, angle] of [
    ['gallop-4', 115, 21, 85, 40, 2.04],
    ['halt-1', 112, 16, 88, 46, 2.04],
    ['rear-2', 74, 12, 82, 58, .28],
  ] as const) {
    const frame = frames(part + '/' + key)!;
    const draws: [string, number, number, number][] = [];
    const record = (name: string, x: number, y: number, _w: number, _h: number, rotation: number) =>
      draws.push([name, Math.round(x * 98.534446), Math.round(y * 98.534446), rotation]);
    beastMarks({ add: record, picture: record }, part, key, 'blight3', frame,
      frame.ax * frame.wL, frame.ay * frame.hL, 1, 0, frames);
    expect(draws).toContainEqual(['mount-destrier/blight-3-horse-halt-1', shoulderX, shoulderY, angle]);
    expect(draws).toContainEqual(['disc', eyeX, eyeY, .28]);
  }
});

it('leaves the entire fallback to the caller when the pose is not loaded', () => {
  expect(earnedBlight(sink, () => null, boar, 'gallop-1', 3, gallop,
    () => { throw new Error('partial coat before fallback'); })).toBe(false);
});
