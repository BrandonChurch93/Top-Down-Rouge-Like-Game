import { expect, it } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { diveBendLA6 } from '../../../src/world/bodies/dive-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function flight() {
  const bed = makeBed();
  const p = bed.state.rider.pos;
  const range = (num('Dive, Flier', 'rangeFrom_L') + num('Dive, Flier', 'range_L'))/2;
  const e = bed.put(bodyId(bed.data, 'LA6', 'Ash Drake'), 'regular', { x: p.x - range, y: p.y });
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const ring = bed.state.hazards.find(h => h.ownerId === e.id)!;
  function bend(sign = 1, tough = false, flags = 0) {
    const act = e.act!;
    const look = 'enemy_la6_ash_drake';
    const actor = item('enemy', { look, y: e.pos.y, flags, state: act.state, card: act.card,
      stateSince: act.since, until: act.until, angle: Math.atan2(act.dir.y, act.dir.x) });
    const key = (tough ? 'field-la6-tough/' : 'field-la6/') + look + (act.state === 'tell' ? '_tell' : '_strike');
    const { sink } = recorder(0, bed.state.clock.tick);
    return diveBendLA6(actor, sink, key, e.pos.x, e.pos.y - (e.pose === 'air' ? .54 : 0), sign*1.8, 1, 0);
  }
  return { bed, e, ring, bend };
}

it('banks both wing cuts, spends the air lift before the live disk and pins the feet at touchdown', () => {
  const { bed, e, ring, bend } = flight();
  const duration = e.act!.until - bed.state.clock.tick;
  bed.step(Math.floor(duration/3));
  expect(bend()!.dy).toBeLessThan(-.2);
  bed.step(Math.floor(duration/3));
  expect(bend()!.dx).toBeLessThan(0);
  expect(bend(-1, true)!.dx).toBeCloseTo(-bend()!.dx);
  expect(bend(1, false, FLAG.reduceMotion)).toBeUndefined();
  bed.step(ring.liveAt - 1 - bed.state.clock.tick);
  expect(e.pose).toBe('air');
  expect(bend()!.dy).toBeGreaterThan(.4);
  bed.step();
  expect(ring.phase).toBe('live');
  expect(e.pose).not.toBe('air');
  const hit = bend()!;
  expect(hit.to).toBeLessThan(hit.from);
  expect(hit.from).toBeLessThan(0);
  expect(hit.dy).toBeLessThan(0);
});

it('stops immediately when root cancels descent even if the release still uses the strike cut', () => {
  const { bed, e, ring, bend } = flight();
  bed.step(e.act!.until - bed.state.clock.tick + 1);
  expect(bend()).toBeDefined();
  sharedStatus(e).rootUntil = ring.liveAt + 1;
  bed.step();
  expect(e.act!.state).toBe('recover');
  expect(bend()).toBeUndefined();
});
