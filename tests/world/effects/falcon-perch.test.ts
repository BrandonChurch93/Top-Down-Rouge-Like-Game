import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { weaponLines } from '../../../src/world/effects/index';
import { EAGLE_FRAME, FALCON_FRAME } from '../../../src/world/effects/falcons';
import { recorder } from '../../scenes/level/run';
import { start } from '../../sim/integration/bed';
import { firstOf, made, put, step } from '../../sim/weapons/made_loop';

it.each(['base', 'evolved'] as const)('keeps one %s bird per perch through a dead target, mounted turn and next dive', form => {
  const item = 'storm_falcons';
  const run = made('LA1.5', { id: item, rank: 1, form },
    { loadout: { ...start.loadout, mount: 'mount_war_wolf' } });
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(l => l.look === item)!.painter;
  const foe = put(run, firstOf('Swarmer').body, { x: 5, y: 0 }, 100);
  const count = form === 'base' ? 1 : 4;
  let dive = -1, returned = false, next = -1, struck = false;
  const missing: number[] = [];
  for (let i = 0; i < ctx.ticks(4) && !struck; i++) {
    const events = step(run, dive >= 0 && !returned ? [{ type: 'steer', x: -STEER_GRID, y: 0 }] : []);
    scene.tick(state, events);
    const rows = scene.list(state, 1);
    const rec = recorder();
    for (const row of rows) {
      if (row.kind !== 'shape' || row.look !== item) continue;
      paint(row, { ...rec.sink, now: state.clock.tick });
      if (row.id === dive && row.endAt !== undefined) {
        expect(row.state).toBe('return');
        const home = rows.find(p => p.look === item && p.what?.startsWith('perch 0 of ') && p.state === 'reserved')!;
        expect([row.x2, row.y2]).toEqual([home.x, home.y]);
        expect(row.x2).toBeLessThan(state.rider.pos.x);
        returned = true;
      }
    }
    const birds = rec.pictures.filter(p => (p.frame === FALCON_FRAME || p.frame === EAGLE_FRAME) && p.alpha > 0);
    if (birds.length !== count || birds.some(p => p.alpha !== 1)) missing.push(i);
    if (dive < 0) {
      const flight = state.shapes.find(s => s.weapon === item && s.flight);
      if (!flight) continue;
      dive = flight.id;
      expect(ctx.modules.enemies.damage(state, ctx, { enemyId: foe.id, amount: foe.hp, weapon: 'longbow', crit: false }).killed).toBe(true);
    }
    if (returned && next < 0) next = put(run, foe.body, { x: state.rider.pos.x - 4, y: 0 }, 100).id;
    struck = events.some(e => e.type === 'enemyHit' && e.weapon === item && e.id === next);
  }
  expect(returned).toBe(true);
  expect(struck).toBe(true);
  expect(missing).toEqual([]);
});
