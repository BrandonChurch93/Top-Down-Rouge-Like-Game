import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { flatRoots } from '../../../src/world/marks/flat-roots';
import { enter, hazards, lordFixture, rideRound, tick, toGate, untilStep } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from './raster';

it.each([false, true])('W3 leaves harmless roots at the lock only after contact (gate: %s)', gate => {
  const f = lordFixture({ land: 2 });
  enter(f);
  toTell(f, 'W3', () => rideRound(f, 4, 0));
  const model = new SceneModel();
  const read = () => {
    model.tick(f.state, []);
    return model.list(f.state, 0).find(i => i.look === 'warden.flatRoots');
  };
  const lock = hazards(f)[0]!;
  if (lock.shape.kind !== 'circle') throw new Error('expected W3 circle');
  const { x, y, r } = lock.shape;
  expect(read()).toBeUndefined();
  rideRound(f, 4, Math.PI);
  untilStep(f, 'strike', 'W3');
  while (f.state.clock.tick < lock.endAt && hazards(f).length) {
    expect(read()).toBeUndefined();
    tick(f);
  }
  const flat = read()!;
  expect(flat).toMatchObject({ kind: 'burst', x, y, size: r, stateSince: f.state.clock.tick, until: lock.endAt });
  const { sink, parts } = recorder(.015, f.state.clock.tick);
  flatRoots(flat, sink);
  expect(parts.length).toBeGreaterThan(0);
  for (const p of parts) {
    expect(p.shape).toBe('diamond');
    expect(Math.hypot(p.x-x, p.y-y)+Math.max(p.sx,p.sy)/2).toBeLessThan(r);
  }
  if (!gate) {
    const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
    hold(pack);
    try {
      const pictures: string[] = [];
      flatRoots(flat, { ...sink, add() { throw Error('Expected painted roots'); },
        picture(frame, px, py, w, h) {
          pictures.push(frame);
          expect(Math.hypot(px-x, py-y) + Math.hypot(w,h)/2).toBeLessThan(r);
        },
      });
      expect(pictures.filter(k => k === 'props-la2/long')).toHaveLength(9);
      expect(pictures.filter(k => k.startsWith('floor-la2/leaf_'))).toHaveLength(3);
    } finally { drop(pack); }
  }
  if (gate) toGate(f);
  else untilStep(f, 'recovery', 'W3');
  expect(read()).toBeUndefined();
});
