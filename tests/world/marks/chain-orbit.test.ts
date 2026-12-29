import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { tellOf } from '../../sim/enemies/elites/looks';
import { recorder } from './raster';

it('fits iron to both live Huntsman chains without shading the tips or entering the pocket', () => {
  const { bed, marks, tellAt } = tellOf('Chain-Snare Orbit, Huntsman of the Glade');
  const h = marks.find(m => !m.mark)!;
  if (h.shape.kind !== 'ring') throw Error('Expected the hollow orbit');
  const { x, y, rInner, rOuter } = h.shape;
  bed.step(h.liveAt - tellAt);
  const row = new SceneModel().list(bed.state, .5).find(r => r.kind === 'hazard' && r.id === h.id && !r.line && !r.edges)!;
  function draw(now: number) {
    const { sink, parts } = recorder(.01, now);
    const links: number[][] = [];
    const part: NonNullable<PictureSink['part']> = (key, px, py, w, height, rot, _tint, _alpha, ax, _ay, _add, l, top, right, bottom) => {
      if (key !== 'fx-flail/chain') return;
      const d = Math.hypot(px - x, py - y), extent = Math.hypot(right - l, bottom - top) / 2;
      expect(d - extent).toBeGreaterThan(rInner);
      expect(d + extent).toBeLessThan(rOuter);
      expect((right - l) / w).toBeCloseTo(14 / 91);
      expect((bottom - top) / height).toBeCloseTo(12 / 14);
      expect(ax).toBeCloseTo(7 / 91);
      links.push([px, py, rot]);
    };
    hazard(row, Object.assign(sink, { part }));
    return { links, tips: parts.filter(p => p.shape === 'disc' && p.colour === 0xfff2cb) };
  }
  const tick = h.liveAt + .5;
  const cold = draw(tick);
  expect(cold.links).toHaveLength(0);
  expect(cold.tips).toHaveLength(2);
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const iron = { ...pack, frames: { 'fx-flail/chain': pack.frames['fx-flail/chain']! } };
  hold(iron);
  try {
    const live = draw(tick);
    expect(live.tips).toEqual(cold.tips);
    expect(live.links).toHaveLength(16);
    expect(draw((h.liveAt + h.endAt) / 2).links).not.toEqual(live.links);
    expect(draw(h.endAt).links).toHaveLength(0);
  } finally { drop(iron); }
});
