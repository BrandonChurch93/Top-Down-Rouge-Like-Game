import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { bossFixture, enter, rideTo, until } from '../../sim/boss/helpers';
import { at, fightOf } from '../../sim/boss/role-helpers';
import { hazard } from '../../../src/world/marks/paint';

it('keeps the Sand Strider’s complete jaw on a northbound R3 ending at the ring', () => {
  const where = fightOf('Runner', false, 4);
  const f = bossFixture({ level: where.level });
  const body = enter(f, where.fight);
  const o = runnerOwn(f.state.boss!);
  until(f, () => {
    if (o.phase === 'beat') return true;
    rideTo(f, at(body.pos, o.head + Math.PI, 1.7));
    return false;
  }, 'dig');
  rideTo(f, { x: 0, y: 0 });
  until(f, () => o.inter?.part === 'recovery', 'breach recovery');
  // Stage a radial lock. Let the boss compute the shortened charge and its live contact.
  Object.assign(body.pos, { x: 0, y: -5.5 });
  Object.assign(body.prev, body.pos);
  rideTo(f, { x: 0, y: -7 });
  until(f, () => o.attack === 'gore' && o.phase === 'strike' && f.state.clock.tick === o.until - 1, 'last bite');
  const model = new SceneModel();
  model.tick(f.state, []);
  const row = model.list(f.state, 1).find(i => i.kind === 'hazard' && i.id === o.hazards[0] && !i.edges && !i.line)!;
  const ring = row.paintCut!.ring!, box = row.liveBox!;
  expect(box.y + box.hy).toBeCloseTo(ring.y - ring.r);
  const key = 'field-la4/enemy_la4_gold_thief_on_a_sand_strider_strike';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const pictures: string[] = [];
  const draw: PictureSink = { ...recorder(.008, f.state.clock.tick).sink,
    part(name, x, y, _sx, _sy, rot, _tint, _alpha, _ax, _ay, _add, l, t, r, b) {
      pictures.push(name);
      for (const u of [l-x, r-x]) for (const v of [t-y, b-y]) {
        const px = x + u*Math.cos(rot) - v*Math.sin(rot);
        const py = y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(px-ring.x, py-ring.y)).toBeLessThan(ring.r);
        expect(Math.abs(px-box.x)).toBeLessThan(box.w);
        expect(Math.abs(py-box.y)).toBeLessThan(Math.abs(box.hy));
      }
    } };
  hold(sheet);
  try { hazard(asWorldItem(row), draw); } finally { drop(sheet); }
  expect(pictures).toEqual([key]);
});

it('keeps the Great Roc’s grit sprays inside the ring on the last live Desert Talon Dive tick', () => {
  const where = fightOf('Skylord', false, 4);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  const role = skylordOwn(f.state.boss!);
  until(f, () => role.attack === 'swoop' && role.phase === 'strike' && f.state.clock.tick === role.until - 1, 'last dive tick');
  const model = new SceneModel();
  model.tick(f.state, []);
  const ground = model.list(f.state, 1).find(i => i.kind === 'hazard' && i.id === role.hazard && !i.edges && !i.line)!;
  const ring = ground.paintCut!.ring!;
  const box = ground.liveBox!;
  expect(Math.hypot(box.x + box.hx - ring.x, box.y + box.hy - ring.y)).toBeCloseTo(ring.r);
  const key = 'floor-la4/grit_0';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  let sprays = 0;
  const draw: PictureSink = { ...recorder(.008, f.state.clock.tick).sink,
    part(name, x, y, _sx, _sy, rot, _tint, _alpha, _ax, _ay, _add, l, t, r, b) {
      expect(name).toBe(key);
      for (const u of [l-x, r-x]) for (const v of [t-y, b-y]) {
        const px = x + u*Math.cos(rot) - v*Math.sin(rot);
        const py = y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(px - ring.x, py - ring.y)).toBeLessThan(ring.r);
        expect(Math.abs(px - box.x)).toBeLessThan(Math.abs(box.hx));
        expect(Math.abs(py - box.y)).toBeLessThan(box.w);
      }
      sprays++;
    } };
  hold(sheet);
  try { hazard(asWorldItem(ground), draw); } finally { drop(sheet); }
  expect(sprays).toBe(4);
});

it.each(['R3', 'S1', 'S4'])('fits the LA4 %s strike crops to the live slice only', card => {
  const roc = card !== 'R3';
  const key = roc ? 'floor-la4/grit_0' : 'field-la4/enemy_la4_gold_thief_on_a_sand_strider_strike';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const liveBox = { x: 0, y: 0, hx: .3, hy: .4, w: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA4', card, liveBox, liveAt: 30, endAt: 36 });
  const { sink, parts } = recorder(.01, 30);
  const fronts: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    const { w, h } = pack.frames[key]!;
    expect([name, alpha]).toEqual([key, 1]);
    const xs = [x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx))).sort((a,b) => a-b);
    const ys = [y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy)));
    expect([...xs, ...ys].map(pixel => pixel + 0)).toEqual(roc ? [0, w, 0, h] : [287, 320, 104, 138]);
    const c = Math.cos(rot), s = Math.sin(rot);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const px = x + u*c - v*s, py = y + u*s + v*c;
      expect(Math.abs(.6*px + .8*py)).toBeLessThan(.5);
      expect(Math.abs(.6*py - .8*px)).toBeLessThan(liveBox.w);
    }
    fronts.push(.6*x + .8*y);
  } };
  rush(attack, draw);
  expect(parts.length).toBeGreaterThan(0);
  parts.length = 0;
  hold(sheet);
  try {
    const count = roc ? 4 : 1;
    for (const now of [30, 35, 36]) rush(attack, { ...draw, now });
    expect(fronts).toHaveLength(2*count);
    expect(fronts[count]!).toBeGreaterThan(fronts[0]!);
    expect(parts).toHaveLength(roc ? 16 : 0);
    parts.length = 0;
    fronts.length = 0;
    rush({ ...attack, liveBox: { ...liveBox, hx: .01, hy: 0 } }, draw);
    expect(parts.length).toBeGreaterThan(0);
    parts.length = 0;
    rush(attack, cutSink(draw, lessOf([[.6, .8, .25]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    expect(fronts).toHaveLength(0);
  } finally { drop(sheet); }
});
