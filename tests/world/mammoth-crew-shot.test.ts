import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { SceneModel } from '../../src/scenes/level/model';
import { PLATFORM_CREW } from '../../src/sim/boss/warlord-la5';
import { STEER_GRID } from '../../src/sim/contract';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { drawnAt, JAVELIN, shotFacts, shotPainter } from '../../src/world/effects/shots';
import { drop, frameInfo, hold } from '../../src/world/sheets/pack';
import { StandRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('stops both Platform Crew javelin tips at the ends of the warned lanes', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA5.5', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  state.clock.wave = ctx.ticks(ctx.data.level('LA5.5').fights[0]!.atS) - 1;
  const step = (move = false) => {
    state.rider.hp = state.rider.maxHp;
    scene.tick(state, sim.step(move && !state.run.overlay ?
      [{ type: 'steer', x: STEER_GRID, y: 0 }] : rider.inputs(state)).events);
  };
  const tells = () => state.hazards.filter(h => h.attack === PLATFORM_CREW && h.phase === 'tell');
  for (let i = 0; i < 1800 && !tells().length; i++) step();
  const rails = tells().map(h => ({ id: h.id, shape: h.shape, at: h.liveAt }));
  expect(rails).toHaveLength(2);
  const warning = rails[0]!.at - state.clock.tick;
  expect(warning).toBe(ctx.ticks(.9 + ctx.data.number('boss_first_loop_extra_tell_s')));
  for (let i = 0; i < warning; i++) step(true);
  const rows = scene.list(state, .999);
  expect(rows.filter(row => row.kind === 'shot' && rails.some(h => h.id === row.id))).toHaveLength(2);
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  hold(pack);
  try {
    const paint = shotPainter(frameInfo);
    for (const { id, shape } of rails) {
      if (shape.kind !== 'capsule') throw Error('missing crew lane');
      const shot = asWorldItem(rows.find(row => row.kind === 'shot' && row.id === id)!);
      const { sink } = recorder(1/64, state.clock.tick);
      const height = drawnAt(shot.x, shot.y, shotFacts(shot)!).height;
      const tips: number[] = [];
      sink.picture = (key, x, y, width, _h, angle, _tint, _alpha, ax = .5) => {
        if (key === JAVELIN) tips.push((x - shape.x1) * Math.cos(angle) +
          (y + height - shape.y1) * Math.sin(angle) + width * (1 - ax));
      };
      paint(shot, sink);
      expect(tips).toHaveLength(1);
      expect(tips[0]).toBeCloseTo(shape.r, 5);
    }
  } finally {
    drop(pack);
  }
});
