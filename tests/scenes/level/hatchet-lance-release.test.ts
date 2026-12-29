import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects';
import { riderPainter } from '../../../src/world/rider';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('releases Wildfire from the live lance glove while the carried bow tracks the opposite side', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: ['cinder_hatchets'],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx, modules: { cards, enemies, weapons } } = sim;
  const id = 'cinder_hatchets';
  cards.grant(state, ctx, 'knight_lance');
  for (let i = 0; i < ctx.data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  const recipe = factsOf(id)!;
  cards.grant(state, ctx, recipe.relic);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === recipe.evolvedId)!);
  const at = state.rider.pos;
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: at.x + 4, y: at.y }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const scene = new SceneModel(), book = (k: string) => pack.frames[k] ?? null;
  const ride = riderPainter(book), paint = weaponLines(book).find(l => l.look === id)!.painter;
  for (let i = 0; i < ctx.ticks(1); i++) {
    scene.tick(state, sim.step([{ type: 'steer', x: 1000, y: 0 },
      { type: 'face', side: -1, x: -1000, y: 0 }]).events);
    const rows = scene.list(state, 0), now = state.clock.tick;
    const shots = rows.filter(r => r.look === id && r.shape === 'capsule' && r.stateSince === now);
    if (!shots.length) continue;
    expect(shots.length).toBeGreaterThan(1);
    expect(rows.some(r => r.look === 'knight_lance' && r.state === 'live')).toBe(true);
    const knight = asWorldItem(rows.find(isKnight)!);
    const layers: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = { now, add() {}, picture(...args) { layers.push(args); } };
    ride(knight, sink);
    const [, gx, gy] = layers.find(([k]) => k === 'rider/lance-shaft')!;
    for (const shot of shots) {
      expect(shot.x2).toBeLessThan(shot.x);
      layers.length = 0;
      paint(asWorldItem(shot), sink);
      const [, x, y, , , a] = layers.find(([k]) => k === 'fx-hatchet/flight')!;
      // Wrapped haft at (55,256) relative to the packed blade centre (181,187).
      const u = -126 * shot.size / 214.39, v = -69 * shot.size / 214.39;
      expect(x + u * Math.cos(a) - v * Math.sin(a)).toBeCloseTo(gx, 6);
      expect(y + u * Math.sin(a) + v * Math.cos(a)).toBeCloseTo(gy, 6);
    }
    return;
  }
  throw Error('No Wildfire release');
});
