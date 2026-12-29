import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { spill } from '../../../src/world/marks/spill';
import { item, outline, recorder } from './raster';

it.each(['M3', 'Acid Backwash'] as const)('settles the %s splash without hiding the striped rim', card => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames).filter(([k]) => k.startsWith('fx-rot/splash-'))) };
  const patch = { kind: 'round', x: 0, y: 0, r: 1, hole: 0 } as const;
  const attack = item('hazard', { form: 'live', card, spillLand: 'LA3', liveAt: 10, endAt: 110 });
  function paint(t: number, flags = 0, wall = false) {
    const { sink, parts } = recorder(.01, 10 + t * 100);
    const frames: string[] = [];
    sink.picture = (key, x, y, w, h, rot, tint, alpha, ax, ay) => {
      expect([ax, ay]).toEqual([.5, .5]);
      frames.push(key);
      sink.add('box', x, y, w, h, rot, tint, alpha);
    };
    spill({ ...attack, flags }, patch, wall ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink, t);
    return { frames, parts };
  }
  hold(cut);
  try {
    const start = paint(0), burst = paint(card === 'M3' ? .5 : .1), end = paint(.95);
    expect([...start.frames, ...burst.frames, ...end.frames]).toEqual([
      'fx-rot/splash-whole', 'fx-rot/splash-burst', 'fx-rot/splash-sink',
    ]);
    for (const p of [...start.parts, ...burst.parts, ...end.parts]) {
      for (const v of outline(p, 16)) expect(Math.hypot(v.x, v.y)).toBeLessThan(.65);
    }
    if (card === 'Acid Backwash') {
      expect(start.parts.some(p => p.colour === 0xff65af)).toBe(true);
      expect(end.parts[0]!.sx).toBeLessThan(burst.parts[0]!.sx);
    }
    expect(paint(0, REDUCE_MOTION_BIT)).toEqual(paint(.95, REDUCE_MOTION_BIT));
    expect(paint(1).parts).toHaveLength(0);
    const clipped = paint(.1, 0, true);
    expect(clipped.frames).toHaveLength(0);
    expect(clipped.parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
  const missing = paint(.1);
  expect(missing.frames).toHaveLength(0);
  expect(missing.parts.some(p => p.colour === 0xd0df22)).toBe(true);
});
