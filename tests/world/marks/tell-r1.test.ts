import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { holedSink } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { pointTell } from '../../../src/world/marks/tell-r1';
import { item, recorder, type Part } from './raster';

const n = paintNumbers();
const w = { dark: n.darkL, pale: n.darkL * n.paleShare, surround: n.surroundL, point: 1 / 96 };
const ux = -.8, uy = .6;
const lane = { kind: 'lane', square: true, r: .55, reach: .55,
  x: .55 * ux, y: .55 * uy, x2: 4.65 * ux, y2: 4.65 * uy } as const;
const along = (p: Part) => ux * p.x + uy * p.y;

function draw(t: number, flags = 0) {
  const { sink, parts } = recorder();
  const row = item('hazard', { card: 'R1', mark: 'boltLine', form: 'tell', t, flags });
  expect(pointTell(row, lane, sink, n, w)).toBe(true);
  return parts;
}

it('gathers three square-stepped points from the spear to the stop without crossing the rectangle', () => {
  const frames = [0, .5, 1].map(t => {
    const parts = draw(t);
    for (const p of parts) {
      expect(p.shape).toBe('box');
      expect(Math.cos(p.rot)).toBeCloseTo(ux);
      expect(Math.sin(p.rot)).toBeCloseTo(uy);
      expect(Math.abs(along(p) - 2.6) + p.sx / 2).toBeLessThan(2.6);
      expect(Math.abs(ux * p.y - uy * p.x) + p.sy / 2).toBeLessThan(.55);
    }
    const light = parts.filter(p => p.colour === n.palette.bright).sort((a, b) => along(a) - along(b));
    expect(light).toHaveLength(9);
    for (const i of [0, 3, 6]) {
      expect(light[i]!.sy).toBeGreaterThan(light[i + 1]!.sy);
      expect(light[i + 1]!.sy).toBeGreaterThan(light[i + 2]!.sy);
    }
    return light.map(along);
  });
  expect(frames[0]![0]).toBeLessThan(.3);
  expect(frames[2]![8]).toBeGreaterThan(4.9);
  for (const j of [1, 2]) {
    const prev = frames[j - 1]!, next = frames[j]!;
    expect(next.every((x, i) => x > prev[i]!)).toBe(true);
    expect(next[6]! - next[0]!).toBeLessThan(prev[6]! - prev[0]!);
  }
});

it('holds reduced-motion positions until the next step and arrives at release', () => {
  for (const [t, step] of [[.49, 0], [.89, .5], [.99, .9], [1, 1]] as const) {
    expect(draw(t, REDUCE_MOTION_BIT)).toEqual(draw(step));
  }
});

it('seats the packed spear in all three steps and drops only a covered point', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  function paint(t: number, flags = 0, block = '', form = 'tell') {
    const { sink, parts } = recorder();
    const { x, y } = draw(t,flags)[10]!; // middle head, pale central step
    const part = vi.fn();
    const out = { ...sink, part, riderBox: () => block === 'rider'
      ? { x0:x-.04, x1:x+.04, y0:y-.04, y1:y+.04 } : null };
    const target = block === 'wall' ? holedSink(out,{ x,y,ux,uy,half:.03,wide:.03 },.001) : out;
    pointTell(item('hazard',{ card:'R1', lordMark:true, form, t, flags }),lane,target,n,w);
    return { parts, cuts:part.mock.calls };
  }
  expect(paint(.5).cuts).toHaveLength(0);
  hold(pack);
  try {
    for (const t of [0,.5,1]) {
      const { parts,cuts } = paint(t);
      expect(parts).toEqual(draw(t));
      expect(cuts).toHaveLength(3);
      for (const [j,cut] of cuts.entries()) {
        const [key,x,y,sx,sy,rot,,,ax,ay,,left,top,right,bottom] = cut;
        const middle = parts[6*j+4]!, nose = parts[6*j+5]!;
        expect(key).toBe('field-la8/enemy_la8_the_dawn_archon_strike');
        expect([x,y,rot]).toEqual([middle.x,middle.y,middle.rot]);
        expect([ax*189,ay*320]).toEqual([167.5,180.5]);
        expect(sx/189).toBeCloseTo(sy/320,8);
        expect(bottom-top).toBeLessThan(nose.sy);
        expect(right-left).toBeLessThan(3*middle.sx);
        expect(along(middle)+(right-left)/2).toBeLessThan(5.2);
      }
    }
    expect(paint(.89,REDUCE_MOTION_BIT)).toEqual(paint(.5));
    const [first,,last] = paint(1).cuts;
    for (const block of ['wall','rider']) expect(paint(1,0,block).cuts).toEqual([first,last]);
    expect(paint(1,0,'','live').cuts).toHaveLength(0);
  } finally { drop(pack); }
});
