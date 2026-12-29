import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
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

it('keeps the Boar cheek and thigh distinct from the Drake’s three scale beds at Blightborn', () => {
  const skin = 'mount-destrier/blight-3-horse-halt-1';
  const eye = 'fx-rings/spark';
  const leg = 'mount-destrier/blight-3-horse-gallop-1';
  const boarCuts = paint(boar, 'gallop-1', 3, gallop);
  expect(boarCuts.map(([name, x, y]) => [name, x, y])).toEqual([
    [skin, 97, 25], [eye, 102, 24], [eye, 102, 24], [leg, 29, 51], [leg, 29, 51],
  ]);
  const drakeCuts = paint('ride-mount_wingless_drake', 'gallop-1', 3, [122, 19, 123, 73, 47, 73, 55, 36]);
  expect(drakeCuts.map(([name, x, y]) => [name, x, y])).toEqual([
    [skin, 102, 21], [skin, 102, 21], [skin, 92, 47], [skin, 92, 47],
    [skin, 52, 39], [skin, 52, 39], [eye, 125, 20], [eye, 125, 20],
  ]);
});

it('leaves the entire fallback to the caller when the pose is not loaded', () => {
  expect(earnedBlight(sink, () => null, boar, 'gallop-1', 3, gallop,
    () => { throw new Error('partial coat before fallback'); })).toBe(false);
});
