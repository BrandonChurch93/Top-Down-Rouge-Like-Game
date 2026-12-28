import { expect, it } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { diveBendLA6 } from '../../../src/world/bodies/dive-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function flight(form: 'regular' | 'helper' = 'regular') {
  const bed = makeBed();
  const p = bed.state.rider.pos;
  const range = (num('Dive, Flier', 'rangeFrom_L') + num('Dive, Flier', 'range_L'))/2;
  const e = bed.put(bodyId(bed.data, 'LA6', 'Ash Drake'), form, { x: p.x - range, y: p.y });
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const ring = bed.state.hazards.find(h => h.ownerId === e.id)!;
  function bend(sign = 1, tough = false, flags = 0, fieldRecruit = form === 'helper') {
    const act = e.act!;
    const look = 'enemy_la6_ash_drake';
    const actor = item('enemy', { look, form: e.form, fieldRecruit, y: e.pos.y, flags, state: act.state, card: act.card,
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

it('reserves free wingbeats for field Drakes and ordinary recruits', () => {
  const look = 'enemy_la6_ash_drake';
  const draw = (form: string, fieldRecruit = false, flags = 0) =>
    diveBendLA6(item('enemy', { look, form, fieldRecruit, flags }), recorder(0, 8).sink,
      'field-la6/' + look + '_stride', 0, 0, 192, 107, 0);
  const regular = draw('regular');
  expect(regular).toBeDefined();
  expect(draw('elite')).toEqual(regular);
  for (const form of ['helper', 'event']) {
    expect(draw(form)).toBeUndefined();
    expect(draw(form, true)).toEqual(regular);
    expect(draw(form, true, FLAG.untargetable)).toBeUndefined();
  }
  expect(draw('child', true)).toBeUndefined();
});

it('keeps a called Drake diving through untargetable descent until the live ring', () => {
  const { bed, e, ring, bend } = flight('helper');
  const hidden = () => bend(1, false, FLAG.untargetable);
  bed.step(Math.floor((e.act!.until - bed.state.clock.tick)/3));
  expect(bend()!.dy).toBeLessThan(-.2);
  expect(hidden()).toBeUndefined();
  bed.step(ring.liveAt - 1 - bed.state.clock.tick);
  expect(hidden()!.dy).toBeGreaterThan(.4);
  expect(hidden()).toEqual(bend());
  expect(bend(1, false, FLAG.untargetable, false)).toBeUndefined();
  for (const stop of [FLAG.leaving, FLAG.stunned, FLAG.reduceMotion])
    expect(bend(1, false, FLAG.untargetable | stop)).toBeUndefined();
  bed.step();
  expect(ring.phase).toBe('live');
  expect(bend()!.dy).toBeLessThan(0);
  expect(hidden()).toBeUndefined();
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
