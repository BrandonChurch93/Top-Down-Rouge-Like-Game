import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { CHIME, shotPainter } from '../../../src/world/effects/shots';

it('LA8.8 fires west twice while the halo shows south, then releases the south ray from its own lock', () => {
  const data = buildData(), level = 'LA8.8';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = shotPainter(key => frames[key] ?? null);
  state.build.weapons = [];
  const fights = data.level(level).fights, slot = fights.findIndex(f => f.atS === 600);
  state.fightsDone = fights.slice(0, slot).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[slot]!.atS) - 1;
  const locks = new Map<number, number>(), fired: number[] = [];
  const radius = data.number('rider_hurt_radius_L');
  for (let i = 0; i < ctx.ticks(15); i++) {
    // Cross the sceptre between the second and third clicks, then dodge left.
    const x = i >= 509 ? -STEER_GRID : STEER_GRID;
    const y = i >= 509 ? STEER_GRID : i >= 479 ? 300 : i >= 449 ? 205 : 0;
    const { events } = sim.step(i >= 415 ? [{ type: 'steer', x, y }] : []);
    scene.tick(state, events);
    const b = state.boss, e = state.enemies.find(v => v.id === b?.enemyId), now = state.clock.tick;
    if (!b || !e || e.act?.card !== 'M2') continue;
    if (e.act.state === 'recover') break;
    const items = scene.list(state, 1), body = items.find(v => v.kind === 'enemy' && v.id === e.id)!;
    for (const s of marksmanOwn(b).shots) {
      const h = state.hazards.find(v => v.id === s.id);
      if (!h || h.phase === 'spent') continue;
      if (!locks.has(s.id)) {
        const line = h.mark?.shape;
        if (line?.kind !== 'capsule') throw Error('missing Bearing Shot warning');
        const angle = Math.atan2(line.y1 - line.y0, line.x1 - line.x0);
        locks.set(s.id, angle);
        expect(s.x0).toBeCloseTo(e.pos.x + e.hurtRadius * Math.cos(angle));
        expect(s.y0).toBeCloseTo(e.pos.y + e.hurtRadius * Math.sin(angle));
        expect(Math.cos(body.angle - angle)).toBeCloseTo(1);
      }
      if (h.phase !== 'live') continue;
      const angle = locks.get(s.id)!;
      const shot = items.find(v => v.kind === 'shot' && v.id === s.id)!;
      expect(shot.from).toEqual({ x: s.x0, y: s.y0 });
      expect(Math.cos(body.angle - angle)).toBeCloseTo(1);
      expect(shapeTouchesRider(h.shape, state.rider.prev, state.rider.pos, radius)).toBe(false);
      expect(shapeTouchesRider(h.shape, shot, shot, radius)).toBe(true);
      if (now === s.liveAt) {
        expect(body.arbiterAngles).toBe(s.nth < 2 ? 4 : undefined);
        paint(shot, { add() {}, picture(key, _x, _y, _w, _h, rot) {
          expect(key).toBe(CHIME);
          expect(Math.cos(rot - angle)).toBeCloseTo(1);
          fired.push((Math.round(rot / (Math.PI / 4)) + 8) % 8);
        } });
      }
    }
  }
  expect(fired).toEqual([4, 4, 2]); // west, west, south
});
