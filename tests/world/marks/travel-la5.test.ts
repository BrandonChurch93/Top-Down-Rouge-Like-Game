import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, recorder } from './raster';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { bossFixture, enter, until } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { hazard } from '../../../src/world/marks/paint';

it('keeps the Matriarch’s wing tips and braking claws on valid snow near the Crag Swoop rim', () => {
  const where = fightOf('Skylord', false, 5);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  const role = skylordOwn(f.state.boss!);
  until(f, () => role.attack === 'swoop' && role.phase === 'strike' && f.state.clock.tick === role.until - 2, 'braking');
  const model = new SceneModel();
  model.tick(f.state, []);
  const ground = model.list(f.state, 1).find(i => i.kind === 'hazard' && i.id === role.hazard && !i.edges && !i.line)!;
  const ring = ground.paintCut!.ring!, box = ground.liveBox!;
  expect(Math.hypot(box.x + box.hx - ring.x, box.y + box.hy - ring.y)).toBeLessThan(ring.r);
  const key = 'field-la5/enemy_la5_crag_wyvern_matriarch_strike';
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const cuts: number[] = [];
  const draw: PictureSink = { ...recorder(.008, f.state.clock.tick).sink,
    part(name, x, y, sx, _sy, rot, _tint, _alpha, ax, _ay, _add, l, t, r, b) {
      expect(name).toBe(key);
      for (const u of [l-x, r-x]) for (const v of [t-y, b-y]) {
        const px = x + u*Math.cos(rot) - v*Math.sin(rot);
        const py = y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(px - ring.x, py - ring.y)).toBeLessThan(ring.r);
        expect(Math.abs(px - box.x)).toBeLessThan(Math.abs(box.hx));
        expect(Math.abs(py - box.y)).toBeLessThan(box.w);
      }
      cuts.push(Math.round(320*(ax!+(r-x)/sx)));
    } };
  hold(sheet);
  try { hazard(asWorldItem(ground), draw); } finally { drop(sheet); }
  expect(cuts).toEqual([64, 145, 310, 145]);
});

it('carries the sled shoes or wing tips in the live band and opens talons only on braking', () => {
  const sled = 'field-la5/enemy_la5_draugr_sled_robber_strike';
  const wing = 'field-la5/enemy_la5_crag_wyvern_matriarch_strike';
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [sled]: pack.frames[sled]!, [wing]: pack.frames[wing]! } };
  const { sink, parts } = recorder(.01, 50);
  const crops: number[][] = [];
  for (const card of ['R3', 'S1', 'S4']) {
    const runner = card === 'R3', w = runner ? .7 : .9;
    const hit = (x: number, depth = 1) => item('hazard', {
      form: 'live', rushLand: 'LA5', card, liveAt: 10, endAt: 110,
      liveBox: { x, y: 2, hx: -.4 * depth, hy: .3 * depth, w },
    });
    const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(runner ? sled : wing);
      const f = pack.frames[name]!;
      crops.push([f.w*(ax!+(x0-x)/sx), f.h*(ay!+(y0-y)/sy), f.w*(ax!+(x1-x)/sx), f.h*(ay!+(y1-y)/sy)].map(Math.round));
      sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
    } };
    parts.length = crops.length = 0;
    rush(hit(1), draw);
    expect(parts.length).toBeGreaterThan(0);
    expect(crops).toHaveLength(0);
    hold(cut);
    try {
      for (const now of [10, 22.5, 47.5, 88, 89, 109.99]) {
        const x = 3 - now / 25;
        parts.length = crops.length = 0;
        rush(hit(x), { ...draw, now });
        const shoe = [71,133,123,161], left = [0,18,64,58], right = [261,50,310,94], claw = [115,137,145,165];
        expect(crops).toEqual(runner ? [shoe, shoe] : now <= 88 ? [left, right] : [left, claw, right, claw]);
        expect(parts).toHaveLength(crops.length);
        for (const [i,p] of parts.entries()) for (const v of outline(p, 4)) {
          const dx = v.x - x, dy = v.y - 2;
          expect(Math.abs(-.8*dx + .6*dy)).toBeLessThanOrEqual(.5);
          const across = (-.6*dx - .8*dy) * (i < parts.length/2 ? -1 : 1);
          expect(across).toBeGreaterThan(0);
          expect(across).toBeLessThanOrEqual(w);
        }
      }
      parts.length = crops.length = 0;
      rush(hit(1), { ...draw, now: 110 });
      expect(parts).toHaveLength(0);
      rush(hit(1, .05), draw);
      expect(parts.length).toBeGreaterThan(0);
      parts.length = 0;
      rush(hit(1), cutSink(draw, lessOf([[1, 0, 1]]), .001));
      // Only the first wing fits wholly to the right of this wall.
      expect(crops).toEqual(runner ? [] : [[0,18,64,58]]);
      expect(parts.length).toBeGreaterThan(0);
      for (const p of parts) expect(p.x).toBeGreaterThanOrEqual(1 - 1e-7);
    } finally { drop(cut); }
  }
});
