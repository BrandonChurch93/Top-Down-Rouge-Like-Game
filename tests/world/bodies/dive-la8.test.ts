import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { diveBendLA8 } from '../../../src/world/bodies/dive-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it('beats the regular Sentinel’s wings during its actual orbit and hands off to Dive', () => {
  const bed = makeBed(undefined, undefined, 'LA8.4');
  const { state, ctx } = bed;
  const { x, y } = state.rider.pos;
  const look = bodyId(bed.data, 'LA8', 'Winged Sentinel');
  const e = bed.put(look, 'regular', { x: x-num('Dive, Flier', 'range_L')-1, y });
  const scene = new SceneModel();
  const base = 'field-la8/'+look;
  const strokes: number[] = [];
  for (let i = 0; i < ctx.ticks(3); i++) {
    bed.step();
    scene.tick(state, []);
    const body = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === e.id);
    if (!body) continue;
    const now = state.clock.tick;
    const draw = (o = body, key = base, width = 192/129, time = now) =>
      diveBendLA8(o, recorder(0, time).sink, key, o.x, o.y, width, 1, 0);
    if (body.card) {
      expect(body).toMatchObject({ card: 'Dive, Flier', state: 'tell' });
      expect(draw()).toBeUndefined();
      expect(draw(body, base+'_tell')).toBeDefined();
      break;
    }
    expect(e.pose).toBe('air');
    expect(body.state).toBeUndefined();
    expect(body.pose).toBeUndefined();
    expect(body.speed).toBeGreaterThan(0);
    const wing = draw()!;
    strokes.push(wing.dy);
    if (strokes.length > 1) continue;
    expect(bendWeight(wing, -.35)).toBe(0);
    expect(bendWeight(wing, -.93)).toBe(1);
    const other = draw(body, 'field-la8-tough/'+look+'_stride', -192/129)!;
    expect(other.dx).toBeCloseTo(-wing.dx);
    expect(other.dy).toBe(wing.dy);
    expect(draw({ ...body, speed: 0 })).toEqual(wing);
    expect(draw({ ...body, heldTicks: 8 }, base, 192/129, now+8)).toEqual(wing);
    expect(draw({ ...body, form: 'elite' })).toBeUndefined();
    expect(draw({ ...body, flags: FLAG.reduceMotion })).toBeUndefined();
    expect(draw({ ...body, flags: FLAG.stunned })).toBeUndefined();
    expect(draw(body, base+'_strike')).toBeUndefined();
  }
  expect(e.act?.state).toBe('tell');
  expect(Math.max(...strokes)-Math.min(...strokes)).toBeGreaterThan(.05);
});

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
