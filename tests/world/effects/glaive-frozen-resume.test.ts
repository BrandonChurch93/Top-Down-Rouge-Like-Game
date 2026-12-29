import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, resumeSim } from '../../../src/sim';
import { GLAIVE_FRAME, GLAIVE_LOOK } from '../../../src/world/effects/glaive';
import { weaponLines } from '../../../src/world/effects';

it('carries a restored LA5.3 blade through both strikes until the flight sheet returns', () => {
  const start = firstRideStart();
  let sim = createSim({ ...start, level: 'LA5.3', firstRun: false,
    loadout: { ...start.loadout, starter: GLAIVE_LOOK } }, 1, 'computer', buildModules());
  const foe = sim.ctx.modules.enemies.spawn(sim.state, sim.ctx, {
    body: 'enemy_la5_frost_draugr', form: 'regular', pos: { x: 3.6, y: 0 }, hp: 500, hpMult: 1, slot: -1,
  });
  for (let n = 0; n < 60 && !sim.state.shapes.some(s => s.weapon === GLAIVE_LOOK); n++) sim.step([]);
  sim.step([{ type: 'pause' }]);
  sim = resumeSim(JSON.parse(JSON.stringify(sim.saved())), buildModules());
  sim.step([{ type: 'resume' }]);
  const scene = new SceneModel();
  const frames = Object.assign({}, ...['common', 'la5'].map(pack =>
    JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')).frames));
  let ready = false;
  const paint = weaponLines(key => key === GLAIVE_FRAME && !ready ? null : frames[key])
    .find(line => line.look === GLAIVE_LOOK)!.painter;
  const directions: number[] = [];
  for (let n = 0; n < sim.ctx.ticks(2); n++) {
    const { events } = sim.step([]);
    scene.tick(sim.state, events);
    if (!events.some(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === GLAIVE_LOOK)) continue;
    const blade = scene.list(sim.state, 1).find(i => i.kind === 'shape' && i.look === GLAIVE_LOOK)!;
    const parts: Parameters<NonNullable<PictureSink['part']>>[] = [];
    const pictures: Parameters<PictureSink['picture']>[] = [];
    const sink = { now: sim.state.clock.tick, add() {},
      part(...p: Parameters<NonNullable<PictureSink['part']>>) { parts.push(p); },
      picture(...p: Parameters<PictureSink['picture']>) { pictures.push(p); } };
    paint(blade, sink);
    expect(parts[0]?.[0]).toBe('field-la5/enemy_la5_icebound_huskarl_strike');
    directions.push(Math.sign(Math.cos(blade.angle)));
    if (directions.length < 2) continue;
    ready = true;
    const count = parts.length;
    paint(blade, sink);
    expect(parts).toHaveLength(count);
    expect(pictures.filter(p => p[0] === GLAIVE_FRAME).map(p => [p[1], p[2]]))
      .toEqual([[parts[0]![1], parts[0]![2]]]);
    break;
  }
  expect(directions).toEqual([1, -1]);
});
