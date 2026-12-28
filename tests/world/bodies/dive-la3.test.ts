import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { diveBendLA3 } from '../../../src/world/bodies/dive-la3';
import { wingBeat } from '../../../src/world/bodies/wing-clock';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it.each([false, true])('beats only the upper wing in free orbit before and after Dive (tough: %s)', tough => {
  const bed = makeBed(undefined, undefined, tough ? 'LA3.6' : 'LA3.4');
  const r = bed.state.rider.pos, model = new SceneModel();
  const e = bed.put(bodyId(bed.data, 'LA3', 'Plague Mosquito'), 'regular', { x: r.x - 5, y: r.y });
  const base = (tough ? 'field-la3-tough/' : 'field-la3/') + e.body;
  const before: number[] = [], after: number[] = [];
  let diving = false;
  for (let i = 0; i < bed.ctx.ticks(4) && after.length < bed.ctx.ticks(1); i++) {
    bed.step();
    model.tick(bed.state, []);
    const frame = model.list(bed.state, 0).find(q => q.kind === 'enemy' && q.id === e.id)!;
    if (frame.card) {
      diving = true;
      continue;
    }
    const sink = recorder(0, bed.state.clock.tick).sink;
    const key = wingBeat(frame, bed.state.clock.tick).cycle < .5 ? base + '_stride' : base;
    const bend = diveBendLA3(frame, sink, key, 0, 0, tough ? -1 : 1, 1, 0)!;
    expect(bendWeight(bend, -.65)).toBe(0);
    expect(bendWeight(bend, -.48)).toBe(0);
    expect(bendWeight(bend, -.15)).toBe(0);
    (diving ? after : before).push(bend.dy * bendWeight(bend, bend.to));
    expect(diveBendLA3({ ...frame, flags: FLAG.stunned }, sink, key, 0, 0, 1, 1, 0)).toBeUndefined();
  }
  for (const samples of [before, after]) {
    expect(Math.min(...samples)).toBeLessThan(-.04);
    expect(Math.max(...samples)).toBeGreaterThan(.04);
  }
});

it('banks once on entry, then keeps the idle wings beating on both real cuts', () => {
  const look = 'enemy_la3_plague_mosquito';
  const still = item('enemy', { form: 'regular', look, since: 0, speed: 0 });
  const seen = new Set<string>();
  const tips: number[] = [];
  for (let now = 0; now < 120; ++now) {
    const { cycle, arrival } = wingBeat(still, now);
    const key = 'field-la3/' + look + (cycle < .5 ? '_stride' : '');
    const sink = recorder(0, now).sink;
    const bend = diveBendLA3(still, sink, key, 0, 0, 192, 174, 0)!;
    expect(bendWeight(bend, -114)).toBe(0);
    expect(bend.to).toBeCloseTo(cycle < .5 ? -149 : -171);
    if (arrival === 0) expect(bend.dx).toBeGreaterThan(12);
    if (arrival === 1) {
      seen.add(key);
      tips.push(bend.to + bend.dy);
    }
  }
  expect(seen.size).toBe(2);
  expect(Math.max(...tips) - Math.min(...tips)).toBeGreaterThan(35);
});

function cast(tough: boolean) {
  const bed = makeBed(undefined, undefined, tough ? 'LA3.6' : 'LA3.4');
  const rider = bed.state.rider.pos;
  const face = tough ? -1 : 1;
  const e = bed.put(bodyId(bed.data, 'LA3', 'Plague Mosquito'), 'regular', { x: rider.x - face*2.5, y: rider.y });
  for (let i = 0; !e.act && i < bed.ctx.ticks(4); i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const ring = bed.state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
  const draw = (flags = 0) => {
    const a = e.act!;
    const picture = item('enemy', { form: e.form, look: e.body, state: a.state, stateSince: a.since,
      until: a.until, card: a.card, angle: Math.atan2(a.dir.y, a.dir.x), flags });
    const key = 'field-la3' + (tough ? '-tough/' : '/') + e.body + (a.state === 'tell' ? '_tell' : '_strike');
    return diveBendLA3(picture, recorder(0, bed.state.clock.tick).sink, key, 0, 0, face, 1, 0);
  };
  return { bed, e, face, ring, draw };
}

it.each([false, true])('keeps the painted needle airborne until the actual Dive landing tick (tough: %s)', tough => {
  const { bed, e, face, ring, draw } = cast(tough);
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  expect(draw()!.dx * face).toBeLessThan(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  bed.step();
  expect(e.act?.state).toBe('strike');
  let height = Infinity;
  while (bed.state.clock.tick < ring.liveAt) {
    const b = draw()!;
    const lift = -b.dy * bendWeight(b, 0);
    expect(lift).toBeGreaterThan(0);
    expect(lift).toBeLessThan(height);
    height = lift;
    bed.step();
  }
  expect(ring.phase).toBe('live');
  expect(bendWeight(draw()!, 0)).toBe(0);
});

it('drops a cancelled swoop even when the field retains the strike cut', () => {
  const { bed, e, ring, draw } = cast(false);
  bed.step(e.act!.until - bed.state.clock.tick);
  sharedStatus(e).rootUntil = ring.liveAt + 1;
  bed.step();
  expect(ring.phase).toBe('spent');
  expect(e.act?.state).toBe('recover');
  expect(draw()).toBeUndefined();
});
