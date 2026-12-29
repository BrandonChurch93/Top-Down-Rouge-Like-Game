import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { statusRow } from '../../../src/sim/weapons/frame';
import { weaponLines } from '../../../src/world/effects/index';
import { GLAIVE_FRAME, GLAIVE_LOOK } from '../../../src/world/effects/glaive';
import { data, level } from '../../sim/integration/bed';

it('points the second Rime impact along the returning blade after the rider turns', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: GLAIVE_LOOK } },
    1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, enemies } = ctx.modules;
  for (let rank = 1; rank < 3; rank++) cards.grant(state, ctx, GLAIVE_LOOK);
  const rider = state.rider;
  const foe = enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: rider.pos.x + 3.6, y: rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(l => l.look === GLAIVE_LOOK)!.painter;
  let hits = 0, caught = false;
  for (let n = 0; n < ctx.ticks(1.6) && !caught; n++) {
    const { events } = sim.step([{ type: 'steer', x: 0, y: n < 16 ? 1000 : -1000 }]);
    scene.tick(state, events);
    const rows = scene.list(state, 1);
    const blade = rows.find(q => q.kind === 'shape' && q.look === GLAIVE_LOOK)!;
    for (const e of events) {
      if (e.type === 'enemyHit' && e.weapon === GLAIVE_LOOK && e.id === foe.id) {
        hits++;
        if (hits !== 2) continue;
        expect(foe.pos).not.toEqual(foe.prev);
        expect(statusRow(foe, state.clock.tick).chill).toBe(2);
        expect(e.pos).toEqual(foe.pos);
        const spark = rows.find(q => q.kind === 'spark' && q.x === e.pos.x && q.y === e.pos.y)!;
        expect(Math.cos(spark.angle - blade.angle)).toBeCloseTo(1, 7);
      }
      if (e.type === 'weaponFired' && e.weapon === GLAIVE_LOOK && e.beat === 'catch') {
        caught = true;
        expect(blade.state).toBe('catch');
        expect([blade.x, blade.y]).toEqual([rider.pos.x, rider.pos.y]);
        const framesDrawn: string[] = [];
        paint(blade, { now: state.clock.tick, add() {}, picture(key) { framesDrawn.push(key); } });
        expect(framesDrawn.filter(key => key === GLAIVE_FRAME)).toHaveLength(1);
      }
    }
  }
  expect({ hits, caught }).toEqual({ hits: 2, caught: true });
});
