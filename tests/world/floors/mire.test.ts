import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { levels } from '../../../src/data';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, type LevelId } from '../../../src/sim';
import { shapeOfLevel } from '../../../src/sim/field/maps';
import { frameInfo, install, leave, lookFor } from '../../../src/world';
import { BED_SEEDS, start } from '../../sim/integration/bed';
import { enter, lordFixture, ticks, toGate } from '../../sim/boss/lords/helpers';

// The ordinary door chooses the active groups. Only replace the network and GPU.
vi.mock('pixi.js', () => ({
  Assets: {
    load: async ({ src }: { src: string }) => {
      if (!readFileSync(join('public', src)).length) throw new Error(src);
      return { source: { autoGarbageCollect: true } };
    },
    unload: async () => undefined,
  },
  Rectangle: class {},
  Texture: class { destroy(): void {} },
  ImageSource: class {},
}));

afterEach(() => {
  leave('la3');
  leave('common');
  vi.unstubAllGlobals();
});

function draw(item: WorldItem): string[] {
  const names: string[] = [];
  const sink: WorldSink = {
    add() {},
    picture(name, _x, _y, w, h) {
      expect(frameInfo(name), name).not.toBeNull();
      expect(Math.abs(w) * h).toBeGreaterThan(0);
      names.push(name);
    },
  };
  const painter = lookFor(item.kind, item.look, item.form);
  expect(painter, item.look).not.toBeNull();
  painter!(item, sink);
  return names;
}

it('the Mire loads its base independently of giant groups and paints the deck only on the bridge', async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(join('public', url))));
  const door = install('/assets/');
  const land = levels.find(l => l.code === 'LA3')!;
  expect(land.levels).toHaveLength(10);
  for (const row of land.levels) {
    const level = `LA3.${row.level}` as LevelId;
    expect(await door.enter(level), door.faults().join('; ')).toBe(true);
    const sim = createSim({ ...start, level, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
    const model = new SceneModel();
    model.tick(sim.state, sim.step([]).events);
    const item = asWorldItem(model.list(sim.state, 0).find(i => i.kind === 'ground')!);
    const names = draw(item);
    expect(names).toContain('floor-la3/base');
    const shape = shapeOfLevel(row.level);
    expect(names.includes('floor-la3/deck'), level).toBe(shape === 'Bridge');
    if (shape === 'Walled Courtyard') {
      const b = item.bounds!;
      const wall = { ...item, kind: 'solid' as const, look: 'wall', x: 0, y: b.y0! - 1, x2: b.x1! + 1, y2: 0, size: 1 };
      expect(draw(wall)).toContain('walls-la3/run_top');
      expect(draw({ ...wall, form: 'foot' })).toContain('walls-la3/run_top_foot');
      expect(draw({ ...wall, look: 'gate', x2: 1 })).toContain('walls-la3/gate');
    }
    door.leave(level);
    expect(lookFor('ground', 'LA3', '')).toBeNull();
  }
}, 60_000);

it('the Baron drains the fixed seal only on the second break and leaves the gutters exposed', async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(join('public', url))));
  const door = install('/assets/');
  expect(await door.enter('LA3.10')).toBe(true);
  const f = lordFixture({ land: 3 });
  const body = enter(f);
  const model = new SceneModel();
  const sample = (elapsed: number, unlocked = false) => {
    ticks(f, elapsed);
    model.tick(f.state, []);
    const ground = asWorldItem(model.list(f.state, 0).find(i => i.kind === 'ground')!);
    const ring = ground.lordRing!;
    const fight = f.state.boss!;
    const painter = lookFor(ground.kind, ground.look, ground.form)!;
    let water = 0, channels = 0;
    // Supply the scene's gate fields from the actual fight at this tick.
    painter({ ...ground, lordRing: unlocked ? undefined : ring, picture: fight.phase,
      state: fight.stage, stateSince: body.act?.since, until: body.act?.until }, {
      now: f.state.clock.tick,
      add() {},
      picture(key, x, y, width) {
        if (!key.startsWith('floor-la3/pool_')) return;
        const distance = Math.hypot(x - ring.x, y - ring.y);
        if (distance === 0) water = width;
        else if (distance < 3) channels++;
      },
    });
    return { water, channels };
  };
  const full = sample(0);
  expect(full.water).toBeGreaterThan(0);
  expect(full.channels).toBe(0);
  toGate(f);
  expect(sample(120)).toEqual(full);
  toGate(f);
  expect(sample(50)).toEqual(full);
  const falling = sample(26);
  expect(falling.water).toBeLessThan(full.water);
  const drained = sample(26);
  expect(drained.water).toBeLessThan(falling.water);
  expect(drained.water).toBeGreaterThan(0);
  expect(drained.channels).toBe(4);
  expect(sample(18)).toEqual(drained);
  expect(sample(0, true).water).toBe(0);
  door.leave('LA3.10');
});
