import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { faceBearing, faceTold } from '../../../src/app/inputs/face';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';

it.each([false, true])('shows the full jab through a braced Ogre-Knight (cross behind: %s)', cross => {
  const start = firstRideStart(), lance = 'knight_lance';
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.2',
    loadout: { ...start.loadout, starter: lance } }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === lance)!.painter;
  const spawn = (body: string, y: number) => {
    const e = ctx.modules.enemies.spawn(state, ctx, { body, form: 'regular',
      pos: { x: 0, y }, hp: 200, hpMult: 1, slot: -1 });
    e.spawnTick = e.onScreenTick = 0;
    return e;
  };
  state.clock.tick = 100;
  const guard = spawn('enemy_la1_ogre_knight', cross ? -.14 : .75);
  const rear = spawn('enemy_la1_boar_raider', 2.25);
  rear.stunUntil = 160;
  for (let i = 0; i < 16; i++) {
    const facts = { mount: state.rider.pos, facing: state.rider.facing, mouseOn: true,
      pointer: { x: state.rider.pos.x, y: 3 }, stickOn: false, aim: null };
    const { events } = sim.step([{ type: 'steer', x: 0, y: -1000 },
      { type: 'face', side: faceTold(facts)!, ...faceBearing(facts)! }]);
    scene.tick(state, events);
    const hits = events.filter(e => e.type === 'enemyHit' && e.weapon === lance);
    expect(guard.ai['st']).toBe('tell');
    const facing = Number(guard.ai['fy']);
    expect(facing * (cross ? 1 : -1)).toBeGreaterThan(.98);
    const front = (state.rider.pos.y - guard.pos.y) * facing;
    if (i === 0) expect(front).toBeGreaterThan(0);
    if (!hits.length) continue;
    const rows = scene.list(state, 1);
    const lane = rows.find(q => q.look === lance && q.state === 'live' && q.shape === 'capsule')!;
    const rec = recorder();
    paint(lane, { ...rec.sink, now: state.clock.tick });
    const tip = rec.pictures.find(p => p.frame === 'fx-lance/thrust-tip')!;
    expect(front * (cross ? -1 : 1)).toBeGreaterThan(0);
    expect(hits).toMatchObject([{ id: guard.id, amount: 10 }, { id: rear.id, amount: 10 }]);
    expect(lane.y2).toBeGreaterThan(lane.y);
    expect(tip.y).toBeCloseTo(lane.y2 + lane.size, 4);
    expect(tip.y).toBeGreaterThan(rear.pos.y - rear.hurtRadius);
    return;
  }
  throw Error('No Lance contact');
});
