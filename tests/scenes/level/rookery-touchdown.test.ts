import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart, levelId, STEER_GRID } from '../../../src/sim';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyLines } from '../../../src/world/bodies';

it('shows the Keep dive landing under the mount when first contact spends the ring', () => {
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: levelId({ land: 1, level: 4 }) }, 1, 'computer', buildModules());
  const { modules, state, ctx } = sim;
  const scene = new SceneModel();
  sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
  sim.step([{ type: 'steer', x: 0, y: 0 }]);
  const look = 'enemy_la1_rookery_gargoyle';
  const foe = modules.enemies.spawn(state, ctx, { body: look, form: 'regular',
    pos: { x: -2.4, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const frames = (pack: string) => JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')).frames;
  const common = frames('common'), keep = frames('la1');
  const paint = bodyLines().find(q => q.look === look && q.form === 'regular')!.painter(k => keep[k] ?? common[k]);
  let descent = false, landed = false;
  for (let i = 0; i < ctx.ticks(6); i++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    const list = scene.list(state, 1);
    const row = list.find(it => it.kind === 'enemy' && it.id === foe.id)!;
    const keys: string[] = [], dust: number[] = [];
    paint(row, { now: state.clock.tick, add() {}, picture(key, x) {
      keys.push(key);
      if (key === 'fx-steel/dust-1') dust.push(x - row.x);
    } });
    if (keys.includes('body-la1-rookery-gargoyle/strike-1')) {
      descent = true;
      expect(dust).toHaveLength(0);
    }
    if (events.some(e => e.type === 'riderHit' && e.from === foe.id)) {
      expect(list.some(q => q.mark === 'dive' && q.form === 'live')).toBe(false);
      expect(descent).toBe(true);
      expect(keys).toContain('body-la1-rookery-gargoyle/strike-2');
      expect(list.indexOf(row)).toBeLessThan(list.findIndex(it => it.kind === 'rider'));
      expect(Math.min(...dust)).toBeLessThan(-.5);
      expect(Math.max(...dust)).toBeGreaterThan(.5);
      landed = true;
    }
    if (landed && row.state === 'recover') {
      expect(dust).toHaveLength(0);
      return;
    }
  }
  throw Error('No dive contact');
});
