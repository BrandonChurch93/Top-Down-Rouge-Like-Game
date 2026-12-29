import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../src/sim/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects/index';
import { FEN_FRAME, POOL_FRAME } from '../../../src/world/effects/mire';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('keeps the original pulse schedule but gives converted Mire pools the full Fen lifetime', () => {
  const item = 'plague_mire';
  const sim = createSim(start, BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const slot = state.build.weapons[0]!;
  state.build.weapons = [{ ...slot, item, rank: settingNumber('rank_cap'), own: {} }];
  state.build.relics = [{ ...slot, item: factsOf(item)!.relic, rank: 1, own: {} }];
  modules.weapons.rebuild(state, ctx);
  const crowd = Array.from({ length: 8 }, (_, i) => modules.enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', hp: 1000, hpMult: 1, slot: -1,
    pos: { x: state.rider.pos.x + 1 + i % 2 * .2, y: state.rider.pos.y + (i - 4) * .18 },
  }));
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(key => frames[key]).find(line => line.look === item)!.painter;
  const model = new SceneModel();
  const wind = ticksOf(settingNumber('w_mire_windup_s'));
  const every = ticksOf(settingNumber('w_mire_tick_s'));
  const life = ticksOf(settingNumber('w_mire_life_s_evolved') * state.build.derived.durationMult);
  let opens = -1, converted = false, overlap = 0;
  for (let i = 0; i < wind + life + 5; i++) {
    const { events } = sim.step([]);
    model.tick(state, events);
    const now = state.clock.tick;
    const pools = state.shapes.filter(sh => sh.weapon === item);
    if (opens < 0 && pools.length) opens = pools[0]!.from + wind;
    if (opens < 0 || now < opens) continue;
    const originals = pools.filter(sh => sh.from === opens - wind);
    const scene = model.list(state, 1);
    if (now === opens + life) {
      expect(originals).toHaveLength(0);
      expect(events.filter(e => e.type === 'weaponFired' && e.weapon === item && e.beat === 'end')).toHaveLength(3);
      expect(overlap).toBeGreaterThan(3);
      return;
    }
    expect(originals).toHaveLength(3);
    for (const pool of originals) {
      if (converted) expect(pool.until).toBe(opens + life - 1);
      const row = scene.find(it => it.kind === 'shape' && it.id === pool.id)!;
      const pictures: string[] = [];
      paint(row, { now, add() {}, picture(key) { pictures.push(key); } });
      expect(pictures).toEqual([converted ? FEN_FRAME : POOL_FRAME]);
    }
    for (const foe of crowd) {
      const count = pools.filter(p => p.phase === 'live' && (now - p.from - wind) % every === 0 &&
        p.shape.kind === 'circle' && Math.hypot(foe.pos.x - p.shape.x, foe.pos.y - p.shape.y) <= p.shape.r + foe.hurtRadius).length;
      const hits = events.filter(e => e.type === 'enemyHit' && e.weapon === item && e.id === foe.id);
      expect(hits).toHaveLength(count);
      overlap = Math.max(overlap, hits.length);
    }
    if (now === opens + every + 1) {
      modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
      converted = true;
    }
  }
  throw Error('Mire never expired');
});
