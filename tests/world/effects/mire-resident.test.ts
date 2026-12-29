import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects';
import { FEN_FRAME, POOL_FRAME } from '../../../src/world/effects/mire';
import { drop, frameInfo, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';

it.each([false, true])('paints the LA3.3 hit before the Mire sheet arrives (Fen: %s)', fen => {
  const look = 'plague_mire';
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: 'LA3.3', poolUnlocks: [look] },
    42, 'computer', buildModules());
  const { state, ctx, modules: { cards, weapons, enemies } } = sim;
  for (let i = 0; i < (fen ? sim.data.number('rank_cap') : 1); i++) cards.grant(state, ctx, look);
  if (fen) {
    const recipe = factsOf(look)!;
    cards.grant(state, ctx, recipe.relic);
    weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === recipe.evolvedId)!);
  }
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la3_bog_drowned', form: 'regular',
    pos: { x: state.rider.pos.x + 3, y: state.rider.pos.y }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(3);
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  hold(pack, []);
  onTestFinished(() => drop(pack));
  const scene = new SceneModel(), paint = weaponLines(frameInfo).find(line => line.look === look)!.painter;
  for (let i = 0; i < ctx.ticks(3); i++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    if (!events.some(e => e.type === 'enemyHit' && e.weapon === look && e.id === foe.id)) continue;
    const row = scene.list(state, 1).find(r => r.kind === 'shape' && r.look === look)!;
    const pics: Parameters<WorldSink['picture']>[] = [], parts: Parameters<WorldSink['add']>[] = [];
    const sink: WorldSink = { now: state.clock.tick, flashing: 'off',
      picture(...p) { pics.push(p); }, add(...p) { parts.push(p); } };
    paint(asWorldItem(row), sink);
    expect(pics.map(p => p[0])).toEqual(['fx-rot/stain']);
    expect(pics[0]!.slice(1, 3)).toEqual([row.x, row.y]);
    expect(parts[0]!.slice(1, 5)).toEqual([row.x, row.y, row.size, row.size]);
    expect(parts.filter(p => p[3] > row.size * .8)).toHaveLength(fen ? 1 : 3);
    holdGroup(pack, 'fx-mire');
    pics.length = 0;
    paint(asWorldItem(row), sink);
    expect(pics.map(p => p[0])).toEqual([fen ? FEN_FRAME : POOL_FRAME]);
    return;
  }
  throw Error('No Mire hit');
});
