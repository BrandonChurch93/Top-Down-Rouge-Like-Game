import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { bossFixture, enter, tick, until } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { hazard } from '../../../src/world/marks/paint';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps the Seraph fans through the last clear dive step and clips them at the ring', () => {
  const where = fightOf('Skylord', false, 8);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  const role = skylordOwn(f.state.boss!);
  until(f, () => role.attack === 'swoop' && role.phase === 'strike' && f.state.clock.tick === role.until - 2, 'last clear dive tick');
  const model = new SceneModel();
  model.tick(f.state, []);
  const ground = model.list(f.state, 1).find(i => i.kind === 'hazard' && i.id === role.hazard && !i.edges && !i.line)!;
  const ring = ground.paintCut!.ring!, box = ground.liveBox!;
  expect(Math.hypot(box.x + box.hx - ring.x, box.y + box.hy - ring.y)).toBeLessThan(ring.r);
  const key = 'field-la8/enemy_la8_seraph_of_the_long_watch_strike';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const loaded = { ...pack, frames: { [key]: pack.frames[key]! } };
  const fans: number[] = [];
  const draw: PictureSink = { ...recorder(.008, f.state.clock.tick).sink,
    part(name, x, y, _sx, sy, rot, _tint, _alpha, _ax, _ay, _add, l, t, r, b) {
      expect(name).toBe(key);
      for (const u of [l-x, r-x]) for (const v of [t-y, b-y]) {
        const px = x + u*Math.cos(rot) - v*Math.sin(rot);
        const py = y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(px - ring.x, py - ring.y)).toBeLessThan(ring.r);
      }
      fans.push(Math.sign(sy));
    } };
  hold(loaded);
  try {
    hazard(asWorldItem(ground), draw);
    expect(fans).toEqual([-1, 1]);
    tick(f);
    model.tick(f.state, []);
    const last = model.list(f.state, 1).find(i => i.kind === 'hazard' && i.id === role.hazard && !i.edges && !i.line)!;
    const end = last.liveBox!;
    expect(Math.hypot(end.x + end.hx - ring.x, end.y + end.hy - ring.y)).toBeCloseTo(ring.r);
    fans.length = 0;
    hazard(asWorldItem(last), { ...draw, now: f.state.clock.tick });
    expect(fans).toHaveLength(0);
  } finally { drop(loaded); }
});

it('keeps the Chariot shoes and Seraph fans inside their live Highdawn travel boxes', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const c = .6, s = -.8, half = .25, w = .7;
  const box = { x: -1, y: 2, hx: half*c, hy: half*s, w };
  for (const card of ['R3', 'S1', 'S4']) {
    const pose = card === 'R3' ? 'treasury_chariot' : 'seraph_of_the_long_watch';
    const key = (card === 'S4' ? 'field-la8-dread/' : 'field-la8/') + 'enemy_la8_' + pose + '_strike';
    const frame = pack.frames[key]!;
    const loaded = { ...pack, frames: { [key]: frame } };
    const hit = item('hazard', { card, rushLand: 'LA8', liveBox: box, form: 'live', liveAt: 30, endAt: 50 });
    const { sink, parts } = recorder(.01, 40);
    const sides: number[] = [];
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      const xs = [x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx))).sort((a,b) => a-b);
      const ys = [y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy))).sort((a,b) => a-b);
      expect([...xs, ...ys]).toEqual(card === 'R3' ? [139, 172, 191, 233] : [26, 98, 117, 166]);
      sides.push(Math.sign((y-box.y)*c - (x-box.x)*s));
      for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
        const dx = x - box.x + u*Math.cos(rot) - v*Math.sin(rot);
        const dy = y - box.y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.abs(dx*c + dy*s)).toBeLessThan(half);
        expect(Math.abs(dy*c - dx*s)).toBeLessThan(w);
      }
    } };
    rush(hit, draw);
    expect(parts.length).toBeGreaterThan(0);
    expect(sides).toHaveLength(0);
    parts.length = 0;
    hold(loaded);
    try {
      for (const now of [30, 35, 40, 49, 50]) {
        sides.length = 0;
        rush(hit, { ...draw, now });
        expect(sides).toEqual(now === 50 ? [] : [-1, 1]);
        expect(parts).toHaveLength(0);
      }
      rush({ ...hit, liveBox: { ...box, hx: .02*c, hy: .02*s } }, draw);
      expect(parts.length).toBeGreaterThan(0);
      parts.length = 0;
      rush(hit, cutSink(draw, lessOf([[1, 0, box.x - .35]]), .001));
      expect(parts.length).toBeGreaterThan(0);
      expect(sides).toEqual(card === 'R3' ? [] : [1]);
    } finally { drop(loaded); }
  }
});
