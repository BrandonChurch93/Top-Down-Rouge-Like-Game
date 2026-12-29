import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { weaponLines } from '../../../src/world/effects/index';
import { STONE_FRAMES } from '../../../src/world/effects/stones';
import { recorder } from './run';

it('shows a point-blank stone on its first hit before the lone foe returns', () => {
  const id = 'rune_stones';
  const sim = createSim({ ...firstRideStart(), firstRun: false, poolUnlocks: [id] }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  ctx.modules.cards.grant(state, ctx, id);
  const foe = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: .95, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === id)!.painter;
  let hits = 0;
  for (let n = 0; n < ctx.ticks(.6); n++) {
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    const hit = events.find(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === id);
    if (hit?.type !== 'enemyHit') continue;
    const items = scene.list(state, 1);
    if (++hits > 1) {
      expect(items.some(q => q.look === 'stoneBounce' && q.state === 'return' && q.stateSince === hit.tick)).toBe(true);
      continue;
    }
    const stone = (state.build.weapons.find(w => w.item === id)!.own['stones'] as { born: number; x: number; y: number }[])[0]!;
    expect(stone.born).toBe(hit.tick);
    const contact = items.filter(q => q.look === id && q.shape === 'circle');
    expect(contact).toHaveLength(1);
    expect(contact[0]).toMatchObject({ x: stone.x, y: stone.y });
    const rec = recorder();
    paint(contact[0]!, { ...rec.sink, now: hit.tick });
    expect(rec.pictures.some(p => STONE_FRAMES.includes(p.frame) && p.x === stone.x && p.alpha > 0)).toBe(true);
  }
  expect(hits).toBe(4);
});
