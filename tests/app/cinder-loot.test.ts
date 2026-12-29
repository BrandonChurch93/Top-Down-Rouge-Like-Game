import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, ticksOf } from '../../src/sim/index';
import { STEER_GRID, type Hazard } from '../../src/sim/contract/index';
import { bodyId } from '../../src/sim/enemies/index';
import { PULSE } from '../../src/sim/enemies/landrule';
import { hazard } from '../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../world/marks/raster';
import { makeCore, SEED } from './helpers';

it.each([true, false])('keeps Cinder Fall over a loose gem until spent (collect on impact: %s)', collect => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const scene = new SceneModel();
  let pulse: Hazard | undefined;
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire(s, ctx) {
      if (pulse || s.clock.tick < ticksOf(1)) return;
      const pos = { x: s.rider.pos.x + 2.5, y: s.rider.pos.y };
      const dog = m.enemies.spawn(s, ctx, { body: bodyId(ctx.data, 'LA6', 'Hellhound'),
        form: 'regular', pos, hpMult: 1, hp: null, slot: -1 });
      m.enemies.kill(s, ctx, dog.id, null);
      pulse = s.hazards.find(h => h.own['hand'] === PULSE);
    } } };
  });
  core.rideAt('LA6.1');
  const s = core.state()!;
  let hits = 0;
  core.onStep = (state, events) => {
    scene.tick(state, events);
    for (const e of events) if (e.type === 'riderHit' && e.attack === pulse?.attack) hits++;
  };
  // End first-steer protection before the drop.
  core.steer(0, STEER_GRID);
  expect(core.step()).toBe(true);
  core.steer(0, 0);
  for (let i = 0; i < ticksOf(2) && !pulse; i++) expect(core.step()).toBe(true);
  const h = pulse!;
  while (s.clock.tick < h.liveAt - 1) expect(core.step()).toBe(true);
  if (h.shape.kind !== 'circle') throw new Error('missing pulse');
  const { x, y } = h.shape;
  const gem = s.field.gems.find(g => Math.hypot(g.pos.x - x, g.pos.y - y) < .1)!;
  const foreground = () => {
    const rows = scene.list(s, 0);
    const coal: string[] = [];
    const { sink } = recorder(.026, s.clock.tick);
    sink.riderBox = sink.coverBox = sink.laidBox = () => null;
    sink.picture = key => coal.push(key);
    const edge = rows.findIndex(row => row.id === h.id && row.kind === 'hazard' && row.edges);
    if (edge >= 0) hazard(rows[edge]!, sink);
    return { coal, edge, loot: rows.findIndex(row => row.kind === 'gem' && row.id === gem.id) };
  };
  expect(foreground().loot).toBeGreaterThanOrEqual(0);
  if (collect) Object.assign(s.rider.pos, { x, y });
  while (s.clock.tick < h.endAt) {
    expect(core.step()).toBe(true);
    const frame = foreground();
    if (collect || s.clock.tick >= h.endAt) expect(frame.coal).toEqual([]);
    else {
      expect(frame.edge).toBeGreaterThan(frame.loot);
      expect(frame.coal).toEqual(Array(3).fill('fx-cinder/cinder'));
    }
  }
  Object.assign(s.rider.pos, { x, y });
  expect(core.step()).toBe(true);
  expect(foreground().coal).toEqual([]);
  expect(hits).toBe(collect ? 1 : 0);
  expect(s.field.gems.some(g => g.id === gem.id)).toBe(false);
});
