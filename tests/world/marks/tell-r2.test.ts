import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { holedSink } from '../../../src/world/marks/hole';
import { laneOf } from '../../../src/scenes/level/footprint';
import { laneBox } from '../../../src/sim/boss/lords/geometry';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { divideTell } from '../../../src/world/marks/tell-r2';
import { inPart, item, recorder } from './raster';

const centre = { x: -3, y: 2 };
const radius = 10;
const n = paintNumbers();

function ray(turn: number, t: number, square = false, flags = 0, form = 'tell',
  wrap?: (sink: PictureSink) => PictureSink) {
  const lane = laneOf(laneBox(centre, turn, radius, 0.85))!;
  const { sink, parts } = recorder();
  const card = { kind: 'lane', x: lane.x0, y: lane.y0, x2: lane.x1, y2: lane.y1,
    r: lane.r, square, way: lane.way, reach: lane.r } as const;
  const mark = item('hazard', { card: 'R2', mark: 'boltLine', form, t, flags });
  const used = divideTell(mark, card, wrap ? wrap(sink) : sink, n, widths(n, 0.025));
  const c = Math.cos(turn), s = Math.sin(turn);
  const tips = parts.filter(p => p.colour === n.palette.bright)
    .map(p => (p.x - centre.x) * c + (p.y - centre.y) * s);
  return { used, parts, tips };
}

it('carries one halo stone behind the diagonal lead without obscuring the warning or rider', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const turn = Math.PI/4;
  const draw = (t: number, flags = 0, form = 'tell', block?: (s: PictureSink) => PictureSink) => {
    const part = vi.fn();
    const result = ray(turn, t, true, flags, form, s => block ? block({ ...s, part }) : { ...s, part });
    return { ...result, cuts: part.mock.calls };
  };
  const flat = draw(.68);
  expect(flat.cuts).toHaveLength(0);
  hold(pack);
  try {
    const front = draw(.68);
    expect(front.parts).toEqual(flat.parts);
    expect(front.cuts).toHaveLength(1);
    const [key,x,y,w,h,rot,,,ax,ay,,l,top,r,b] = front.cuts[0]!;
    expect(key).toBe('field-la8/enemy_la8_the_dawn_archon_strike');
    expect([ax*189,ay*320]).toEqual([103,43.5]);
    expect(rot).toBeCloseTo(turn-Math.PI/2);
    expect(w/189).toBeCloseTo(h/320,8);
    const bed = front.parts.find(p => p.colour === n.palette.core && p.alpha === 1 && inPart(p,x,y))!;
    for (const u of [l-x,r-x]) for (const v of [top-y,b-y]) {
      const a = x+u*Math.cos(rot)-v*Math.sin(rot), d = y+u*Math.sin(rot)+v*Math.cos(rot);
      expect(inPart(bed,a,d)).toBe(true);
      expect(front.parts.some(p => p.colour === n.palette.bright && inPart(p,a,d))).toBe(false);
    }
    expect(draw(1).cuts[0]![1]).toBeGreaterThan(x);
    expect(draw(.52,REDUCE_MOTION_BIT).cuts).toEqual(draw(.86,REDUCE_MOTION_BIT).cuts);
    expect(draw(.68,0,'tell',s => ({ ...s, riderBox: () => ({ x0:x-.1,x1:x+.1,y0:y-.1,y1:y+.1 }) }))).toEqual(flat);
    expect(draw(.68,0,'tell',s => holedSink(s,{ x,y,ux:1,uy:0,half:.02,wide:.02 },.001)).cuts).toHaveLength(0);
    expect(draw(0).cuts).toHaveLength(0);
    expect(draw(1,0,'live').cuts).toHaveLength(0);
  } finally { drop(pack); }
});

it('fills each cardinal and diagonal ray outwards without erasing earlier tiles or showing a safe gap', () => {
  for (let i = 0; i < 8; i++) {
    const turn = i * Math.PI / 4;
    const lock = ray(turn, 0);
    const half = ray(turn, 0.5);
    const full = ray(turn, 1);
    expect(lock.used).toBe(true);
    expect(lock.tips).toHaveLength(0);
    expect(half.tips.length).toBeGreaterThan(1);
    expect(half.tips[0]).toBeLessThan(1);
    expect(half.tips.at(-1)).toBeLessThanOrEqual(radius / 2);
    expect(full.tips.slice(0, half.tips.length - 1)).toEqual(half.tips.slice(0, -1));
    expect(full.tips.at(-1)).toBeGreaterThan(radius - 1);
    for (const { parts } of [lock, half, full]) {
      for (let d = 0.2; d < radius - 0.1; d += 0.1) {
        expect(parts.some(p => inPart(p, centre.x + Math.cos(turn) * d, centre.y + Math.sin(turn) * d))).toBe(true);
      }
    }
  }
});

it('keeps tile corners inside both the box and the painted Bolt caps', () => {
  for (const square of [false, true]) {
    const { parts, tips } = ray(0, 1, square);
    expect(tips.length).toBeGreaterThan(1);
    for (const p of parts.filter(p => p.shape === 'box')) {
      for (const x of [p.x - centre.x - p.sx / 2, p.x - centre.x + p.sx / 2]) {
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(radius);
        const over = square ? 0 : Math.max(0, 0.425 - x, x - radius + 0.425);
        expect(Math.hypot(over, p.sy / 2)).toBeLessThan(0.425);
      }
    }
  }
});

it('steps the fill under reduced motion and leaves the live ray to the standard painter', () => {
  const stepped = (t: number) => ray(0, t, false, REDUCE_MOTION_BIT).tips;
  expect(stepped(0.52)).toEqual(stepped(0.86));
  expect(stepped(0.95).length).toBeGreaterThan(stepped(0.86).length);
  expect(stepped(1)).toEqual(ray(0, 1).tips);
  expect(ray(0, 1, false, 0, 'live')).toEqual({ used: false, parts: [], tips: [] });
});
