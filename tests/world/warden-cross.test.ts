import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { hold } from '../../src/world/sheets/pack';
import { lordRide } from '../sim/boss/lords/union-ride';
import { recorder } from './marks/raster';

it('walks both called wolves facing out to their W5 flanks while the rider clears the trail', () => {
  for (const pack of ['common', 'la2']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const ride = lordRide(2, 1);
  const { state } = ride;
  const scene = new SceneModel();
  const strides = new Set<number>();
  ride.strike(); // Gate into II; leave both W4 wolves alive through W2.
  ride.until(() => ride.own().card === 'W5' && ride.own().step === 'tell', 'the trail');
  for (let i = 0; i < ride.ctx.ticks(2) && ride.own().step !== 'recovery'; i++) {
    const start = ride.events.length;
    expect(ride.step({ x: 1.4, y: -1.3 })).toBe(ride.held());
    scene.tick(state, ride.events.slice(start));
    const now = state.clock.tick;
    const rows = scene.list(state, .25);
    for (const wolf of state.enemies) {
      if (wolf.gone || wolf.body !== 'enemy_la2_dire_wolf') continue;
      const dx = wolf.pos.x - wolf.prev.x;
      if (!dx) continue;
      const row = rows.find(q => q.kind === 'enemy' && q.id === wolf.id)!;
      expect(row.facing).toBe(Math.sign(dx));
      const { sink } = recorder(1 / 24, now + .25);
      layItem(row, { ...sink, picture(key) {
        if (key === 'field-la2/enemy_la2_dire_wolf_stride') strides.add(row.facing);
      } }, undefined, false, state);
    }
  }
  expect(strides).toEqual(new Set([-1, 1]));
  expect(state.boss?.open).toBe(true);
});
