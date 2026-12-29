import { readFileSync } from 'node:fs';
import type { Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim';
import { weaponLines } from '../../../src/world/effects';
import { riderPainter } from '../../../src/world/rider';
import { keepOutfitSource } from '../../../src/world/rider/outfit-source';

it('cuts the mounted shaft and glove from retained paint and keeps the live thrust at the fist', async () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } },
    1, 'phone', buildModules());
  const scene = new SceneModel();
  const { state } = sim;
  const missing = frames['rider/knight'].sheet;
  let restored = false;
  const book = (k: string) => !restored && frames[k]?.sheet === missing ? null : frames[k];
  const paint = riderPainter(book);
  const thrust = weaponLines(book).find(q => q.look === 'knight_lance')!.painter;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { RiderOutfit } = await import('../../../src/world/rider/outfit');
  const outfit = new RiderOutfit();
  const reads: unknown[] = [];
  vi.stubGlobal('document', { createElement() {
    const canvas = { getContext: (): object => ({ canvas, drawImage(image: unknown) { reads.push(image); },
      clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, fill() {} }) };
    return canvas;
  } });
  try {
    const atlas = {};
    const packed = new Map<string, Texture>();
    for (const k of Object.keys(frames)) {
      if (!k.startsWith('mount-destrier/horse-') && !/^rider\/(?:edge-)?knight$/.test(k)) continue;
      const f = frames[k];
      const texture = { frame: { x: f.x, y: f.y, width: f.w, height: f.h },
        source: { resource: atlas }, defaultAnchor: { x: f.ax, y: f.ay } } as unknown as Texture;
      keepOutfitSource(k, texture);
      packed.set(k, texture);
    }
    reads.length = 0;
    for (let i = 0; i < sim.ctx.ticks(1); ++i) {
      const { events } = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 },
        { type: 'face', side: -1, x: -STEER_GRID, y: 0 }]);
      scene.tick(state, events);
      const list = scene.list(state, 1);
      const lane = list.find(q => q.look === 'knight_lance' && q.state === 'live' && q.shape === 'capsule');
      if (!lane) continue;
      const pics = new Map<string, number[]>();
      const sink = { now: state.clock.tick, add() {}, picture(key: string, x: number, y: number, w: number) { pics.set(key, [x, y, w]); } };
      const rider = asWorldItem(list.find(isKnight)!);
      paint(rider, sink);
      thrust(asWorldItem(lane), sink);
      for (const key of ['rider/knight-grip', 'rider/lance-shaft', 'rider/edge-lance-shaft']) {
        expect(pics.has(key), key).toBe(true);
        expect(outfit.frame(key, null)?.label).toBe(key);
      }
      expect(reads).not.toContain(atlas);
      const tip = pics.get('fx-lance/thrust-tip')!;
      expect(tip[1]).toBeCloseTo(pics.get('rider/lance-shaft')![1]!);
      expect(tip[0]).toBeLessThan(state.rider.pos.x);
      expect(state.rider.vel.x).toBeGreaterThan(0);
      restored = true;
      pics.clear();
      paint(rider, sink);
      thrust(asWorldItem(lane), sink);
      expect(pics.get('rider/lance-shaft')![2]).toBe(frames['rider/knight'].wL);
      expect(pics.get('fx-lance/thrust-tip')![1]).toBeCloseTo(tip[1]!);
      const knight = packed.get('rider/knight')!;
      expect(outfit.frame('rider/knight', knight)).toBe(knight);
      return;
    }
    throw Error('No live jab');
  } finally {
    outfit.clear();
    vi.unstubAllGlobals();
  }
});
