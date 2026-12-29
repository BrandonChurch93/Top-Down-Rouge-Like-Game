import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { FEEDING_REACH } from '../../src/sim/boss/skylord-la3';
import { queenCounter } from '../../src/world/queen-counter';
import { vulnerableLA3 } from '../../src/world/bodies/vulnerable-la3';
import { feedingReach } from '../../src/world/feeding-reach';
import { steerTo } from '../sim/boss/can-do-ride';
import { fightOf } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it('keeps the Queen facing her locked thrust as she lands and spills across the empty cone', () => {
  const { level, fight } = fightOf('Skylord', false, 3);
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, fight).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[fight]!.atS) - 1;
  let x = 0, y = 0, side = 0, dive = 0, landed = false;
  for (let i = 0; i < 2600; i++) {
    scene.tick(state, sim.step(steerTo(x, y)).events);
    const f = state.boss, now = state.clock.tick;
    if (f?.stage !== 'fight') continue;
    const own = skylordOwn(f), beat = own.inter, r = state.rider.pos;
    const body = scene.list(state, 0).find(q => q.kind === 'enemy' && q.id === f.enemyId);
    if (!body) continue;
    if (body.state === 'strike' && body.card === 'S1') {
      dive = Math.sign(own.lane.x1 - own.lane.x0);
      expect(body.facing).toBe(dive);
    }
    if (body.state === 'perch' && dive) {
      expect(body.facing).toBe(dive);
      landed = true;
    }
    if (beat?.name !== FEEDING_REACH) {
      x = f.ring!.x + 3*Math.cos(now*.021)-r.x;
      y = f.ring!.y + 3*Math.sin(now*.021)-r.y;
      continue;
    }
    if (!side) side = Math.sign(Math.cos(own.aim));
    x = body.x - .9*side-r.x;
    y = body.y + 4.2*Math.sign(Math.sin(own.aim))-r.y;
    expect(body.facing).toBe(side);
    if (beat.part !== 'stand') continue;
    expect(landed && f.open).toBe(true);
    expect(Math.sign(r.x - body.x)).toBe(-side);
    const { sink, parts } = recorder(.01, now);
    feedingReach(state, sink);
    expect(parts).toHaveLength(0);
    queenCounter(state, sink);
    expect(parts.length).toBeGreaterThan(0);
    if (now === own.from) continue;
    const pose = vulnerableLA3(body, sink, 'field-la3/' + body.look + '_open', 0, 0, side, 1, 0);
    expect(pose!.dy).toBeLessThan(0);
    return;
  }
  throw Error('No starved pulse');
});
