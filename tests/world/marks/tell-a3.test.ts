import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { PictureSink } from '../../../src/scenes/level/table';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG } from '../../../src/world/sheets/words';
import { bellowsTell } from '../../../src/world/marks/tell-a3';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { at, enter, lordFixture, rideTo, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { outline, recorder } from './raster';

it('shows one then two inward stripes from lock without painting the Bellows Close escape belt', () => {
  const f = lordFixture({ land: 6 });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, 0, 3.3));
  toPhase(f, 2);
  untilStep(f, 'tell', 'A3');
  const model = new SceneModel();
  model.tick(f.state, []);
  const rings = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'A3' && !i.edges && !i.line);
  expect(rings).toHaveLength(2);
  const n = paintNumbers(true, 'blue_yellow');
  const w = widths(n, 3 / 96.4, true, 1 / 96.4);
  for (const ring of rings) {
    const card = cardOf(ring);
    if (card.kind !== 'round') throw new Error('expected the printed A3 annulus');
    const { x, y, hole, r } = card;
    function draw(t: number, flags = 0) {
      const { sink, parts } = recorder();
      expect(bellowsTell({ ...ring, t, flags }, card, sink, n, w)).toBe(true);
      const stripes = parts.filter(p => p.shape === 'sector' && p.colour === n.palette.bright);
      expect(new Set(stripes.map(p => p.sx)).size).toBe(r > 4 ? 1 : 2);
      const arrows = parts.filter(p => p.shape === 'tri');
      expect(arrows.length).toBeGreaterThan(0);
      for (const p of arrows) {
        expect((p.x - x) * Math.cos(p.rot) + (p.y - y) * Math.sin(p.rot)).toBeLessThan(0);
      }
      let min = Infinity, max = 0;
      for (const p of parts) {
        if (p.shape === 'box') {
          for (const q of outline(p, 16)) {
            const radius = Math.hypot(q.x - x, q.y - y);
            min = Math.min(min, radius);
            max = Math.max(max, radius);
          }
          continue;
        }
        const d = Math.hypot(p.x - x, p.y - y);
        const extent = p.shape === 'disc' ? p.sx : Math.hypot(p.sx, p.sy) / 2;
        min = Math.min(min, p.shape === 'sector' ? p.sx * p.p1 : d - extent);
        max = Math.max(max, p.shape === 'sector' ? p.sx : d + extent);
      }
      expect(min).toBeGreaterThanOrEqual(hole - 1e-6);
      expect(max).toBeLessThanOrEqual(r + 1e-6);
      return stripes[0]!.sx;
    }
    const start = draw(0), mid = draw(0.5), end = draw(1);
    expect(start).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(end);
    expect(draw(0, FLAG.reduceMotion)).toBe(draw(0.01, FLAG.reduceMotion));
    const pack: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json','utf8'));
    const key = 'fx-steel/spark-1';
    const fire = { ...pack, frames: { [key]: pack.frames[key]! } };
    function painted(t: number, flags = 0, cover = false) {
      const { sink, parts } = recorder();
      const fronts: number[] = [];
      const part: NonNullable<PictureSink['part']> = (name,cx,cy,_sx,_sy,_a,_tint,_alpha,_ax,_ay,_add,l,top,right,b) => {
        expect(name).toBe(key);
        expect(parts).toHaveLength(0);
        const d = Math.hypot(cx-x,cy-y), extent = Math.hypot(right-l,b-top)/2;
        expect(d-extent).toBeGreaterThan(hole);
        expect(d+extent).toBeLessThan(r);
        fronts.push(d);
      };
      const riderBox = () => cover ? { x0:x-r, y0:y-r, x1:x+r, y1:y+r } : null;
      bellowsTell({ ...ring,t,flags },card,Object.assign(sink,{ part,riderBox }),n,w);
      const leading = Math.min(...parts.filter(p => p.shape === 'sector' && p.colour === n.palette.bright).map(p => p.sx));
      for (const d of fronts) expect(d).toBeCloseTo(leading-w.pale/2);
      return fronts;
    }
    expect(painted(0)).toHaveLength(0);
    hold(fire);
    try {
      const first = painted(0);
      expect(first.length).toBeGreaterThan(0);
      expect(painted(1)[0]!).toBeLessThan(first[0]!);
      expect(painted(.01,FLAG.reduceMotion)).toEqual(first);
      expect(painted(.5,0,true)).toHaveLength(0);
    } finally { drop(fire); }
    const { sink, parts } = recorder();
    expect(bellowsTell({ ...ring, strikeBeat: undefined }, card, sink, n, w)).toBe(false);
    expect(bellowsTell({ ...ring, form: 'live' }, card, sink, n, w)).toBe(false);
    expect(parts).toHaveLength(0);
  }
});
