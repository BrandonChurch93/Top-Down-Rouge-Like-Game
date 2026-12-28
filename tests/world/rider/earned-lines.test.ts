import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { muzzleAt, riderPainter } from '../../../src/world/rider/index';

const { frames, pxPerL } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
const lines = ['fireball', 'longbow', 'thunder_bell', 'blight_curse'];

function ride(mount: string) {
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: 'LA8.1',
    loadout: { mount, starter: lines[0]! } }, 16897, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const model = new SceneModel();
  const grant = (id: string) => modules.cards.grant(state, ctx, id);
  lines.slice(1).forEach(grant);
  function draw(side: number, omit = '') {
    const step = sim.step([{ type: 'steer', x: side * STEER_GRID, y: 0 }]);
    model.tick(state, step.events);
    const rider = asWorldItem(model.list(state, 1).find(isKnight)!);
    const now = state.clock.tick;
    const layers: Parameters<WorldSink['picture']>[] = [], fallback: string[] = [];
    riderPainter(name => omit && name.includes(omit) ? null : frames[name] ?? null)(rider, {
      now, picture: (...layer) => layers.push(layer), add: shape => fallback.push(shape),
    });
    return { layers, fallback, nose: muzzleAt(rider, now)! };
  }
  return { draw, grant, state, ctx, modules };
}

it.each([['mount_giant_boar', -1], ['mount_wingless_drake', 1]] as const)(
  'follows the %s through legal stacked grants, ranks and evolutions', (mount, side) => {
    const { draw, grant, state, ctx, modules } = ride(mount);
    function check(rank: number) {
      const { layers, fallback, nose } = draw(side);
      expect(fallback).toEqual([]);
      const body = layers.find(([name]) => name.startsWith('ride-' + mount + '/'))!;
      expect(Math.sign(body[3])).toBe(side);
      const key = body[0].split('/')[1];
      const worn = layers.filter(([name]) => /^mount-destrier\/(storm|blight|frost)-|^fx-trail\//.test(name));
      const names = worn.map(([name]) => name);
      expect(names.filter(name => name === 'fx-trail/soft-ab')).toHaveLength(rank === 3 ? 4 : 2);
      expect(names.filter(name => name === 'fx-trail/front')).toHaveLength(rank === 1 ? 0 : 2);
      expect(names.filter(name => name.startsWith('mount-destrier/storm-' + rank + '-'))).toHaveLength(2);
      expect(names.filter(name => name === 'mount-destrier/blight-' + rank + '-horse-' + key)).toHaveLength(rank === 1 ? 1 : 2);
      const ice = worn.filter(([name]) => name === 'mount-destrier/frost-' + rank + '-horse-halt-1');
      expect(ice).toHaveLength(1);
      expect(Math.hypot(ice[0]![1] - nose.x, ice[0]![2] - nose.y) * pxPerL).toBeCloseTo(3);
      for (const [, x, y, w, h, turn] of worn) {
        expect(Number.isFinite(x + y + turn)).toBe(true);
        expect(Math.sign(w)).toBe(side);
        expect(h).toBeGreaterThan(0);
      }
    }
    check(1);
    for (const item of lines) for (let rank = 1; rank < settingNumber('rank_cap'); rank++) grant(item);
    check(2);
    for (const item of lines) {
      const { relic, evolvedId } = factsOf(item)!;
      grant(relic);
      modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolvedId)!);
    }
    check(3);
  });

it('keeps the other paintings and uses only the missing line’s fallback', () => {
  const { layers, fallback } = ride('mount_war_bear').draw(0, 'storm-1-tail');
  const names = layers.map(([name]) => name);
  expect(names.some(name => name.includes('storm-'))).toBe(false);
  expect(names).toContain('fx-trail/soft-ab');
  expect(names).toContain('mount-destrier/frost-1-horse-halt-1');
  expect(names.some(name => name.includes('/blight-1-'))).toBe(true);
  expect(fallback).toEqual(['tri', 'tri', 'tri', 'tri', 'tri']);
});
