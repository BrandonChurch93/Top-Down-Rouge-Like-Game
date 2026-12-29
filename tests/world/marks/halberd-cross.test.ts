import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { eliteContact } from '../../../src/world/marks/elite';
import { holedSink } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { inPart, item, recorder } from './raster';

it('keeps the Judicator’s bronze and marble in their live ink without painting over the fault or wall', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const hit = item('hazard', { card: 'Judgement Halberd-Cross, Judicator of the Gate',
    liveAt: 10, endAt: 18, form: 'live', mark: 'fissure' });
  const way = -2.37, c = Math.cos(way), s = Math.sin(way);
  const draw = (now: number, span = 1.2, flags = 0, cut?: { x: number; y: number }) => {
    const { sink, parts } = recorder(.01, now);
    const faces: Parameters<WorldSink['picture']>[] = [];
    sink.picture = (...args) => { faces.push(args); };
    const target = cut ? holedSink(sink, { x: cut.x, y: cut.y, ux: 1, uy: 0, half: .01, wide: .01 }, .001) : sink;
    eliteContact({ ...hit, flags }, { kind: 'lane', x: -span*c, y: -span*s, x2: span*c, y2: span*s,
      square: true, r: .35, way, reach: span ? .35 : .09 }, target);
    return { parts, faces };
  };
  const bare = draw(14);
  expect(bare.faces).toHaveLength(0);
  expect(bare.parts.filter(p => p.shape === 'tri')).toHaveLength(8);
  hold(pack);
  try {
    const mid = draw(14);
    expect(mid.parts).toEqual(bare.parts.filter(p => p.shape === 'box' || p.colour === 0));
    const blade = 'field-la8/enemy_la8_judicator_of_the_gate_strike';
    for (const span of [0, 1.2]) for (const now of [10, 14, 17]) {
      const { parts, faces } = draw(now, span);
      const ink = parts.filter(p => p.shape === 'tri');
      expect(faces.map(f => f[0])).toEqual([blade, blade, blade, 'props-la8/small']);
      for (const [i, face] of faces.entries()) {
        const [,x,y,w,h,a] = face;
        expect(face[7]).toBe(now === 17 ? .5 : 1);
        for (const { u,v,du,dv } of face[12]!.pins!.points) {
          const dx = (u+du-.5)*w, dy = (v+dv-.5)*h;
          const px = x + dx*Math.cos(a) - dy*Math.sin(a), py = y + dx*Math.sin(a) + dy*Math.cos(a);
          expect(inPart(ink[i]!, px, py)).toBe(true);
          expect(Math.abs(px*c+py*s)).toBeLessThan(span + (span ? .35 : .09));
          expect(Math.abs(py*c-px*s)).toBeLessThan(.35);
        }
      }
    }
    expect(draw(10, 1.2, REDUCE_MOTION_BIT)).toEqual(mid);
    expect(draw(10).faces[3]).not.toEqual(mid.faces[3]);
    const cut = draw(14, 1.2, 0, mid.parts.at(-1)!);
    expect(cut.faces.map(f => f[0])).toEqual([blade, blade, blade]);
    expect(cut.parts.some(p => p.colour === 0xc8c2b8)).toBe(true);
    for (const now of [9, 18]) expect(draw(now).faces).toHaveLength(0);
  } finally { drop(pack); }
});
