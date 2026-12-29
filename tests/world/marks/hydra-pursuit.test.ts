import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { fightOf } from '../../sim/boss/role-helpers';
import { StandRider } from '../../sim/integration/bed';
import { hazard } from '../../../src/world/marks/paint';
import { inPart, recorder } from './raster';

it('frees the ground behind each Three-Neck Pursuit glob above Censer smoke', () => {
  const { level, fight } = fightOf('Marksman', false, 3);
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [{ item: 'censer', rank: 1, form: 'base', since: 0, own: {} }];
  ctx.modules.weapons.rebuild(state, ctx);
  const scene = new SceneModel(), rider = new StandRider();
  state.fightsDone = Array.from({ length: fight }, (_, i) => i);
  state.clock.wave = ctx.ticks(ctx.data.level(level).fights[fight]!.atS) - 1;
  for (let i = 0; i < ctx.ticks(12); i++) {
    scene.tick(state, sim.step(rider.inputs(state)).events);
    const first = state.hazards.find(h => h.card === 'M2');
    const line = first?.mark?.shape;
    if (!first || line?.kind !== 'capsule' || first.liveAt - state.clock.tick !== 13) continue;
    // Step sideways after lock, leaving the first glob's track inside the smoke.
    const a = Math.atan2(line.y1 - line.y0, line.x1 - line.x0);
    const x = Math.round(-1000 * Math.sin(a)), y = Math.round(1000 * Math.cos(a));
    const passed = { ...state.rider.pos }, hp = state.rider.hp;
    while (state.clock.tick < first.endAt - 1) {
      const move = state.clock.tick < first.liveAt;
      scene.tick(state, sim.step([{ type: 'steer', x: move ? x : 0, y: move ? y : 0 }]).events);
    }
    expect(state.rider.hp).toBe(hp);
    const rows = scene.list(state, 0);
    const smoke = rows.find(r => r.look === 'censer')!;
    expect(Math.hypot(smoke.x - passed.x, smoke.y - passed.y)).toBeLessThan(smoke.size);
    const edge = rows.find(r => r.kind === 'hazard' && r.id === first.id && r.edges)!;
    expect(rows.indexOf(edge)).toBeGreaterThan(rows.indexOf(smoke));
    expect(rows.some(r => r.card === 'M2' && r.form === 'tell' && r.edges)).toBe(true);
    const shot = rows.find(r => r.kind === 'shot' && r.id === first.id)!;
    expect(edge.x).toBeCloseTo(shot.x);
    expect(edge.y).toBeCloseTo(shot.y);
    expect(edge.x2).toBeCloseTo(line.x1);
    expect(edge.y2).toBeCloseTo(line.y1);
    const { sink, parts } = recorder(.01, state.clock.tick);
    hazard(rows.find(r => r.kind === 'hazard' && r.id === first.id && !r.line && !r.edges)!, sink);
    expect(parts.some(p => inPart(p, passed.x, passed.y))).toBe(false);
    expect(parts.some(p => inPart(p, shot.x, shot.y))).toBe(true);
    scene.tick(state, sim.step([]).events);
    expect(scene.list(state, 0).some(r => (r.kind === 'shot' || r.kind === 'hazard') && r.id === first.id)).toBe(false);
    return;
  }
  throw new Error('No pursuit');
});
