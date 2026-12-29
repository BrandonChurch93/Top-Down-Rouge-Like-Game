import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { weaponLines } from '../../../src/world/effects/index';
import { MAW_FRAME, SNARE_FRAME, SNARE_LOOK, SNARES } from '../../../src/world/effects/snares';

it.each(['base', 'evolved'])('ends the %s snare burst at the last live tick of a lethal catch', form => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === SNARE_LOOK)!.painter;
  const sim = createSim({ ...firstRideStart(), firstRun: false, poolUnlocks: [SNARE_LOOK] }, 1, 'computer', buildModules());
  const { state, modules, ctx } = sim;
  const maw = form === 'evolved';
  const frame = maw ? MAW_FRAME : SNARE_FRAME;
  for (let i = 0; i < (maw ? settingNumber('rank_cap') : 1); i++) modules.cards.grant(state, ctx, SNARE_LOOK);
  if (maw) {
    modules.cards.grant(state, ctx, partnerRelic(SNARE_LOOK));
    modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  }
  const scene = new SceneModel();
  const step = () => {
    const { events } = sim.step([]);
    scene.tick(state, events);
    return events;
  };
  const armed = () => state.shapes.find(s => s.weapon === SNARE_LOOK && s.phase === 'armed');
  for (let i = 0; i < ctx.ticks(2) && !armed(); i++) step();
  const trap = armed()!;
  const center = trap.shape;
  if (center.kind !== 'circle') throw Error('expected armed jaws');
  const d = Math.hypot(center.x, center.y);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: center.x * (1 + 1 / d), y: center.y * (1 + 1 / d) }, hp: 1, hpMult: 1, slot: -1 });
  foe.onScreenTick = foe.spawnTick = -100;
  const picture = () => {
    const heights: number[] = [], radii: number[] = [];
    for (const item of scene.list(state, 1)) {
      if (item.kind !== 'shape' || item.id !== trap.id) continue;
      paint(item, { now: state.clock.tick,
        picture(key, x, y, _w, h) { if (key === frame && x === center.x && y === center.y) heights.push(h); },
        add(kind, _x, _y, r) { if (kind === 'sector') radii.push(r); },
      });
    }
    return { heights, radii };
  };
  const height = picture().heights[0]!;
  expect(height).toBeGreaterThan(0);
  let sprung = false;
  for (let i = 0; i < ctx.ticks(3) && !sprung; i++) {
    sprung = step().some(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === SNARE_LOOK);
  }
  expect(sprung).toBe(true);
  const live = ctx.ticks(settingNumber('w_snares_hit_s'));
  const gap = ctx.ticks(settingNumber('w_snares_bite_gap_s_evolved'));
  const span = live + (maw ? 2 * gap : 0);
  for (let i = 0; i < span; i++) {
    const shot = picture();
    const biting = i % gap < live;
    expect(shot.heights[0]).toBeCloseTo(height * (biting ? SNARES.shut : 1));
    expect(shot.radii.length).toBe(biting ? SNARES.spokes : 0);
    step();
  }
  expect(state.shapes.some(s => s.id === trap.id)).toBe(false);
  const spent = picture();
  expect(spent.heights[0]).toBeCloseTo(height * SNARES.shut);
  expect(spent.radii).toEqual([]);
});
