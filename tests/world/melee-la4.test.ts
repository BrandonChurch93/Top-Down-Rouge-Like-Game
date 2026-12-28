import { expect, it } from 'vitest';
import { sharedStatus } from '../../src/sim/contract/index';
import { bodyId } from '../../src/sim/enemies/index';
import { meleeBendLA4 } from '../../src/world/bodies/melee-la4';
import { FLAG } from '../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';
import { item, recorder } from './marks/raster';

it('rears the Hook, coils the Cut-in and stops driving immediately on a rooted dash', () => {
  for (const jackal of [false, true]) {
    const bed = makeBed(undefined, VIEW_OF_ONE, 'LA4.1');
    const rider = bed.state.rider.pos;
    const body = bodyId(bed.data, 'LA4', jackal ? 'Jackal Raider' : 'Sand Skitterer');
    const e = bed.put(body, 'regular', { x: rider.x - (jackal ? 1.15 : .76), y: rider.y });
    for (let n = 0; n < bed.ctx.ticks(8) && !e.act; n++) bed.step();
    const tell = e.act!;
    expect(tell?.state).toBe('tell');
    const bend = (flags = 0, tough = false) => {
      const a = e.act!, now = bed.state.clock.tick;
      const look = jackal ? 'enemy_la4_jackal_raider' : 'enemy_la4_sand_skitterer';
      const row = item('enemy', { look, form: 'regular', flags, state: a.state, stateSince: a.since,
        card: a.card, until: a.until, angle: Math.atan2(a.dir.y, a.dir.x) });
      const suffix = a.state === 'tell' ? '_tell' : a.state === 'recover' && now - a.since >= 6 ? '' : '_strike';
      return meleeBendLA4(row, recorder(0, now).sink,
        (tough ? 'field-la4-tough/' : 'field-la4/') + look + suffix, 0, 0, 1, 1, 0);
    };
    rider.x -= 3;
    bed.step(tell.until - bed.state.clock.tick - 1);
    const load = bend()!;
    expect(load.dx).toBeLessThan(0);
    expect(load.dy * (jackal ? 1 : -1)).toBeGreaterThan(0);
    expect(bend(FLAG.reduceMotion)).toBeUndefined();
    expect(bend(FLAG.stunned)).toBeUndefined();
    bed.step();
    expect(e.act!.state).toBe('strike');
    expect(e.act!.dir).toEqual(tell.dir);
    const hit = bend(0, true)!;
    expect(hit.dx).toBeGreaterThan(0);
    expect(hit.from).toBeLessThan(0);
    if (jackal) {
      sharedStatus(e).rootUntil = e.act!.until + 1;
      e.slowMult = 0;
      bed.step();
    } else {
      expect(hit.to).toBeGreaterThan(load.to);
      bed.step(e.act!.until - bed.state.clock.tick);
    }
    expect(e.act!.state).toBe('recover');
    expect(bend()!.dx).toBeLessThanOrEqual(0);
    bed.step(e.act!.until - bed.state.clock.tick - 1);
    expect(Math.abs(bend()!.dy)).toBeLessThan(.01);
  }
});
