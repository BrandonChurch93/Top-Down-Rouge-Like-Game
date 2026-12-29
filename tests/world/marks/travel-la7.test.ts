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
import { bossFixture, enter, rideTo, until } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { hazard } from '../../../src/world/marks/paint';

it('keeps the Moth’s painted hooks inside the ring on the last live Swoop tick', () => {
  const where = fightOf('Skylord', false, 7);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  rideTo(f, { x: 0, y: .65 });
  const role = skylordOwn(f.state.boss!);
  until(f, () => role.attack === 'swoop' && role.phase === 'strike' && f.state.clock.tick === role.until - 1, 'last dive tick');
  const model = new SceneModel();
  model.tick(f.state, []);
  const ground = model.list(f.state, 1).find(i => i.kind === 'hazard' && i.id === role.hazard && !i.edges && !i.line)!;
  const ring = ground.paintCut!.ring!;
  const box = ground.liveBox!;
  const len = Math.hypot(box.hx, box.hy);
  expect(Math.hypot(box.x + box.hx - ring.x, box.y + box.hy - ring.y)).toBeCloseTo(ring.r);
  const key = 'field-la7/enemy_la7_deaths_head_moth_strike';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  let claws = 0;
  const draw: PictureSink = { ...recorder(.008, f.state.clock.tick).sink,
    part(name, x, y, _sx, _sy, rot, _tint, _alpha, _ax, _ay, _add, l, t, r, b) {
      expect(name).toBe(key);
      for (const u of [l-x, r-x]) for (const v of [t-y, b-y]) {
        const px = x + u*Math.cos(rot) - v*Math.sin(rot);
        const py = y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(px - ring.x, py - ring.y)).toBeLessThan(ring.r);
        const dx = px - box.x, dy = py - box.y;
        expect(Math.abs(dx*box.hx + dy*box.hy)).toBeLessThan(len*len);
        expect(Math.abs(dy*box.hx - dx*box.hy)).toBeLessThan(box.w*len);
      }
      claws++;
    } };
  hold(sheet);
  try { hazard(asWorldItem(ground), draw); } finally { drop(sheet); }
  expect(claws).toBe(6);
});

it('alternates the Hob hooves and pairs the moth hooks inside their moving fronts', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const hoof = 'field-la7/enemy_la7_hob_horse_thief_strike';
  const claw = 'field-la7/enemy_la7_deaths_head_moth_strike';
  const cut = { ...pack, frames: { [hoof]: pack.frames[hoof]!, [claw]: pack.frames[claw]! } };
  const liveBox = { x: 2, y: 1, hx: .3, hy: .4, w: .7 };
  const base = item('hazard', { form: 'live', rushLand: 'LA7', card: 'R3', liveBox, liveAt: 30, endAt: 42 });
  let expected = hoof;
  const { sink, parts } = recorder(.01, 33);
  const leads = new Map<number, number>();
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(expected);
    const { w, h } = pack.frames[name]!;
    expect(Math.round(w * (ax! + (x0-x)/sx))).toBeGreaterThanOrEqual(name === hoof ? 248 : 198);
    expect(Math.round(h * (ay! + Math.min((y0-y)/sy, (y1-y)/sy)))).toBeGreaterThanOrEqual(name === hoof ? 247 : 181);
    expect(y1).toBeGreaterThan(y0);
    leads.set(Math.sign(sy), .6*(x-2) + .8*(y-1));
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const dx = x-2 + u*Math.cos(rot) - v*Math.sin(rot);
      const dy = y-1 + u*Math.sin(rot) + v*Math.cos(rot);
      expect(Math.abs(.6*dx + .8*dy)).toBeLessThan(.5);
      expect(Math.abs(.6*dy - .8*dx)).toBeLessThan(.7);
    }
  } };
  hold(cut);
  try {
    for (const card of ['R3', 'S1', 'S4']) {
      const attack = { ...base, card };
      expected = card === 'R3' ? hoof : claw;
      for (const now of [33, 39]) {
        leads.clear();
        rush(attack, { ...draw, now });
        expect(leads.size).toBe(2);
        const difference = leads.get(1)! - leads.get(-1)!;
        if (card === 'R3') expect(Math.sign(difference)).toBe(now === 33 ? 1 : -1);
        else expect(difference).toBeCloseTo(0);
      }
      leads.clear();
      parts.length = 0;
      rush(attack, cutSink(draw, lessOf([[-.8, .6, -1.5]]), .001));
      expect([...leads.keys()]).toEqual([-1]);
      expect(parts.length).toBeGreaterThan(0);
      leads.clear();
      parts.length = 0;
      rush({ ...attack, liveBox: { ...liveBox, hx: .02, hy: 0 } }, draw);
      expect(leads.size).toBe(0);
      expect(parts.length).toBeGreaterThan(0);
    }
  } finally { drop(cut); }
  parts.length = 0;
  rush(base, draw);
  expect(parts.some(p => p.shape === 'box')).toBe(true);
});
