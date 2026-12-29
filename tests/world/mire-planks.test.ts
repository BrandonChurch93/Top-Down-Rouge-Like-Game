import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart, STEER_GRID } from '../../src/sim/index';
import { heavyGiantBody, GIANT_TROLL_PART } from '../../src/world/bodies/big/heavy';
import { bigPainter } from '../../src/world/bodies/big/painter';
import { recorder } from '../scenes/level/run';

it('keeps the Mire Troll’s planted boards opposite the rear opening as the rider crosses the Slam', () => {
  const data = buildData(), level = 'LA3.4';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const paint = bigPainter(heavyGiantBody(GIANT_TROLL_PART), key => frames[key]);
  state.clock.wave = ctx.ticks(data.level(level).fights[0]!.atS) - 1;
  const keys = new Set<string>();
  let crossed = false;
  for (let i = 0; i < ctx.ticks(20); i++) {
    state.rider.hp = state.rider.maxHp;
    const { events } = sim.step(i % 10 ? [] : [{
      type: 'steer', x: Math.round(STEER_GRID * Math.cos(i / 35)), y: Math.round(STEER_GRID * Math.sin(i / 35)),
    }]);
    scene.tick(state, events);
    const fight = state.boss;
    if (!fight || fight.own.attack !== 'bulwark') continue;
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === fight.enemyId)!;
    const { sink, pictures } = recorder();
    paint(row, { ...sink, now: state.clock.tick });
    const sign = Math.sign(Math.cos(Number(fight.own.aim)));
    if (row.state === 'recovery' && (state.rider.pos.x - row.x) * sign < 0) crossed = true;
    for (const pic of pictures.filter(p => p.frame.includes('slam-'))) {
      expect(Math.sign(pic.sx), pic.frame).toBe(sign);
      keys.add(pic.frame.split('/')[1]!);
    }
    if (keys.has('edge-slam-recovery-3')) break;
  }
  expect([...keys]).toEqual(expect.arrayContaining(['slam-tell-4', 'slam-strike-2', 'slam-recovery-3']));
  expect(crossed).toBe(true);
});
