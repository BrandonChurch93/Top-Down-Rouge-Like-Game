import { expect, it } from 'vitest';
import { bodyId } from '../../../src/sim/enemies/index';
import { made, put } from './made_loop';

it('keeps each flying hatchet’s guard penetration when Collect upgrades Fletching', () => {
  const m = made('LA1.5', { id: 'cinder_hatchets', rank: 1, form: 'base' });
  const { state: s, ctx } = m.sim;
  const item = 'relic_fletching';
  s.build.relics.push({ item, rank: 2, form: 'base', since: 0, own: {} });
  m.modules.weapons.rebuild(s, ctx);
  for (let i = 0; i < 60; i++) {
    m.sim.step([]);
    const shots = m.slot!.own['hatchets'];
    if (Array.isArray(shots) && shots.length) break;
  }
  const fan = m.slot!.own['hatchets'] as { hits: number; dx: number; dy: number }[];
  const straight = fan[1]!;
  expect(straight.hits).toBe(3);
  // All shipped rows already pierce. Give one outside blade a single-hit
  // launch budget so consulting the rebuilt stats cannot pass unnoticed.
  fan[0]!.hits = 1;
  const pos = s.rider.pos;
  const guard = put(m, bodyId(ctx.data, 'LA1', 'Ogre-Knight'),
    { x: pos.x + 1.8 * straight.dx, y: pos.y + 1.8 * straight.dy }, 10);
  const id = 100;
  s.field.chests.push({ id, pos: { ...pos }, source: 'elite', baseGold: 0, opened: true, touched: false });
  s.run.overlay = { kind: 'chest', chestId: id, stage: 'summary', count: 1, choices: [], redraws: 0,
    places: [{ kind: 'rank', item, rank: 3, gold: 0 }], inputFrom: 0 };
  const collected = m.sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
  expect(collected.events.some(e => e.type === 'chestCollected')).toBe(true);
  expect(s.build.derived.extraPierce).toBe(2);
  const guarded: boolean[] = [];
  for (let i = 0; i < 15; i++) {
    for (const e of m.sim.step([]).events) {
      if (e.type === 'enemyHit' && e.id === guard.id && e.weapon === 'cinder_hatchets') guarded.push(!!e.guarded);
    }
  }
  expect(guarded.sort()).toEqual([false, false, true]);
});
