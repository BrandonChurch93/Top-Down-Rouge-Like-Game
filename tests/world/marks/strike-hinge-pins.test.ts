import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { hingeFront, hingeStrike } from '../../../src/world/marks/strike-hinge';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { at, enter, hazards, lordFixture, rideTo, tick, toPhase, untilStep, view } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

it('keeps the two painted gate joints inside the Archon’s moving R7 lips and clear of the rider', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  const ring = f.state.boss!.ring!, axis = view(f).gate;
  rideTo(f, at(ring, axis, 5));
  toPhase(f, 3);
  untilStep(f, 'tell', 'R8');
  rideTo(f, at(ring, axis + Math.PI/2, 5));
  untilStep(f, 'tell', 'R7');
  const h = hazards(f).find(o => o.card === 'R7')!;
  const model = new SceneModel();
  model.setScreen(390, 844, undefined, 3);
  const key = 'walls-la8/gate';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const loaded = { ...pack, frames: { [key]: frame } };
  untilStep(f, 'strike', 'R7');
  let checkedRider = false;
  const gaps: number[] = [];
  while (f.state.clock.tick < h.endAt) {
    model.tick(f.state, []);
    const row = model.list(f.state, .5).find(i => i.kind === 'hazard' && i.id === h.id && !i.line && !i.edges)!;
    const box = row.liveBox!, card = hingeFront(box), now = f.state.clock.tick + .5;
    const n = paintNumbers(true), w = widths(n, .01);
    const bare = recorder(.01, now);
    hingeStrike(row, card, bare.sink, n, w);
    const borders = bare.parts.filter(p => p.colour === 0x17151a);
    expect(borders).toHaveLength(2);
    const [first, second] = borders;
    gaps.push(Math.hypot(first!.x-second!.x, first!.y-second!.y) - first!.sy);
    const { sink, parts } = recorder(.01, now);
    const pins: number[] = [];
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect([x0,x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([94,138]);
      expect([y0,y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy))).sort()).toEqual([105,118]);
      const lip = borders.find(p => p.x === x && p.y === y)!;
      expect(rot).toBe(lip.rot);
      expect(x1-x0).toBeLessThan(lip.sx);
      expect(y1-y0).toBeLessThan(lip.sy);
      pins.push(Math.sign(sy));
    } };
    hold(loaded);
    try {
      hingeStrike(row, card, draw, n, w);
      if (pins.length) {
        expect(pins).toEqual([1,-1]);
        expect(parts).toEqual(bare.parts.filter(p => p.colour === 0x17151a || p.colour === 0xfff4bb));
        if (!checkedRider) {
          const { x, y } = first!;
          pins.length = 0;
          hingeStrike(row, card, { ...draw, riderBox: () => ({ x0: x, x1: x, y0: y, y1: y }) }, n, w);
          expect(pins).toEqual([-1]);
          pins.length = 0;
          hingeStrike(row, card, { ...draw, now: h.endAt }, n, w);
          expect(pins).toHaveLength(0);
          checkedRider = true;
        }
      } else expect(parts).toEqual(bare.parts);
    } finally { drop(loaded); }
    tick(f);
  }
  expect(checkedRider).toBe(true);
  expect(Math.min(...gaps)).toBeGreaterThan(0);
  expect(Math.max(...gaps)).toBeGreaterThan(Math.max(gaps[0]!, gaps[gaps.length-1]!));
});
