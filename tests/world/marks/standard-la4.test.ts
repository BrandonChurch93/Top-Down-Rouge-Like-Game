import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { warning } from '../../../src/world/marks/paint';
import { standardLA4 } from '../../../src/world/marks/standard-la4';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { tellOf } from '../../sim/enemies/elites/looks';
import { recorder } from './raster';

it('plants the Priestess’s own gold staff and flutters only blue cloth through strike and zone', () => {
  const { bed, marks, tellAt } = tellOf('Solar Standard, Sun-Priestess');
  const ring = marks.find(h => h.mark?.kind === 'aura.sun')!;
  const scene = new SceneModel();
  const spot = () => scene.list(bed.state, 0).find(row => row.kind === 'warning' && row.mark === 'aura.sun' && !row.line)!;
  const tell = { ...spot() };
  bed.step(ring.liveAt - tellAt + 1);
  const strike = { ...spot() };
  bed.step(ring.endAt - bed.state.clock.tick + 1);
  const zone = { ...spot() };
  expect(zone).toMatchObject({ form: 'live', mark: 'aura.sun', x: strike.x, y: strike.y });
  const key = 'field-la4/enemy_la4_sun_priestess';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  function paint(row: typeof zone, now: number) {
    const { sink, parts } = recorder(.01, now);
    const pieces: { x: number; y: number; rot: number; crop: number[] }[] = [];
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect([name, tint, alpha]).toEqual([key, 0xffffff, 1]);
      const crop = [frame.w*(ax!+(x0-x)/sx), frame.h*(ay!+(y0-y)/sy),
        frame.w*(ax!+(x1-x)/sx), frame.h*(ay!+(y1-y)/sy)].map(pixel => Math.round(pixel) + 0);
      pieces.push({ x, y, rot, crop });
    } };
    warning(row, draw);
    return { pieces, parts };
  }
  const tick = bed.state.clock.tick;
  expect(paint(zone, tick).parts.some(p => p.colour === 0x4578bb)).toBe(true);
  hold(cut);
  try {
    expect(paint(tell, tellAt).pieces).toHaveLength(0);
    expect(paint(strike, ring.liveAt + 1).pieces).toHaveLength(4);
    const frames = [0, 7, 14].map(dt => paint(zone, tick + dt).pieces);
    const first = frames[0]!;
    expect(first.map(p => p.crop)).toEqual([[109,190,116,224], [0,84,106,204], [0,204,68,263], [54,0,171,84]]);
    expect(first[0]).toMatchObject({ x: zone.x, y: zone.y, rot: 0 });
    expect(first[3]).toMatchObject({ x: zone.x, y: zone.y - .91, rot: 0 });
    for (const f of frames) {
      expect(f[0]).toEqual(first[0]);
      expect(f[3]).toEqual(first[3]);
      expect(f[1]!.rot).toBe(f[2]!.rot);
    }
    expect(new Set(frames.map(f => f[1]!.rot)).size).toBe(3);
    const still = { ...zone, flags: zone.flags | REDUCE_MOTION_BIT };
    expect(paint(still, tick).pieces).toEqual(paint(still, tick + 7).pieces);
    expect(paint(zone, zone.endAt!).pieces).toHaveLength(0);
    const wall = recorder(.01, tick);
    const draw: PictureSink = { ...wall.sink, part() { throw new Error('uncut staff at wall'); } };
    standardLA4(zone, cutSink(draw, lessOf([[1,0,zone.x]]), .001));
    expect(wall.parts.length).toBeGreaterThan(0);
    expect(wall.parts.every(p => p.x >= zone.x - 1e-7)).toBe(true);
  } finally { drop(cut); }
});
