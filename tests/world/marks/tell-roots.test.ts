import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { laneFrame } from '../../../src/world/marks/shapes';
import { rootsTell } from '../../../src/world/marks/tell-roots';
import { enter, lordFixture, rideRound, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { outline, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48, true, 1 / 96);

function tell(code: 'W3' | 'W5') {
  const f = lordFixture({ land: 2 });
  enter(f);
  if (code === 'W5') toPhase(f, 2);
  toTell(f, code, () => code === 'W3' ? rideRound(f, 4, 0) : inRange(f));
  const model = new SceneModel();
  model.tick(f.state, []);
  const mark = model.list(f.state, 0).find(i => i.kind === 'hazard' && i.card === code && !i.edges && !i.line) as WorldItem;
  expect(mark?.form).toBe('tell');
  const card = cardOf(mark);
  function draw(t: number, flags = 0) {
    const { sink, parts } = recorder();
    expect(rootsTell({ ...mark, t, flags }, card, sink, n, w)).toBe(true);
    return parts;
  }
  expect(draw(.8, REDUCE_MOTION_BIT)).toEqual(draw(.5));
  return { card, draw, mark };
}

it.each(['W3','W5'] as const)('%s carries painted wood beneath the intact warning and inside its lock', code => {
  const { card, draw, mark } = tell(code);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const key = code === 'W3' ? 'field-la2/enemy_la2_root_creeper' : 'props-la2/long';
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  function painted(t: number, flags = 0, cut = false) {
    const { sink, parts } = recorder();
    const distances: number[] = [];
    const part: NonNullable<PictureSink['part']> = (name,x,y,_sx,_sy,a,_tint,_alpha,_ax,_ay,_add,l,top,r,b) => {
      expect(name).toBe(key);
      expect(parts).toHaveLength(0);
      distances.push(Math.hypot(x-card.x,y-card.y));
      for (const u of [l-x,r-x]) for (const v of [top-y,b-y]) {
        const dx = x-card.x + u*Math.cos(a)-v*Math.sin(a), dy = y-card.y + u*Math.sin(a)+v*Math.cos(a);
        if (card.kind === 'lane') {
          const { turn, len, reach } = laneFrame(card);
          const along = dx*Math.cos(turn)+dy*Math.sin(turn), across = dy*Math.cos(turn)-dx*Math.sin(turn);
          expect(Math.max(-along,along-len)).toBeLessThanOrEqual(reach);
          expect(Math.hypot(across,card.square ? 0 : Math.max(0,-along,along-len))).toBeLessThan(card.r);
        } else expect(Math.hypot(dx,dy)).toBeLessThan(card.r);
      }
    };
    const out = Object.assign(sink, { part });
    rootsTell({ ...mark,t,flags }, card, cut ? cutSink(out,lessOf([[1,0,card.x+20]]),.001) : out, n, w);
    if (!cut) expect(parts).toEqual(draw(t,flags));
    return distances;
  }
  expect(painted(1)).toHaveLength(0);
  hold(art);
  try {
    const first = painted(0), last = painted(1);
    expect(first).toHaveLength(code === 'W3' ? 5 : 1);
    if (code === 'W3') expect(last[0]!).toBeLessThan(first[0]!);
    else expect(last[0]!).toBeGreaterThan(first[0]!);
    expect(painted(.8, REDUCE_MOTION_BIT)).toEqual(painted(.5));
    expect(painted(1,0,true)).toHaveLength(0);
  } finally { drop(art); }
});

it('W3 spokes keep closing at the lock until the roots actually breach', () => {
  const f = lordFixture({ land: 2 });
  enter(f);
  toTell(f, 'W3', () => rideRound(f, 4, 0));
  const model = new SceneModel();
  function read() {
    model.tick(f.state, []);
    return model.list(f.state, 0).find(i => i.kind === 'hazard' && i.card === 'W3' && !i.edges && !i.line)!;
  }
  const { x, y, size } = read();
  rideRound(f, 4, Math.PI);
  untilStep(f, 'strike', 'W3');
  let mark = read();
  expect(mark.form).toBe('tell');
  while (mark.form === 'tell') {
    expect(mark).toMatchObject({ x, y, size });
    expect(mark.t).toBeLessThan(1);
    const progress = mark.t;
    tick(f);
    mark = read();
    if (mark.form === 'tell') expect(mark.t).toBeGreaterThan(progress);
  }
  expect(mark).toMatchObject({ x, y, size, form: 'live', liveAt: f.state.clock.tick, endAt: f.state.clock.tick + 1 });
  tick(f);
  expect(read()).toBeUndefined();
});

it('W3 roots spiral inward from fixed anchors inside the landing ring', () => {
  const { card, draw } = tell('W3');
  if (card.kind !== 'round') throw new Error('expected landing ring');
  const radii = [0, .5, 1].map(t => {
    const parts = draw(t);
    const distances = parts.flatMap(p => outline(p).map(q => Math.hypot(q.x - card.x, q.y - card.y)));
    expect(Math.max(...distances)).toBeLessThanOrEqual(card.r);
    // A radial spoke would have zero tangential component at every point.
    const turns = parts.filter(p => p.colour === n.palette.bright).map(p =>
      (p.x - card.x) * Math.sin(p.rot) - (p.y - card.y) * Math.cos(p.rot));
    expect(Math.max(...turns)).toBeGreaterThan(.2);
    return Math.min(...distances);
  });
  expect(radii[0]!).toBeGreaterThan(radii[1]!);
  expect(radii[1]!).toBeGreaterThan(radii[2]!);
});

it('W5 split bark travels from the blade to the far end without crossing the lane', () => {
  const { card, draw, mark } = tell('W5');
  if (card.kind !== 'lane') throw new Error('expected bolt line');
  const { turn, len, reach } = laneFrame(card);
  const u = Math.cos(turn), v = Math.sin(turn);
  const fronts = [0, .5, 1].map(t => {
    const parts = draw(t);
    const points = parts.flatMap(p => outline(p).map(q => {
      const x = q.x - card.x, y = q.y - card.y;
      const along = u * x + v * y, across = u * y - v * x;
      const over = Math.max(0, -along, along - len);
      return { along, distance: card.square ? Math.abs(across) : Math.hypot(over, across) };
    }));
    expect(Math.max(...points.map(p => p.distance))).toBeLessThanOrEqual(card.r);
    expect(Math.min(...points.map(p => p.along))).toBeGreaterThanOrEqual(-reach);
    return Math.max(...points.map(p => p.along));
  });
  expect(fronts[0]!).toBeLessThan(fronts[1]!);
  expect(fronts[1]!).toBeLessThan(fronts[2]!);
  expect(fronts[2]!).toBeLessThanOrEqual(len + reach);
  const { sink, parts } = recorder();
  for (const override of [{ card: 'W6' }, { form: 'live' }, { seen: 'spent' }, { mark: 'fissure' }] as const) {
    expect(rootsTell({ ...mark, ...override }, card, sink, n, w)).toBe(false);
  }
  expect(parts).toHaveLength(0);
});
