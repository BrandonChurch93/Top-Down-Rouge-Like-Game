import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { SceneModel } from '../../../src/scenes/level/model';
import { cardOf, hazard } from '../../../src/world/marks/paint';
import { bossBody, bossFixture, enter, own, rideTo, tick, until } from '../../sim/boss/helpers';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('grows the final Hellhound bite only as far as the third pounce has travelled into the rim', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA6.1' });
  enter(f, 0);
  const s = f.state, ring = s.boss!.ring!, body = bossBody(f);
  until(f, () => {
    rideTo(f, body.pos);
    const o = own(f);
    return o.phase === 'rest' && o.step === 1 && o.until === s.clock.tick + 1;
  }, 'before G2');
  // Two full leaps leave 1 L between the muzzle and the iron.
  const wall = ring.x + ring.r;
  body.pos = { x: wall - body.hurtRadius - 5.5, y: ring.y };
  body.prev = { ...body.pos };
  rideTo(f, { x: wall - .55, y: ring.y });
  until(f, () => own(f).chain.length === 3, 'third lock');
  const last = own(f).chain[2]!;
  expect(last.travel).toBeCloseTo(1);
  const scene = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const row = () => {
    scene.tick(s, []);
    return scene.list(s, 0).filter(i => i.kind === 'hazard' && i.id === last.hazard);
  };
  expect(row()[0]?.form).toBe('tell');
  until(f, () => s.clock.tick === last.liveAt, 'last launch');
  const h = s.hazards.find(v => v.id === last.hazard)!;
  while (s.clock.tick < h.endAt) {
    const layers = row(), box = h.shape;
    if (box.kind !== 'box') throw Error('expected a shortened bite');
    expect(layers.some(it => it.edges)).toBe(true);
    const teeth: string[] = [];
    const draw: PictureSink = { ...recorder(.02, s.clock.tick).sink, part(key) { teeth.push(key); } };
    for (const it of layers) {
      expect(cardOf(it)).toMatchObject({ kind: 'lane', x: box.x, y: box.y, reach: Math.hypot(box.hx, box.hy) });
      hazard(it, draw);
    }
    expect(teeth, String(s.clock.tick - last.liveAt)).toEqual(Array(2).fill('body-la6-giant-hellhound/pounce-strike-1'));
    tick(f);
  }
  expect(body.pos.x + body.hurtRadius).toBeCloseTo(wall);
  expect(row().some(it => it.form === 'live')).toBe(false);
});

it('closes the Hellhound’s two painted tooth rows inside the live cap, using cuttable points at cover or without art', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'body-la6-giant-hellhound/pounce-strike-1';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const cap = { x0: 1, y0: 0, x1: 2, y1: 1, r: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA6', card: 'G2', liveCapsule: cap,
    pounceAngle: Math.PI / 4, liveAt: 30, endAt: 39 });
  const { sink, parts } = recorder(.01, 31);
  const crops: number[][] = [];
  const turns: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    crops.push([frame.w * (ax! + (x0 - x) / sx), frame.h * (ay! + (y0 - y) / sy),
      frame.w * (ax! + (x1 - x) / sx), frame.h * (ay! + (y1 - y) / sy)].map(Math.round));
    turns.push(rot);
    for (const u of [x0 - x, x1 - x]) for (const v of [y0 - y, y1 - y]) {
      expect(Math.hypot(x - cap.x1 + u * Math.cos(rot) - v * Math.sin(rot),
        y - cap.y1 + u * Math.sin(rot) + v * Math.cos(rot))).toBeLessThan(cap.r);
    }
  } };
  hold(cut);
  try {
    for (const now of [30, 38]) {
      crops.length = 0;
      rush(attack, { ...draw, now });
      expect(crops).toEqual([[154, 65, 174, 75], [144, 74, 161, 82]]);
    }
    expect(turns[2]).toBeGreaterThan(turns[0]!);
    expect(turns[3]).toBeLessThan(turns[1]!);
    expect(parts).toHaveLength(0);
    crops.length = 0;
    rush(attack, cutSink(draw, lessOf([[1, 0, 2]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    expect(crops).toHaveLength(0);
  } finally { drop(cut); }
  parts.length = 0;
  rush(attack, draw);
  expect(parts.filter(p => p.shape === 'tri')).toHaveLength(6);
});
