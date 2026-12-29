import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { hazard, strikesNow } from '../../../src/world/marks/paint';
import { steerTo } from '../../sim/boss/can-do-ride';
import { inPart, recorder } from './raster';

it('rides across the locked Mire Breath line while the second ring keeps filling through the lull', () => {
  const level = 'LA3.10';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, -1).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights.at(-1)!.atS) - 1;
  let x = 0, y = 0, lock = -1, hit = -1, hp = 0;
  for (let i = 0; i < 1200; i++) {
    scene.tick(state, sim.step(steerTo(x, y)).events);
    const f = state.boss, now = state.clock.tick, p = state.rider.pos;
    if (f?.stage !== 'fight') continue;
    const rows = scene.list(state, 0).filter(q => q.kind === 'hazard' && q.card === 'B3' && !q.edges && !q.line);
    const near = rows.find(q => q.strikeBeat === 1), far = rows.find(q => q.strikeBeat === 2);
    if (lock < 0) {
      if (!near) {
        x = f.ring!.x + 2 * Math.cos(now * .03) - p.x;
        y = f.ring!.y + 2 * Math.sin(now * .03) - p.y;
        continue;
      }
      expect(far).toBeDefined();
      lock = now;
      hit = near.liveAt!;
      hp = state.rider.hp;
      x = near.y - far!.y;
      y = far!.x - near.x;
    }
    const t = now - hit;
    if (t === ctx.ticks(.65)) {
      expect(rows).toHaveLength(0);
      expect(state.rider.hp).toBe(hp);
      return;
    }
    expect(near?.form).toBe(t < 0 ? 'tell' : t < ctx.ticks(.25) ? 'live' : undefined);
    expect(far?.form).toBe(t < ctx.ticks(.4) ? 'tell' : 'live');
    if (t === 0) expect(far!.t).toBeCloseTo((hit - lock) / (hit - lock + ctx.ticks(.4)));
    for (const row of rows) {
      const { sink, parts } = recorder(.01, now);
      hazard(row, sink);
      if (t >= 0) expect(parts.some(q => inPart(q, p.x, p.y))).toBe(false);
      if (row.form !== 'live') continue;
      const start = row === near ? 0 : ctx.ticks(.4);
      expect(row.liveAt).toBe(now - t + start);
      expect(row.endAt).toBe(now - t + start + ctx.ticks(.25));
      if (t === start) expect(strikesNow(row, sink)).toBe(true);
    }
  }
  throw Error('Missing paired breath');
});
