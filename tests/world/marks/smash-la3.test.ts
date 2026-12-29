import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { smashLA3 } from '../../../src/world/marks/smash-la3';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it('spreads painted Mire water around a fixed bell print and restores cuttable mud at a wall', () => {
  const wash = 'floor-la3/pool_3', press = 'floor-la3/pool_2';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [wash]: pack.frames[wash]!, [press]: pack.frames[press]! } };
  const { sink, parts } = recorder();
  const widths: number[] = [], dents: number[][] = [];
  sink.picture = (key, x, y, w, h, _rot, _tint, _alpha, ax, ay) => {
    expect([ax, ay]).toEqual([.5, .5]);
    expect(Math.hypot(x, y) + Math.hypot(w, h) / 2).toBeLessThan(1);
    if (key === wash) widths.push(w);
    else {
      expect(key).toBe(press);
      dents.push([x, y, w, h]);
    }
  };
  smashLA3(sink, 0, 0, 1, .5);
  expect(parts.some(p => p.colour === 0x252924)).toBe(true);
  const clapperAndSplash = parts.slice(3);
  hold(cut);
  try {
    for (const t of [0, .5, .99]) {
      parts.length = 0;
      smashLA3(sink, 0, 0, 1, t);
      if (t === .5) expect(parts.slice(2)).toEqual(clapperAndSplash);
    }
    expect(widths).toHaveLength(3);
    expect(widths[2]).toBeGreaterThan(widths[0]!);
    expect(dents).toEqual([dents[0], dents[0], dents[0]]);
    parts.length = 0;
    smashLA3(cutSink(sink, lessOf([[1, 0, -.4]]), .001), 0, 0, 1, .5);
    expect(parts.some(p => p.colour === 0x252924)).toBe(true);
    parts.length = 0;
    smashLA3(sink, 0, 0, 1, 1);
    expect(parts).toHaveLength(0);
    expect(widths.length + dents.length).toBe(6);
  } finally { drop(cut); }
});
