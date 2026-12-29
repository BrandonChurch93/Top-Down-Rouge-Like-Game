import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, levelId, STEER_GRID } from '../../../src/sim/index';
import { bodyLines } from '../../../src/world/bodies/index';

it('keeps the veteran hound coiled toward the locked diagonal after the rider feints', () => {
  const look = 'enemy_la1_gargoyle_hound';
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: levelId({ land: 1, level: 6 }) }, 2, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const hound = modules.enemies.spawn(state, ctx, { body: look, form: 'regular', tougher: true,
    pos: { x: 1, y: -.96 }, hp: 500, hpMult: 1, slot: -1 });
  hound.spawnTick = hound.onScreenTick = -100;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const paint = bodyLines().find(line => line.look === look && line.form === 'regular')!.painter(k => frames[k]);
  let locked: number | undefined, last = false;
  for (let i = 0; i < ctx.ticks(4); i++) {
    const { events } = sim.step([{ type: 'steer', x: 0, y: locked === undefined ? -STEER_GRID : STEER_GRID }]);
    scene.tick(state, events);
    const row = scene.list(state, 1).find(q => q.id === hound.id && q.kind === 'enemy')!;
    if (row.state !== 'tell' && row.state !== 'strike') continue;
    locked ??= row.angle;
    expect(row.angle).toBeCloseTo(locked);
    if (row.state === 'tell' && row.until !== state.clock.tick + 1) continue;
    expect(row.picture).toBe(2);
    const key = row.state === 'tell' ? 'windup-3' : 'strike-1';
    let nose: number | undefined;
    paint(row, { now: state.clock.tick, add() {}, picture(frame, _x, _y, w, _h, rot) {
      if (frame === 'body-la1-gargoyle-hound/' + key) nose = Math.sign(w) * Math.sin(rot);
    } });
    expect(state.rider.pos.y).toBeGreaterThan(hound.pos.y);
    expect(Math.cos(locked)).toBeGreaterThan(.2);
    expect(Math.sin(locked)).toBeLessThan(-.2);
    expect(nose).toBeLessThan(0);
    if (row.state === 'strike') {
      expect(last).toBe(true);
      return;
    }
    last = true;
  }
  throw Error('No Cut-in');
});
