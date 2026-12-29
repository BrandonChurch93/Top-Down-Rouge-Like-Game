import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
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
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  let ready = false;
  const paint = weaponLines(key => key === GLAIVE_FRAME && !ready ? null : frames[key])
    .find(line => line.look === GLAIVE_LOOK)!.painter;
  const directions: number[] = [];
  for (let n = 0; n < sim.ctx.ticks(2); n++) {
    const { events } = sim.step([]);
    scene.tick(sim.state, events);
    if (!events.some(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === GLAIVE_LOOK)) continue;
    const blade = scene.list(sim.state, 1).find(i => i.kind === 'shape' && i.look === GLAIVE_LOOK)!;
    const pictures: Parameters<WorldSink['picture']>[] = [];
    const sink = { now: sim.state.clock.tick, add() {},
      picture(...p: Parameters<WorldSink['picture']>) { pictures.push(p); } };
    paint(blade, sink);
    const haft = pictures.find(p => p[0] === 'fx-javelin/javelin')!;
    expect(haft).toBeDefined();
    directions.push(Math.sign(Math.cos(blade.angle)));
    if (directions.length < 2) continue;
    ready = true;
    pictures.length = 0;
    paint(blade, sink);
    expect(pictures.some(p => p[0] === 'fx-javelin/javelin' || p[0] === 'fx-knife/knife')).toBe(false);
    expect(pictures.filter(p => p[0] === GLAIVE_FRAME).map(p => [p[1], p[2]]))
      .toEqual([[haft[1], haft[2]]]);
    break;
  }
  expect(directions).toEqual([1, -1]);
});

it('throws and catches a newly acquired LA1.1 glaive with only the resident common sheet', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA1.1', firstRun: false,
    poolUnlocks: [GLAIVE_LOOK] }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  ctx.modules.cards.grant(state, ctx, GLAIVE_LOOK);
  ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_camp_looter', form: 'regular',
    pos: { x: 3.6, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]?.sheet === 0 ? frames[key] : null)
    .find(line => line.look === GLAIVE_LOOK)!.painter;
  const scene = new SceneModel();
  const seen = new Set<string>();
  for (let n = 0; n < ctx.ticks(2); n++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    const caught = events.some(e => e.type === 'weaponFired' && e.weapon === GLAIVE_LOOK && e.beat === 'catch');
    const blade = scene.list(state, 1).find(i => i.kind === 'shape' && i.look === GLAIVE_LOOK);
    if (!blade) continue;
    const pictures: Parameters<WorldSink['picture']>[] = [];
    paint(blade, { now: state.clock.tick, add() {}, picture(...p) { pictures.push(p); } });
    const visible = pictures.filter(p => p[7] > 0).map(p => p[0]);
    expect(visible).toContain('fx-knife/knife');
    expect(visible).toContain('fx-javelin/javelin');
    if (caught) {
      expect(blade.state).toBe('catch');
      const haft = pictures.find(p => p[0] === 'fx-javelin/javelin')!;
      expect(Math.abs(haft[1] - state.rider.pos.x)).toBeLessThan(.4);
      seen.add('catch');
      break;
    }
    if (blade.size2 > 0 && blade.x > 1) seen.add(Math.cos(blade.angle) > 0 ? 'out' : 'back');
  }
  expect(seen).toEqual(new Set(['out', 'back', 'catch']));
});
