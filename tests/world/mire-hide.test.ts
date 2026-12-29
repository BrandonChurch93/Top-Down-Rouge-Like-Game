import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { made, put, fireOf } from '../sim/weapons/made_loop';
import { addRot, rotOn } from '../../src/sim/weapons/frame';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID } from '../../src/sim/contract/index';
import { mutationLines } from '../../src/world/effects/index';
import { recorder } from './marks/raster';
import { frameInfo, hold } from '../../src/world/sheets/pack';

it('shows the mounted Blightborn spread to both moving recipients without equipping Blight Curse', () => {
  hold(JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')), []);
  expect(frameInfo('fx-curse/vine')).toBeNull();
  const paint = mutationLines(frameInfo).find(line => line.look === 'mutation_blight')!.painter;
  const run = made('LA3.4', { id: 'knight_lance', rank: 1, form: 'base' });
  const s = run.sim.state, scene = new SceneModel();
  s.build.mutation = { Blight: 3 };
  const victim = put(run, 'enemy_la3_bog_drowned', { x: 1.25, y: 0 });
  const foes = [
    put(run, 'enemy_la3_marsh_leech', { x: 1.25, y: 1.25 }),
    put(run, 'enemy_la3_bog_drowned', { x: 1.35, y: -1.25 }),
  ];
  victim.hp = 1;
  addRot(fireOf(run), victim, 4);
  let death: { x: number; y: number } | undefined;
  let frames = 0;
  for (let i = 0; i < 30; i++) {
    const { events } = run.sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
    scene.tick(s, events);
    for (const event of events) if (event.type === 'enemyKilled' && event.id === victim.id) death = event.pos;
    if (!death) continue;
    const item = scene.list(s, .5).find(q => q.kind === 'shape' && q.look === 'mutation_blight' && q.cast?.length)!;
    expect([item.x, item.y]).toEqual([death.x, death.y]);
    const tips: number[][] = [];
    const links: number[][] = [];
    const { sink } = recorder(1 / 26, s.clock.tick + .5);
    paint(item, { ...sink, picture(key, x, y, w, _h, angle, _tint, alpha) {
      if (key === 'fx-rot/splash-burst' && alpha > 0) {
        const dx = w * Math.cos(angle) / 2, dy = w * Math.sin(angle) / 2;
        links.push([x - dx, y - dy, x + dx, y + dy]);
      }
      if (key === 'fx-rot/splash-whole' && alpha > 0) tips.push([x, y]);
    } });
    expect(tips).toHaveLength(foes.length);
    expect(links).toHaveLength(foes.length);
    for (const e of foes) {
      expect(rotOn(s, e)).toBeGreaterThan(0);
      const x = (e.prev.x + e.pos.x) / 2, y = (e.prev.y + e.pos.y) / 2;
      expect(tips).toContainEqual([expect.closeTo(x), expect.closeTo(y)]);
      expect(links).toContainEqual([expect.closeTo(death.x), expect.closeTo(death.y), expect.closeTo(x), expect.closeTo(y)]);
    }
    if (++frames === 6) break;
  }
  expect(frames).toBe(6);
});
