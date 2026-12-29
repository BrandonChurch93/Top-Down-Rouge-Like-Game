import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { bossFixture, enter, own, rideTo, until } from '../../sim/boss/helpers';

it('aims the resident Eye-Wheel at the locked G2 lane and bites with its painted rim', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA8.1' }), e = enter(f, 0), s = f.state;
  const scene = new SceneModel();
  const key = 'field-la8/enemy_la8_brazen_eye_wheel';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(art);
  onTestFinished(() => drop(art));
  until(f, () => {
    rideTo(f, { x: e.pos.x > s.boss!.ring!.x ? e.pos.x-2 : e.pos.x+2, y: e.pos.y });
    return own(f).chain.length === 1 && own(f).attack === 'pounce';
  }, 'first roll lock');
  const lane = own(f).chain[0]!;
  const draw = () => {
    scene.tick(s, []);
    const rows = scene.list(s, 1);
    const body = rows.find(q => q.kind === 'enemy' && q.id === e.id)!;
    const { sink } = recorder(.01, s.clock.tick);
    let aim = NaN, turn = NaN;
    sink.picture = (frame, _x, _y, w, h, rot, _rgb, _a, _ax, _ay, _add, _cut, bend) => {
      if (frame !== key || !bend?.pins) return;
      const pins = bend.pins.points;
      const eye = pins.find(p => Math.round(p.u*153) === 89 && Math.round(p.v*192) === 96)!;
      const rim = pins.find(p => p.v === 0 && Math.round(p.u*153) === 89)!;
      turn = rim.du;
      aim = Math.cos(Math.atan2(eye.dv*h, eye.du*w) + rot - body.angle);
    };
    fieldPainter('enemy_la8_brazen_eye_wheel')!(body, sink);
    expect(aim).toBeCloseTo(1);
    return { turn, rows, sink };
  };
  until(f, () => s.clock.tick === lane.liveAt - 1, 'held warning');
  const tell = draw();
  until(f, () => s.clock.tick === lane.liveAt + 4, 'rolling');
  const strike = draw();
  expect(strike.turn).toBeGreaterThan(tell.turn);
  const hit = strike.rows.find(q => q.kind === 'hazard' && q.id === lane.hazard && q.liveCapsule)!;
  const blades: string[] = [];
  const paint: PictureSink = { ...strike.sink, part(frame) { blades.push(frame); } };
  rush(hit, paint);
  expect(blades).toEqual([key, key, key]);
});

it('keeps the three painted Eye-Wheel teeth inside the live tip and uses cuttable marks at walls', () => {
  const key = 'body-la8-giant-brazen-eye-wheel/cutin-strike-3';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const tip = { x0: 3, y0: -2, x1: 2, y1: -1, r: .7 };
  const hit = item('hazard', { rushLand: 'LA8', card: 'G2', form: 'live', liveAt: 30, endAt: 40,
    liveCapsule: tip, pounceAngle: 3 * Math.PI / 4 });
  const { sink, parts } = recorder(.01, 35);
  let teeth = 0;
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([46, 94]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([0, 47]);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const dx = x - tip.x1 + u * Math.cos(rot) - v * Math.sin(rot);
      const dy = y - tip.y1 + u * Math.sin(rot) + v * Math.cos(rot);
      expect(Math.hypot(dx, dy)).toBeLessThan(tip.r);
    }
    teeth++;
  } };
  rush(hit, draw);
  expect(teeth).toBe(0);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  parts.length = 0;
  hold(cut);
  try {
    for (const now of [30, 35, 39, 40]) {
      teeth = 0;
      rush(hit, { ...draw, now });
      expect(teeth).toBe(now < 40 ? 3 : 0);
      expect(parts).toHaveLength(0);
    }
    rush(hit, cutSink(draw, lessOf([[1, 0, tip.x1]]), .001));
    expect(teeth).toBe(0);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
});
