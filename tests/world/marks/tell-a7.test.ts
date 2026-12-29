import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { draughtTell } from '../../../src/world/marks/tell-a7';
import { item, recorder } from './raster';

const funnel = {
  kind: 'wedge', x: -1.1, y: 2, r: 8.32, hole: 3.12, dir: 2.9, half: Math.atan2(.75, 5.2),
} as const;
const n = paintNumbers(true);
const w = widths(n, .025, true, .0125);

function draw(t: number, strikeBeat: number, half: number = funnel.half, flags = 0) {
  const { sink, parts } = recorder();
  const row = item('hazard', { card: 'A7', form: 'tell', t, strikeBeat, flags });
  const painted = draughtTell(row, { ...funnel, half }, sink, n, w);
  return { painted, parts };
}

describe('Last Draught', () => {
  it.each([1,2])('keeps %i painted gate notches pinned beneath the count and off the rider', beat => {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
    const key = 'field-la6/enemy_la6_the_ashen_monarch_phase3_strike';
    const art = { ...pack, frames: { [key]: pack.frames[key]! } };
    function gates(t: number, flags = 0, block = '') {
      const { sink, parts } = recorder();
      const centres: number[][] = [];
      const part: NonNullable<PictureSink['part']> = (name,x,y,_sx,_sy,a,_tint,_alpha,_ax,_ay,_add,l,top,r,b) => {
        expect(name).toBe(key);
        expect(parts).toHaveLength(1);
        for (const u of [l-x,r-x]) for (const v of [top-y,b-y]) {
          const dx = x-funnel.x + u*Math.cos(a)-v*Math.sin(a);
          const dy = y-funnel.y + u*Math.sin(a)+v*Math.cos(a);
          expect(Math.hypot(dx,dy)).toBeLessThan(funnel.r);
          expect(Math.hypot(dx,dy)).toBeGreaterThan(funnel.hole);
          expect(Math.abs(Math.atan2(dy,dx)-funnel.dir)).toBeLessThan(funnel.half);
        }
        centres.push([x,y]);
      };
      const riderBox = () => block === 'rider' ? { x0:-11, y0:2, x1:-8, y1:6 } : null;
      const out = Object.assign(sink, { part, riderBox });
      const mark = item('hazard', { card:'A7', form:'tell', t, strikeBeat:beat, flags });
      draughtTell(mark,funnel,block === 'wall' ? cutSink(out,lessOf([[1,0,0]]),.001) : out,n,w);
      if (!block) expect(parts).toEqual(draw(t,beat,funnel.half,flags).parts);
      return centres;
    }
    expect(gates(0)).toHaveLength(0);
    hold(art);
    try {
      const lock = gates(0);
      expect(lock).toHaveLength(beat);
      expect(gates(1)).toEqual(lock);
      expect(gates(.7, REDUCE_MOTION_BIT)).toEqual(lock);
      expect(gates(.5,0,'rider')).toHaveLength(0);
      expect(gates(.5,0,'wall')).toHaveLength(0);
    } finally { drop(art); }
  });

  it.each([1, 2])('keeps beat %i at the mouth while the tapered fill advances into the throat', beat => {
    const frames = [0, .5, 1].map(t => draw(t, beat));
    const fronts: number[] = [];
    for (const { painted, parts } of frames) {
      expect(painted).toBe(true);
      const core = parts.find(p => p.colour === n.palette.core)!;
      expect(core.alpha).toBe(n.coreStrength);
      expect(core.sx).toBe(frames[0]!.parts[0]!.sx);
      fronts.push(core.sx * core.p1);
      const pale = parts.filter(p => p.colour === n.palette.bright);
      expect(pale).toHaveLength(beat + 1);
      expect(pale.slice(1)).toEqual(frames[0]!.parts.filter(p => p.colour === n.palette.bright).slice(1));
      if (beat === 2) expect(pale[1]!.rot + pale[1]!.p0).toBeLessThan(pale[2]!.rot - pale[2]!.p0);
    }
    expect(fronts[0]! - fronts[1]!).toBeGreaterThan(2);
    expect(fronts[1]! - fronts[2]!).toBeGreaterThan(2);
    expect(fronts[2]!).toBeCloseTo(funnel.hole + w.pale / 2 + w.surround + Math.max(0, w.dark + w.pale - n.outsetL));
  });

  it('fits both notches and surrounds inside a narrow rotated sector without wetting the hub', () => {
    const half = .046;
    for (const t of [0, .3, .95, 1]) {
      const { painted, parts } = draw(t, 2, half);
      expect(painted).toBe(true);
      for (const p of parts) {
        expect([p.shape, p.x, p.y]).toEqual(['sector', funnel.x, funnel.y]);
        expect(p.sx * p.p1).toBeGreaterThanOrEqual(funnel.hole - 1e-10);
        expect(p.sx).toBeLessThanOrEqual(funnel.r);
        expect(p.p0).toBeGreaterThan(0);
        expect(Math.abs(p.rot - funnel.dir) + p.p0).toBeLessThanOrEqual(half + 1e-10);
      }
    }
    expect(draw(.5, 2, .001)).toEqual({ painted: false, parts: [] });
  });

  it('uses the lock frame for an invalid clock and never guesses a beat', () => {
    expect(draw(NaN, 1)).toEqual(draw(0, 1));
    expect(draw(.4, 0)).toEqual({ painted: false, parts: [] });
  });

  it('steps motion but still reaches the same release and holds both order marks', () => {
    const reduced = (t: number) => draw(t, 2, funnel.half, REDUCE_MOTION_BIT);
    expect(reduced(.2)).toEqual(draw(0, 2));
    expect(reduced(.8)).toEqual(draw(.5, 2));
    expect(reduced(.99)).toEqual(draw(.9, 2));
    expect(reduced(1)).toEqual(draw(1, 2));
  });
});
