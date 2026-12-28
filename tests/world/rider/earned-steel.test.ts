import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { earnedSteel } from '../../../src/world/rider/earned-steel';
import { recorder } from '../marks/raster';
import { settingNumber } from '../../../src/data/index';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { MOUNT, riderPainter } from '../../../src/world/rider/index';

it('dresses the earned Gryphon in the current Greatsword plates instead of stacking diamond marks', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = riderPainter(name => frames[name] ?? null);
  const starter = 'greatsword', mount = 'mount_gryphon';
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: 'LA8.1', loadout: { starter, mount } },
    16897, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const model = new SceneModel();
  function check(stage: number, x: number) {
    const step = sim.step([{ type: 'steer', x, y: 0 }]);
    model.tick(state, step.events);
    const rider = asWorldItem(model.list(state, 1).find(isKnight)!);
    const layers: string[] = [], marks: string[] = [];
    paint(rider, { now: state.clock.tick, picture: name => layers.push(name), add: shape => marks.push(shape) });
    const body = layers.findIndex(name => name.startsWith('ride-' + mount + '/'));
    expect(body).toBeGreaterThan(-1);
    const plate = layers[body + 1]!;
    expect(plate.startsWith(MOUNT + '/steel-' + stage + '-horse-')).toBe(true);
    expect(layers.filter(name => name.startsWith(MOUNT + '/steel-'))).toEqual([plate]);
    expect(marks).not.toContain('diamond');
  }
  check(1, 0);
  for (let rank = 1; rank < settingNumber('rank_cap'); rank++) modules.cards.grant(state, ctx, starter);
  check(2, STEER_GRID);
  const { relic, evolvedId } = factsOf(starter)!;
  modules.cards.grant(state, ctx, relic);
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolvedId)!);
  check(3, STEER_GRID);
});

const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;

it('keeps the MU5 breast on the shoulder and adds haunch coverage only from rank two', () => {
  const { sink } = recorder();
  for (const [part, key, chest, breast, hip, flank] of [
    ['ride-mount_war_bear', 'gallop-1', 90, 32, 40, 37],
    ['ride-mount_war_bear', 'halt-1', 64, 34, 23, 44],
    ['ride-mount_wingless_drake', 'rear-2', 65, 49, 48, 92],
  ] as const) {
    for (const rank of [1, 2, 3]) {
      const calls: Parameters<Parameters<typeof earnedSteel>[6]>[] = [];
      expect(earnedSteel(sink, name => pack[name] ?? null, part, key, rank, [],
        (...args) => calls.push(args))).toBe(true);
      expect(calls).toHaveLength(1);
      const [name, x, y, w, h, angle, ax, ay] = calls[0]!;
      const frame = pack[name];
      expect(frame.from[0]).toMatch(new RegExp('mu5-' + rank + '[.]png$'));
      // Sample inside the actual plate panels, not the sprite origin.
      function distance(u: number, v: number, px: number, py: number) {
        const dx = w * (u / frame.w - ax), dy = h * (v / frame.h - ay);
        return Math.hypot(x + dx * Math.cos(angle) - dy * Math.sin(angle) - px,
          y + dx * Math.sin(angle) + dy * Math.cos(angle) - py);
      }
      expect(distance(rank === 1 ? 17 : 86, 22, chest, breast)).toBeLessThan(5);
      if (rank === 1) expect(w).toBeLessThan(Math.hypot(chest - hip, breast - flank));
      else expect(distance(17, 26, hip, flank)).toBeLessThan(5);
    }
  }
});
