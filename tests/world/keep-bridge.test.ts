import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, createSim } from '../../src/sim/index';
import { firstRideStart, STEER_GRID } from '../../src/sim/contract/index';
import { registerSolids, STONE_FOOT, unregisterSolids } from '../../src/world/floors/solids';
import { lookFor } from '../../src/world/index';
import { drop, hold } from '../../src/world/sheets/pack';
import { recorder } from './marks/raster';

it('shows the blocked toe of the first Keep bridge ruin and lets the horse ride its rail side', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  hold(pack);
  registerSolids();
  try {
    const sim = createSim({ ...firstRideStart(), level: 'LA1.5', firstRun: false }, 27, 'computer', buildModules());
    const { state, data } = sim;
    const scene = new SceneModel();
    const ride = (x: number, y: number) =>
      scene.tick(state, sim.step([{ type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID }]).events);
    ride(0, 0);
    const ruin = state.field.solids!.find(s => s.id === 0 && s.class === 'medium')!.shape;
    const pos = state.rider.pos;
    const edge = ruin.y + ruin.r;
    const radius = data.number('rider_body_radius_L');
    pos.x = ruin.x;
    pos.y = edge + radius + .3;
    for (let i = 0; i < 15; i++) ride(0, -1);
    expect(pos.y - radius).toBeCloseTo(edge);
    const ruinItems = scene.list(state, 1).filter(i => i.kind === 'solid' && i.id === 0 && i.look === 'medium');
    let toe = -Infinity;
    for (const item of ruinItems) lookFor('solid', 'medium', item.form === STONE_FOOT ? STONE_FOOT : '')!(item, {
      ...recorder().sink,
      picture(frame, _x, y, _w, h, _rot, _rgb, _alpha, _ax, ay = .5) {
        if (frame.startsWith('floor-la1/solid_')) toe = Math.max(toe, y + h * (1 - ay));
      },
    });
    expect(toe).toBeCloseTo(edge, 1);
    const rail = data.number('bridge_width_L') / 2;
    expect(rail - toe).toBeCloseTo(data.number('prop_min_gap_L'), 1);
    while (pos.y < (edge + rail) / 2 && state.clock.tick < 100) ride(0, 1);
    const lane = pos.y;
    expect(lane).toBeGreaterThanOrEqual((edge + rail) / 2);
    for (let i = 0; i < 45; i++) ride(1, 0);
    expect(pos.x).toBeGreaterThan(ruin.x + ruin.r + radius);
    expect(pos.y).toBeCloseTo(lane);
  } finally {
    unregisterSolids();
    drop(pack);
  }
});
