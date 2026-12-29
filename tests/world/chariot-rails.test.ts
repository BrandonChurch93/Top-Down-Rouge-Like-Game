import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { rails, railsOwn, type Leg } from '../../src/sim/boss/runner-la8';
import { solidCircle } from '../../src/sim/contract/index';
import { chariotRails, paintChariotRails } from '../../src/world/chariot-rails';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { item, recorder, inPart } from './marks/raster';

function setup() {
  const f = landFixture(frame => runner(frame, [rails()]), 8, 'Runner');
  const ring = f.fight.ring!;
  ring.x = 12;
  ring.y = -9;
  const own = railsOwn(f.fight);
  function draw() {
    const { sink, parts } = recorder();
    const snapshot = chariotRails(f.state)!;
    paintChariotRails(item('ring', snapshot), sink);
    return parts;
  }
  return { f, own, ring, draw };
}

it('drops the branch signal before the wheels leave for Leap or escape, not for a dart throw', () => {
  const { f, own, draw } = setup();
  own.on = true;
  own.leg = { rail: 'outer', at: 3, way: 1 };
  const floor = draw();
  own.glint = { rail: 'spoke', at: 0, way: -1 };
  const route = runnerOwn(f.fight);
  route.phase = 'tell';
  route.attack = 'flick';
  expect(draw().length).toBeGreaterThan(floor.length);
  route.attack = 'gore';
  expect(draw()).toEqual(floor);
  route.attack = '';
  route.phase = 'gate';
  route.leaving = true;
  expect(draw()).toEqual(floor);
});

it('omits the entire blocked spoke, both switch studs and any stale glint on that spoke', () => {
  const { f, own, ring, draw } = setup();
  const { x, y } = ring;
  expect(draw().filter(p => p.shape === 'diamond')).toHaveLength(8);
  f.state.field.solids = [{ id: 1, class: 'pillar', shape: solidCircle(x, y - 4.75, 0.1) }];
  own.on = true;
  own.leg = { rail: 'outer', at: 3, way: 1 };
  own.glint = { rail: 'spoke', at: 0, way: -1 };
  const parts = draw();
  expect(parts.filter(p => p.shape === 'diamond')).toHaveLength(6);
  expect(parts.some(p => inPart(p, x, y - 5.6))).toBe(false);
  expect(parts.some(p => inPart(p, x + 4.75, y))).toBe(true);
});

it('lays Highdawn gold only on connected legs and leaves the locked glint unchanged', () => {
  const { f, own, ring } = setup();
  const angle = -Math.PI/4;
  f.state.field.solids = [{ id: 1, class: 'pillar',
    shape: solidCircle(ring.x + 6.5*Math.cos(angle), ring.y + 6.5*Math.sin(angle), .1) },
    { id: 2, class: 'pillar', shape: solidCircle(ring.x, ring.y - 4.75, .1) }];
  own.on = true;
  own.leg = { rail: 'spoke', at: 1, way: 1 };
  own.glint = { rail: 'outer', at: 1, way: 1 };
  const mark = item('ring', chariotRails(f.state)!);
  const { sink, parts } = recorder();
  paintChariotRails(mark, sink);
  const glint = parts.slice(-3);
  expect(glint[2]!.shape).toBe('tri');
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const arc = 'floor-la8/arc', star = 'floor-la8/star';
  const art = { ...pack, frames: { [arc]: pack.frames[arc]!, [star]: pack.frames[star]! } };
  const turns: number[] = [], studs: number[] = [];
  sink.picture = (key, x, y, sx, sy, rot, _tint, _alpha, ax, ay) => {
    if (key === arc) {
      expect([x, y, ax, ay]).toEqual([ring.x, ring.y, 0, 0]);
      expect(sx).toBe(sy);
      if (sx > 5) turns.push(rot);
    } else {
      expect(key).toBe(star);
      expect(y).toBeGreaterThanOrEqual(ring.y - .001);
      studs.push(rot);
    }
  };
  hold(art);
  try {
    parts.length = 0;
    paintChariotRails(mark, sink);
    expect(turns).toEqual([0, Math.PI/2, Math.PI]);
    expect(studs).toHaveLength(6);
    expect(parts.slice(-3)).toEqual(glint);
    const rails = parts.slice(0, -3);
    parts.length = 0;
    paintChariotRails({ ...mark, t: 0 }, sink);
    expect(parts).toEqual(rails);
  } finally { drop(art); }
});

it.each<Leg>([
  { rail: 'outer', at: 0, way: -1 }, { rail: 'inner', at: 0, way: 1 },
  { rail: 'spoke', at: 0, way: -1 }, { rail: 'spoke', at: 0, way: 1 },
])('runs one glint along the locked $rail branch in direction $way and removes it off rail', next => {
  const { f, own, ring, draw } = setup();
  own.on = true;
  own.glint = next;
  const spoke = next.rail === 'spoke';
  const r = next.rail === 'outer' || (spoke && next.way < 0) ? 6.5 : 3;
  own.leg = spoke ? { rail: r === 3 ? 'inner' : 'outer', at: 3, way: 1 }
    : { rail: 'spoke', at: 0, way: r === 3 ? -1 : 1 };
  const glints = () => draw().filter(p => p.shape === 'diamond' && p.sx > 0.4);
  let last = 0;
  for (const distance of [1.4, 0.3]) {
    f.body.pos = spoke ? { x: ring.x - r*Math.sin(distance/r), y: ring.y - r*Math.cos(distance/r) }
      : { x: ring.x, y: ring.y - r + distance*own.leg.way };
    const lights = glints();
    expect(lights).toHaveLength(1);
    const x = lights[0]!.x - ring.x, y = lights[0]!.y - ring.y;
    if (spoke) expect(x).toBeCloseTo(0);
    else expect(Math.hypot(x, y)).toBeCloseTo(r);
    const travel = next.way * (spoke ? -y - r : x);
    expect(travel).toBeGreaterThan(last);
    last = travel;
  }
  own.on = false;
  expect(glints()).toHaveLength(0);
});
