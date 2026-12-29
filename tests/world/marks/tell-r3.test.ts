import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { holedSink } from '../../../src/world/marks/hole';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import type { Card } from '../../../src/world/marks/shapes';
import { processionTell } from '../../../src/world/marks/tell-r3';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = { dark: n.darkL, pale: n.darkL * n.paleShare, surround: n.surroundL, point: 1 / 96 };
const half = Math.sqrt(8 ** 2 - 2 ** 2);
const r = 1.25 / 2;

// archon.ts lays the positive offset with the axis, the other against it.
function chord(axis: number, side: number): Card {
  const ux = Math.cos(axis), uy = Math.sin(axis);
  const x = -2 * uy * side, y = 2 * ux * side;
  const d = (half - r) * side;
  return { kind: 'lane', x: x - ux*d, y: y - uy*d, x2: x + ux*d, y2: y + uy*d,
    square: true, way: side > 0 ? axis : axis + Math.PI, reach: r, r };
}

function draw(card: Card, t: number, fields: Partial<WorldItem> = {}) {
  const { sink, parts } = recorder();
  const mark = item('hazard', { form: 'tell', mark: 'stampede', t, ...fields });
  const replaced = processionTell(mark, card, sink, n, w);
  return { replaced, parts };
}

describe('R3 Procession of Blades', () => {
  it('points the packed blade tips down opposite chords inside the original tails', () => {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
    const axis = Math.PI / 4, u = Math.cos(axis), v = Math.sin(axis);
    function paint(side: number, t: number, flags = 0, block = '', form = 'tell') {
      const { sink, parts } = recorder();
      const part = vi.fn();
      const out = { ...sink, part, riderBox: () => block === 'rider' ? { x0:-9, y0:-9, x1:9, y1:9 } : null };
      const target = block === 'cut' ? holedSink(out, { x:0, y:0, ux:1, uy:0, half:9, wide:9 }, .001) : out;
      processionTell(item('hazard', { card:'R3', lordMark:true, form, t, flags }), chord(axis,side), target, n, w);
      return { parts, tips:part.mock.calls };
    }
    const bare = paint(1,.5);
    expect(bare.tips).toHaveLength(0);
    hold(pack);
    try {
      expect(paint(1,.5).parts).toEqual(bare.parts);
      for (const side of [-1,1]) {
        const { parts,tips } = paint(side,1);
        expect(tips).toHaveLength(12);
        for (const [i,cut] of tips.entries()) {
          const [key,x,y,sx,sy,rot,,,ax,ay,,l,top,right,bottom] = cut;
          expect(key).toBe('field-la8/enemy_la8_the_dawn_archon');
          expect([ax*189,ay*320]).toEqual([176,22]);
          expect(sx/189).toBeCloseTo(sy/320,8);
          expect(Math.sin(rot-axis)).toBeCloseTo(side);
          const tail = parts[Math.floor(i/3)]!;
          expect(tail.colour).toBe(n.palette.core);
          expect((x-tail.x)*u+(y-tail.y)*v).toBeCloseTo(0);
          expect(bottom-top).toBeCloseTo(tail.sx);
          expect(Math.abs(u*y-v*x-2*side)+(right-l)/2).toBeLessThan(tail.sy/2);
        }
      }
      expect(paint(-1,.89,REDUCE_MOTION_BIT)).toEqual(paint(-1,.5));
      expect(paint(1,.5,0,'rider')).toEqual(bare);
      expect(paint(1,.5,0,'cut').tips).toHaveLength(0);
      expect(paint(1,1,0,'','live').tips).toHaveLength(0);
    } finally { drop(pack); }
  });

  it.each([0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4])('travels both ways on axis %f without entering the aisle', axis => {
    const ux = Math.cos(axis), uy = Math.sin(axis);
    for (const side of [1, -1]) {
      let previous = -Infinity;
      for (const t of [0, .3, .7, 1]) {
        const { replaced, parts: all } = draw(chord(axis, side), t);
        expect(replaced).toBe(true);
        // The transverse stripes span the strip. The shorter FX6 arms
        // stay at the entry, never following them to the wrong end.
        const parts = all.filter(p => p.shape === 'box' && p.sy > r);
        const entry = all.filter(p => !parts.includes(p));
        if (t === 0) expect(entry).toHaveLength(0);
        if (t === 1) expect(entry.some(p => p.colour === n.palette.bright)).toBe(true);
        for (const p of entry) {
          expect(side * (ux*p.x + uy*p.y)).toBeLessThan(-half / 2);
          expect(Math.abs(ux*p.y - uy*p.x - 2*side)).toBeLessThan(r);
        }
        const bright = parts.filter(p => p.colour === n.palette.bright);
        const ink = parts.filter(p => p.colour === n.edge);
        const core = parts.filter(p => p.colour === n.palette.core);
        expect(bright.length).toBeGreaterThan(1);
        expect(ink).toHaveLength(bright.length);
        expect(core).toHaveLength(bright.length);
        for (const p of parts) {
          expect(p.shape).toBe('box');
          expect(Math.cos(p.rot - axis)).toBeCloseTo(side);
          expect(Math.abs(ux*p.x + uy*p.y) + p.sx/2).toBeLessThan(half);
          expect(Math.abs(ux*p.y - uy*p.x - 2*side) + p.sy/2).toBeLessThan(r);
        }
        for (const [j, p] of bright.entries()) {
          expect(ink[j]!.sx - p.sx).toBeCloseTo(2 * w.surround);
          expect(ink[j]!.sy - p.sy).toBeCloseTo(2 * w.surround);
          expect(side * ((p.x-core[j]!.x)*ux + (p.y-core[j]!.y)*uy)).toBeGreaterThan(0);
        }
        const first = bright[0]!;
        const along = side * (first.x * ux + first.y * uy);
        expect(along).toBeGreaterThan(previous);
        previous = along;
      }
    }
  });

  it('holds the reduced-motion steps and reaches the same end at release', () => {
    const lane = chord(Math.PI / 4, -1);
    for (const [t, step] of [[.49, 0], [.5, .5], [.89, .5], [.90, .90], [.99, .90], [1, 1]] as const) {
      expect(draw(lane, t, { flags: REDUCE_MOTION_BIT })).toEqual(draw(lane, step));
    }
  });

  it('does not replace spent, live, non-lane or cramped marks', () => {
    const blank = { replaced: false, parts: [] };
    expect(draw(chord(0, 1), .2, { seen: 'spent' })).toEqual(blank);
    expect(draw(chord(0, 1), 1, { form: 'live' })).toEqual(blank);
    expect(draw({ kind: 'round', x: 0, y: 0, r, hole: 0 }, .5)).toEqual(blank);
    expect(draw({ kind: 'lane', x: 0, y: 0, x2: .1, y2: 0, r }, .5)).toEqual(blank);
  });
});
