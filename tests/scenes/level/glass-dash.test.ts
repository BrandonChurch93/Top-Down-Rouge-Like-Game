import { it, expect } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { ricochetOwn } from '../../../src/sim/boss/marksman-la5';
import { FLAG } from '../../../src/world/sheets/words';

it('keeps Frostbow shards on the warned path as the rider crosses the ring', () => {
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: 'LA5.1' }, 20261202, 'computer', buildModules());
  const { state } = sim;
  const scene = new SceneModel();
  state.due.bossWarning = 1;
  let staged = false, crossing = false, opening = 0;
  const told = new Map<number, number>(), finished = new Set<number>();
  for (let i = 0; i < 550; i++) {
    const { events } = sim.step(crossing ? [{ type: 'steer', x: -1000, y: 0 }] : []);
    scene.tick(state, events);
    const fight = state.boss;
    if (fight?.stage !== 'fight' || !fight.ring) continue;
    const body = state.enemies.find(e => e.id === fight.enemyId)!;
    const own = marksmanOwn(fight), ring = fight.ring;
    if (!staged) {
      // Bait the first Rime Bead out toward the right wall, then ride left.
      body.pos = { x: ring.x + ring.r - 1.05, y: ring.y };
      body.prev = { ...body.pos };
      state.rider.pos = { x: ring.x + ring.r - .5, y: ring.y - .4 };
      state.rider.prev = { ...state.rider.pos };
      staged = true;
    }
    if (own.phase === 'tell') crossing = true;
    const shards = ricochetOwn(fight).shards;
    if (!shards.length && !opening) continue;
    const rows = scene.list(state, 1), tick = state.clock.tick;
    for (const s of shards) {
      if (s.pair !== 0) continue;
      if (tick === s.asked) {
        const line = rows.find(r => r.kind === 'hazard' && r.id === s.hazard)!;
        told.set(s.hazard, Math.atan2(line.y2 - line.y, line.x2 - line.x));
      }
      if (tick < s.liveAt) continue;
      const shot = rows.find(r => r.kind === 'shot' && r.id === s.hazard)!;
      expect(shot.angle).toBeCloseTo(told.get(s.hazard)!, 8);
      const p = (tick - s.liveAt + 1) / (s.endAt - s.liveAt);
      expect(shot.x).toBeCloseTo(s.x0 + p * (s.x1 - s.x0), 8);
      expect(shot.y).toBeCloseTo(s.y0 + p * (s.y1 - s.y0), 8);
      if (tick + 1 === s.endAt) finished.add(s.hazard);
    }
    const actor = rows.find(r => r.look === 'enemy_la5_frostbow_draugr')!;
    expect(Boolean(actor.flags & FLAG.open)).toBe(fight.open);
    if (fight.open && !opening) {
      expect(state.rider.pos.x).toBeLessThan(ring.x);
      expect(shards.some(s => s.struck)).toBe(true);
      expect(actor.state).toBe('beat');
      opening = tick;
    }
    if (opening && !fight.open) {
      expect(tick - opening).toBe(sim.ctx.ticks(sim.ctx.data.number('frostbow.rebound_stun_s')));
      expect(finished.size).toBe(2);
      return;
    }
  }
  throw Error('No completed string-mend opening');
});
