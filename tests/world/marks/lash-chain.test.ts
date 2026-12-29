import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { holedSink } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { tellOf } from '../../sim/enemies/elites/looks';
import { recorder } from './raster';

it('alternates painted eyes on the taut Houndmaster lash and skips cut links', () => {
  const { bed, marks, tellAt } = tellOf('Chain-Collar Lash, Houndmaster');
  const h = marks.find(m => m.mark?.kind === 'chevrons')!;
  const tick = h.endAt - 2;
  bed.step(tick - tellAt);
  const row = new SceneModel().list(bed.state, .5).find(r => r.kind === 'hazard' && r.id === h.id && !r.line && !r.edges)!;
  function draw(hole?: {x: number; y: number}) {
    const { sink, parts } = recorder(.01, tick + .5);
    const out = Object.assign(sink, { part: vi.fn() });
    hazard(row, hole ? holedSink(out, { ...hole, ux: 1, uy: 0, half: .04, wide: .04 }, .001) : out);
    return { links: out.part.mock.calls.filter(([k]) => k === 'fx-flail/chain'),
      cores: parts.filter(p => p.colour === 0x817369) };
  }
  const cold = draw();
  expect(cold.cores.length).toBeGreaterThan(2);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const iron = { ...pack, frames: { 'fx-flail/chain': pack.frames['fx-flail/chain']! } };
  hold(iron);
  try {
    const live = draw();
    expect(live.cores).toHaveLength(0);
    expect(live.links).toHaveLength(cold.cores.length);
    live.links.forEach(([, x, y, , , angle, , , ax, , , l, top, r, bottom], i) => {
      const p = cold.cores[i]!;
      expect([x,y]).toEqual([p.x,p.y]);
      expect(ax*91).toBeCloseTo(i%2 ? 19.5 : 7);
      expect(angle).toBeCloseTo(p.rot - (i%2 ? Math.PI/2 : 0));
      expect(i%2 ? bottom-top : r-l).toBeCloseTo(i%2 ? p.sx : 2*p.sx);
    });
    const middle = cold.cores[1]!;
    expect(draw({ x: middle.x, y: middle.y }).links.some(([,x,y]) => x === middle.x && y === middle.y)).toBe(false);
  } finally { drop(iron); }
});
