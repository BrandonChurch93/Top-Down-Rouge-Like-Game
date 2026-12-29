import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { diveBendLA8 } from '../../../src/world/bodies/dive-la8';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { wingBeat } from '../../../src/world/bodies/wing-clock';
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
      expect(draw(body, base+'_stride')).toBeUndefined();
      expect(draw(body, base+'_tell')).toBeDefined();
      break;
    }
    expect(e.pose).toBe('air');
    expect(body.state).toBeUndefined();
    expect(body.pose).toBeUndefined();
    expect(body.speed).toBeGreaterThan(0);
    const { cycle } = wingBeat(body, now);
    const suffix = cycle < .5 ? '_stride' : '';
    const wing = draw(body, base+suffix)!;
    strokes.push(wing.dy);
    if (strokes.length > 1) continue;
    expect(bendWeight(wing, -.35)).toBe(0);
    expect(bendWeight(wing, -.98)).toBe(1);
    const other = draw(body, 'field-la8-tough/'+look+suffix, -192/129)!;
    expect(other.dx).toBeCloseTo(-wing.dx);
    expect(other.dy).toBe(wing.dy);
    expect(draw({ ...body, heldTicks: 8 }, base+suffix, 192/129, now+8)).toEqual(wing);
    expect(draw({ ...body, form: 'elite' })).toBeUndefined();
    expect(draw({ ...body, flags: FLAG.reduceMotion })).toBeUndefined();
    expect(draw({ ...body, flags: FLAG.stunned })).toBeUndefined();
    expect(draw(body, base+'_strike')).toBeUndefined();
  }
  expect(e.act?.state).toBe('tell');
  expect(Math.max(...strokes)-Math.min(...strokes)).toBeGreaterThan(.05);
});

it('opens the entering wings and keeps both painted fans beating above the spear in a stationary hover', () => {
  const look = 'enemy_la8_winged_sentinel';
  const body = item('enemy', { look, form: 'regular', speed: 0, since: 0 });
  const crests: number[][] = [[], []];
  let entry = false, bank = false;
  for (let now = 0; now < 120; now++) {
    const { cycle, arrival } = wingBeat(body, now);
    const low = cycle < .5;
    const key = 'field-la8/' + look + (low ? '_stride' : '');
    const wing = diveBendLA8(body, recorder(0, now).sink, key, 0, 0, 192, 129, 0)!;
    expect(bendWeight(wing, 36-129)).toBe(0);
    expect(bendWeight(wing, (low ? 13 : 5)-129)).toBe(1);
    if (arrival === 0) entry = wing.dx < 0;
    if (arrival > .4 && arrival < .6) bank ||= wing.dx > 0;
    if (arrival === 1) crests[low ? 0 : 1]!.push((low ? 13 : 5) + wing.dy);
  }
  expect(entry && bank).toBe(true);
  for (const heights of crests) expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(4);
  expect(Math.max(...crests[0]!)).toBeGreaterThan(13);
  expect(Math.min(...crests[1]!)).toBeLessThan(5);
});

it('keeps Rookery Call Sentinels on their own wing cuts through orbit, tell and descent', () => {
  const look = 'enemy_la8_winged_sentinel';
  const helper = { ...item('enemy', { look, form: 'helper', since: 0 }), fieldRecruit: true };
  const { sink } = recorder(0, 30);
  for (const tier of ['field-la8/', 'field-la8-tough/']) {
    for (const suffix of ['', '_stride', '_tell', '_strike']) {
      const state = suffix === '_tell' ? 'tell' : suffix === '_strike' ? 'strike' : undefined;
      const act = state ? { card: 'Dive, Flier', state, stateSince: 29, until: 60,
        flags: state === 'strike' ? FLAG.untargetable : 0 } : {};
      const draw = (body: typeof helper, key = tier+look+suffix) =>
        diveBendLA8({ ...body, ...act }, sink, key, 0, 0, 192, 129, 0);
      const regular = draw({ ...helper, form: 'regular', fieldRecruit: false });
      expect(regular).toBeDefined();
      expect(draw(helper)).toEqual(regular);
      expect(draw({ ...helper, fieldRecruit: false })).toBeUndefined();
      expect(draw({ ...helper, form: 'event' })).toBeUndefined();
      expect(draw(helper, 'field-la7/'+look+suffix)).toBeUndefined();
    }
  }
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
    const body = item('enemy', { look: e.body, form: e.form, card: act.card, state: act.state, stateSince: act.since, until: act.until,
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

it('descends on the standing Sentinel before the first live disk when both action sheets are missing', ({ onTestFinished }) => {
  const { bed, e, ring } = sentinel();
  const key = 'field-la8/' + e.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  drop(pack);
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const scene = new SceneModel();
  const paint = fieldPainter(e.body)!;
  const start = e.act!.until;
  const height = (tick: number) => {
    bed.step(tick-bed.state.clock.tick, () => scene.tick(bed.state, []));
    const row = scene.list(bed.state, 1).find(o => o.kind === 'enemy' && o.id === e.id)!;
    const feet: number[] = [];
    paint(row, { now: tick, add() {}, picture(frame, x, y, _w, _h, _rot, _rgb, _alpha, _ax, _ay, _add, _clip, bend) {
      if (frame !== key) return;
      expect(x).toBeCloseTo(e.pos.x);
      feet.push(e.pos.y - y - (bend ? bend.dy*bendWeight(bend, 0) : 0));
      if (tick < start) expect(bend?.dy).toBeLessThan(0);
      if (tick === ring.liveAt) expect(bend?.dy).toBeGreaterThan(0);
    } });
    expect(feet).toHaveLength(1);
    return feet[0]!;
  };
  expect(height(start-1)).toBeGreaterThan(0);
  const lift = height(start);
  const last = height(ring.liveAt-1);
  expect(last).toBeGreaterThan(0);
  expect(last).toBeLessThan(lift*.3);
  expect(height(ring.liveAt)).toBeCloseTo(0);
  expect(ring.phase).toBe('live');
});

it('flashes marble dust only during the Sentinel’s touchdown window', () => {
  for (const pack of ['common', 'la8']) hold(JSON.parse(readFileSync('public/assets/'+pack+'/pack.json', 'utf8')));
  const { bed, e, ring } = sentinel();
  const scene = new SceneModel();
  const paint = fieldPainter(e.body)!;
  const { liveAt, endAt } = ring;
  while (bed.state.clock.tick < endAt) {
    bed.step();
    const now = bed.state.clock.tick;
    scene.tick(bed.state, []);
    const body = scene.list(bed.state, 1).find(o => o.kind === 'enemy' && o.id === e.id)!;
    const dust: number[] = [];
    paint(body, { now, add() {}, picture(key, x, y) {
      if (key !== 'fx-steel/dust-1') return;
      expect(y).toBeCloseTo(e.pos.y);
      dust.push(x);
    } });
    expect(dust, 'tick '+now).toHaveLength(now >= liveAt && now < endAt ? 2 : 0);
    if (dust.length) expect((dust[0]! + dust[1]!)/2).toBeCloseTo(e.pos.x);
  }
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
