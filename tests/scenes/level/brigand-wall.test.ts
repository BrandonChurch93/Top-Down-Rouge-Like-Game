import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart, levelId, STEER_GRID } from '../../../src/sim/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { solidCapsule } from '../../../src/sim/contract/index';
import { PAINTED, shotPainter } from '../../../src/world/effects/shots';

it('keeps the veteran Brigand’s painted quarrel inside the wall after a dodge', () => {
  const sim = createSim({ ...firstRideStart(), level: levelId({ land: 1, level: 6 }), firstRun: false }, 1, 'computer', buildModules());
  const { state, modules, ctx } = sim;
  const wall = -.65;
  state.field.barriers = [{ id: -1, class: 'barrier', shape: solidCapsule(wall - .25, 0, 4, .5, Math.PI / 2),
    owner: 'enemies', stopsShots: true, until: ctx.ticks(6) }];
  const shooter = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_brigand_crossbowman', form: 'regular',
    tougher: true, pos: { x: 3.4, y: 0 }, hp: 100, hpMult: 1, slot: -1 });
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = shotPainter(k => frames[k]);
  let released = false;
  for (let i = 0; i < ctx.ticks(6); i++) {
    const { events } = sim.step(released ? [{ type: 'steer', x: 0, y: STEER_GRID }] : []);
    scene.tick(state, events);
    const h = state.hazards.find(q => q.ownerId === shooter.id && q.attack === 'Single Bolt' && q.phase === 'live');
    if (h?.shape.kind !== 'capsule') continue;
    const shot = scene.list(state, 1).find(q => q.kind === 'shot' && q.id === h.id)!;
    expect(shot.by).toBe(shooter.body);
    expect([shot.x, shot.y]).toEqual([h.shape.x1, h.shape.y1]);
    let tip = Infinity;
    paint(shot, { now: state.clock.tick, add() {}, picture(key, x, _y, w, _h, angle, _t, _a, ax) {
      if (key === PAINTED) tip = x + Math.cos(angle) * w * (1 - (ax ?? .5));
    } });
    expect(Number.isFinite(tip)).toBe(true);
    if (!released) expect(tip).toBeLessThan(shooter.pos.x - .35);
    released = true;
    expect(tip).toBeGreaterThanOrEqual(wall - 1e-6);
    if (!h.own['stopped']) continue;
    expect(h.shape.x1 - h.shape.r).toBeCloseTo(wall);
    expect(tip).toBeCloseTo(wall);
    sim.step([]);
    expect(state.hazards.some(q => q.id === h.id && q.phase === 'live')).toBe(false);
    return;
  }
  throw Error('No wall stop');
});
