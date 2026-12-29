import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { STEER_GRID } from '../../src/sim/contract';
import { buildModules, createSim, firstRideStart, viewOf } from '../../src/sim';
import { drop, hold } from '../../src/world/sheets/pack';
import { recorder } from './marks/raster';

it('lowers the Obsidian shield as soon as a frontal counter lands in full after riding past', ({ onTestFinished }) => {
  for (const name of ['common', 'la6']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const sim = createSim({ ...firstRideStart(), level: 'LA6.5', firstRun: false, view: viewOf(16/9) },
    20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim, scene = new SceneModel();
  state.build.weapons = [];
  const body = 'enemy_la6_obsidian_knight';
  for (const form of ['regular', 'elite'] as const) {
    const { x, y } = state.rider.pos;
    const knight = modules.enemies.spawn(state, ctx, { body, form, pos: { x: x + 1, y: y + .1 },
      hpMult: 1, hp: null, slot: -1 });
    let moving = 0;
    const hits: number[] = [];
    for (let i = 0; i < 180; i++) {
      const go = knight.act?.state === 'tell' && moving++ < 39;
      scene.tick(state, sim.step([{ type: 'steer', x: go ? STEER_GRID : 0, y: go && moving < 16 ? STEER_GRID : 0 }]).events);
      const act = knight.act, now = state.clock.tick;
      if (!act) continue;
      const down = act.state === 'recover' && now === act.since;
      if (!down && !(act.state === 'strike' && now === act.until - 1)) continue;
      expect(state.rider.pos.x).toBeGreaterThan(knight.pos.x);
      const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === knight.id)!;
      const { sink } = recorder(.01, now);
      const pictures: string[] = [];
      sink.picture = (key, _x, _y, w, _h, _r, _rgb, _alpha, _ax, _ay, _add, _foot, bend) => {
        if (!key.includes(body)) return;
        pictures.push(key);
        expect(w).toBeLessThan(0);
        if (!down) return;
        const points = bend?.pins?.points ?? [];
        expect(points.some(p => p.u > .7 && p.v < .5 && p.dv > 0 && p.du > 0)).toBe(true);
        expect(points.filter(p => p.v === 1).every(p => !p.dv && !p.du)).toBe(true);
      };
      layItem(row, sink, undefined, false, state);
      expect(pictures).toEqual(['field-la6/' + body + (down ? '' : '_strike')]);
      const from = { x: knight.pos.x + act.dir.x, y: knight.pos.y + act.dir.y };
      hits.push(modules.enemies.damage(state, ctx, { enemyId: knight.id, amount: 2, weapon: null, crit: false, from }).dealt);
      if (down) break;
    }
    expect(hits).toEqual([1, 2]);
  }
});
