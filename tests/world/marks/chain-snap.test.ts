import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { makeEliteBed, start } from '../../sim/enemies/elites/bed';
import { recorder } from './raster';

it('reels two painted chains into the veteran disk, preserving its ivory tips and fallback', () => {
  const bed = makeEliteBed('Huntsman of the Glade', false, true);
  bed.rider(1, 0);
  start(bed, 'Chain-Snare Orbit, Huntsman of the Glade');
  const ring = bed.hazards().find(h => h.shape.kind === 'ring')!;
  bed.step(ring.endAt - bed.state.clock.tick + 1);
  const disk = bed.hazards().find(h => h.shape.kind === 'circle');
  if (disk?.shape.kind !== 'circle') throw Error('Missing veteran snap');
  const { x, y, r } = disk.shape;
  bed.step(disk.liveAt - bed.state.clock.tick);
  const row = new SceneModel().list(bed.state, .5).find(i => i.kind === 'hazard' && i.id === disk.id && !i.line && !i.edges)!;
  const key = 'fx-flail/chain';
  function draw(now: number, wall = false) {
    const { sink, parts } = recorder(.01, now);
    const links: number[] = [];
    const part: NonNullable<PictureSink['part']> = (name, px, py, w, h, _rot, _tint, _alpha, ax, ay, _add, l, top, right, bottom) => {
      if (name !== key) return;
      expect(91 * (ax! + (l - px) / w)).toBeCloseTo(0);
      expect(14 * (ay! + (top - py) / h)).toBeCloseTo(1);
      expect(91 * (ax! + (right - px) / w)).toBeCloseTo(14);
      expect(14 * (ay! + (bottom - py) / h)).toBeCloseTo(13);
      const reach = Math.hypot(right - px, bottom - py);
      const d = Math.hypot(px - x, py - y);
      expect(d + reach).toBeLessThan(r);
      if (wall) expect(px - reach).toBeGreaterThan(x);
      links.push(d);
    };
    const paint = Object.assign(sink, { part });
    hazard(row, wall ? cutSink(paint, lessOf([[1, 0, x]]), .001) : paint);
    return { links, parts, tips: parts.filter(p => p.shape === 'disc' && p.colour === 0xfff2cb) };
  }
  const now = disk.liveAt + .5;
  const bare = draw(now);
  expect(bare.links).toHaveLength(0);
  expect(bare.tips).toHaveLength(2);
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const iron = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(iron);
  try {
    const first = draw(now), last = draw(disk.endAt - .5);
    expect(first.parts).toEqual(bare.parts);
    expect(first.links.length).toBeGreaterThan(last.links.length);
    expect(last.links.length).toBeGreaterThan(0);
    for (const frame of [first, last]) {
      expect(frame.tips).toHaveLength(2);
      for (const tip of frame.tips) expect(Math.hypot(tip.x - x, tip.y - y)).toBeGreaterThan(Math.max(...frame.links));
    }
    expect(Math.max(...last.links)).toBeLessThan(Math.max(...first.links));
    expect(draw(now, true).links.length).toBeLessThan(first.links.length);
    expect(draw(disk.endAt).links).toHaveLength(0);
  } finally { drop(iron); }
});
