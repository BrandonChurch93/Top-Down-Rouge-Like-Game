import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { solidCircle } from '../../../src/sim/contract/index';
import { lookFor } from '../../../src/world/index';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { StandRider } from '../../sim/integration/bed';

it('plants the regular Glacial Ram as soon as ice cuts the moving front', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA5.4', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel(), rider = new StandRider();
  const { x, y } = state.rider.pos;
  const ram = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la5_glacial_ram', form: 'regular',
    pos: { x: x - 3, y }, hpMult: 1, hp: 10000, slot: -1 });
  const step = () => scene.tick(state, sim.step(rider.inputs(state)).events);
  const packs: PackJson[] = ['common', 'la5'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')));
  packs.forEach(p => hold(p));
  try {
    const base = 'field-la5/' + ram.body;
    const paint = () => {
      const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === ram.id)!;
      const { sink, pictures } = recorder();
      lookFor(row.kind, row.look, row.form)!(row, { ...sink, now: state.clock.tick });
      return pictures.find(p => p.frame.startsWith(base))!;
    };
    for (let i = 0; i < 300 && ram.act?.state !== 'strike'; i++) step();
    const lane = state.hazards.find(h => h.ownerId === ram.id && h.attack === 'Ram')!;
    const stop = ram.pos.x + .83;
    ctx.modules.field.raise!(state, ctx, { what: 'cluster', owner: 'boss', until: state.clock.tick + 180,
      shape: solidCircle(stop + ram.radius + .25, ram.pos.y, .25) });
    while (ram.act?.state === 'strike' && state.clock.tick < lane.endAt) {
      expect(ram.contact).toBe(false);
      const front = lane.mark!.shape;
      if (front.kind !== 'box') throw Error('missing Ram front');
      // A short front stores its long axis across the horizontal lane.
      expect(front.x + (front.hy ? front.w : front.hx)).toBeCloseTo(ram.pos.x);
      expect(paint().frame).toBe(base + '_strike');
      step();
    }
    expect(ram.act?.state).toBe('recover');
    expect(state.clock.tick).toBeLessThan(lane.endAt);
    expect(ram.pos.x).toBeCloseTo(stop);
    expect(state.hazards.some(h => h.id === lane.id && h.phase === 'live')).toBe(false);
    expect(paint().frame).toBe(base);
    expect(paint().x).toBeCloseTo(stop);
  } finally { packs.forEach(p => drop(p)); }
});
