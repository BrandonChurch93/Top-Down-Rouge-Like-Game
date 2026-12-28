import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { diveBendLA8 } from '../../../src/world/bodies/dive-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function sentinel(tough = false) {
  const bed = makeBed(undefined, undefined, tough ? 'LA8.6' : 'LA8.4');
  const rider = bed.state.rider.pos;
  const mid = (num('Dive, Flier', 'range_L') + num('Dive, Flier', 'rangeFrom_L'))/2;
  const e = bed.put(bodyId(bed.data, 'LA8', 'Winged Sentinel'), 'regular', { x: rider.x-mid, y: rider.y });
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  expect(e.act).toMatchObject({ state: 'tell', card: 'Dive, Flier' });
  const ring = bed.state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
  const draw = (flags = 0, face = 1, fraction = 0) => {
    const act = e.act!;
    const body = item('enemy', { card: act.card, state: act.state, stateSince: act.since, until: act.until,
      angle: Math.atan2(act.dir.y, act.dir.x), y: e.pos.y, pose: e.pose, flags });
    const key = (tough ? 'field-la8-tough/' : 'field-la8/') + 'enemy_la8_winged_sentinel_' +
      (act.state === 'tell' ? 'tell' : 'strike');
    const { sink } = recorder(0, bed.state.clock.tick+fraction);
    return diveBendLA8(body, sink, key, e.pos.x, e.pos.y-(e.pose === 'air' ? .42 : 0), face*192/129, 1, 0);
  };
  return { bed, e, ring, draw };
}

it('banks above the fixed spear, descends to the real live tick and plants the point', () => {
  const { bed, e, ring, draw } = sentinel();
  const start = e.act!.until;
  bed.step(Math.floor((start-bed.state.clock.tick)/2));
  const bank = draw()!;
  expect(bank.dy).toBeLessThan(0);
  expect(bendWeight(bank, 0)).toBe(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  bed.step(start-bed.state.clock.tick);
  expect(e.act?.state).toBe('strike');
  expect(bendWeight(draw()!, 0)).toBe(0);
  bed.step(ring.liveAt-bed.state.clock.tick-1);
  expect(e.pose).toBe('air');
  const last = draw(0, 1, .999)!;
  expect(last.dy*bendWeight(last, 0)).toBeCloseTo(.42, 3);
  bed.step();
  expect(e.pose).not.toBe('air');
  expect(bendWeight(draw()!, 0)).toBe(0);
  expect(draw()!.dy).toBeGreaterThan(0);
});

it('drops the tough-cut bend as soon as root cancels descent despite the lingering strike cut', () => {
  const { bed, e, draw } = sentinel(true);
  bed.step(e.act!.until-bed.state.clock.tick);
  expect(draw(0, -1)).toBeDefined();
  sharedStatus(e).rootUntil = bed.state.clock.tick+3;
  bed.step();
  expect(e.act?.state).toBe('recover');
  expect(draw(0, -1)).toBeUndefined();
});
