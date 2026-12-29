import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, hazards, lordFixture, own, tick, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from '../marks/raster';

it('levels the standing Furnace Lance before the resumed charge and drops it at the rear sparks', () => {
  const f = lordFixture({ land: 6, rider: false }), body = enter(f);
  untilStep(f, 'tell', 'A1');
  tick(f);
  f.modules.boss.resumed!(f.state, f.ctx);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const base = 'field-la6/' + body.body;
  const primary = { ...pack, frames: { [base]: pack.frames[base]! } };
  hold(primary);
  onTestFinished(() => drop(primary));
  const model = new SceneModel();
  untilStep(f, 'tell', 'A1');
  const read = () => {
    model.tick(f.state, []);
    const actor = model.list(f.state, 1).find(it => it.kind === 'enemy' && it.id === body.id)!;
    const { sink } = recorder(0, f.state.clock.tick);
    let slope = NaN;
    sink.picture = (key, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _cut, bend) => {
      if (key !== base || !alpha) return;
      const point = (x: number, y: number) => recoilBounds(recoilChart(
        bend ?? { dx: 0, dy: 0, from: 0, to: 0 }, w, h, rot, ax!, ay!,
        (x-1)/508, (y-1)/264, (x+1)/508, (y+1)/264));
      const fist = point(202,123), tip = point(501,73);
      expect((tip.x0-fist.x0)*actor.facing).toBeGreaterThan(0);
      slope = (tip.y0-fist.y0)/Math.abs(tip.x0-fist.x0);
    };
    layItem(actor, sink);
    return slope;
  };
  expect(read()).toBeLessThan(-.1);
  while (f.state.clock.tick < own(f).until-1) tick(f);
  expect(Math.abs(read())).toBeLessThan(.035);
  tick(f);
  expect(own(f).step).toBe('strike');
  expect(Math.abs(read())).toBeLessThan(.035);
  while (f.state.clock.tick < own(f).until-1) tick(f);
  expect(hazards(f).some(h => h.phase === 'live' && h.own['part'] === 'sparks')).toBe(true);
  expect(read()).toBeGreaterThan(.035);
});
