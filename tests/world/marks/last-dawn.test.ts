import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { resumeSim, STEER_GRID, ticksOf } from '../../../src/sim';
import { lordOwn } from '../../../src/sim/boss/lords';
import { hazard, strikesNow } from '../../../src/world/marks/paint';
import { made } from '../../sim/weapons/made_loop';
import { inPart, recorder } from './raster';

it('resumes the locked Marble pairs and turned cross on their actual damage beats', () => {
  const run = made('LA8.10', null);
  const { modules } = run;
  let sim = run.sim;
  sim.state.due.bossWarning = sim.ctx.data.level('LA8.10').fights.findIndex(f => f.row.lord);
  modules.boss.warning(sim.state, sim.ctx);
  function lock(card: string, phase: number) {
    for (let i = 0; i < 1500; i++) {
      sim.step([]);
      const f = sim.state.boss;
      if (f?.stage !== 'fight') continue;
      const own = lordOwn(f);
      const boss = sim.state.enemies.find(e => e.id === f.enemyId)!;
      if (own.phase < phase && boss.targetable)
        modules.enemies.damage(sim.state, sim.ctx, { enemyId: boss.id, amount: boss.maxHp, weapon: 'longbow', crit: false });
      if (own.card === card && own.step === 'tell') return own.until;
    }
    throw new Error('missing ' + card);
  }
  function advance(to: number, ride = false) {
    while (sim.state.clock.tick < to) {
      const before = sim.state.clock.tick;
      const report = sim.step(ride ? [{ type: 'steer', x: STEER_GRID, y: 0 }] : []);
      expect(report.events.some(e => e.type === 'riderHit')).toBe(false);
      expect(sim.state.clock.tick).toBeGreaterThan(before);
    }
  }
  function marks() {
    const model = new SceneModel();
    model.tick(sim.state, []);
    const items = model.list(sim.state, 0).filter(i => i.kind === 'hazard' && i.lordMark && !i.line && !i.edges);
    const { sink, parts } = recorder(1 / 96, sim.state.clock.tick);
    for (const item of items) hazard(item, sink);
    const { x, y } = sim.state.rider.pos;
    expect(parts.length).toBeGreaterThan(0);
    expect(parts.some(p => inPart(p, x, y))).toBe(false);
    return items;
  }
  function restore() {
    sim.step([{ type: 'pause' }]);
    const before = marks().map(({ id, x, y, angle, form, t, strikeBeat }) => ({ id, x, y, angle, form, t, strikeBeat }));
    sim = resumeSim(JSON.parse(JSON.stringify(sim.saved())), modules);
    expect(marks()).toMatchObject(before);
    sim.step([{ type: 'resume' }]);
  }
  const stamp = lock('R4', 2);
  const pivot = stamp + ticksOf(.65), second = stamp + ticksOf(.78);
  advance(stamp - 12, true);
  restore();
  expect(marks().every(i => i.t > 0 && i.t < 1)).toBe(true);
  advance(stamp);
  const board = marks();
  expect(board).toHaveLength(4);
  expect(board.filter(i => i.form === 'live').map(i => i.strikeBeat)).toEqual([1, 1]);
  expect(board.filter(i => i.strikeBeat === 1).map(i => i.endAt)).toEqual([pivot, pivot]);
  advance(pivot);
  restore();
  const waiting = marks();
  expect(waiting).toHaveLength(2);
  expect(waiting.every(i => i.strikeBeat === 2 && i.form === 'tell' && i.t > 0 && i.t < 1)).toBe(true);
  advance(second);
  const raised = marks();
  expect(raised.map(i => i.id)).toEqual(waiting.map(i => i.id));
  expect(raised.every(i => strikesNow(i, recorder(0, second).sink))).toBe(true);

  const ignition = lock('R2', 3) + ticksOf(.25);
  advance(ignition - 2);
  restore();
  const rays = marks();
  expect(rays).toHaveLength(4);
  expect(rays.every(i => i.form === 'tell' && i.t < 1)).toBe(true);
  advance(ignition);
  const lit = marks();
  expect(lit.map(i => i.id)).toEqual(rays.map(i => i.id));
  expect(lit.every(i => strikesNow(i, recorder(0, ignition).sink) && !i.liveBox)).toBe(true);
});
