import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { elites } from '../../../src/sim/enemies/elites/index';
import { ashenFinality } from '../../../src/world/marks/ashen-finality';
import { cardOf } from '../../../src/world/marks/paint';
import { makeEliteBed } from '../../sim/enemies/elites/bed';
import { recorder } from './raster';

it('uses the veteran death disk and leaves the double rim clear throughout the live pulse', () => {
  const bed = makeEliteBed('Dread Champion', false, true);
  bed.rider(2, 0);
  elites.died!(bed.state, bed.ctx, bed.e, bed.host, null);
  bed.leave();
  const h = bed.hazards().find(h => h.own['stays'] === true)!;
  expect(h).toMatchObject({ card: 'X-Cleave Finish, Dread Champion', class: 'Hit', clip: 'walls', phase: 'tell' });
  bed.step(h.liveAt - bed.state.clock.tick);
  const row = new SceneModel().list(bed.state, .5).find(it => it.kind === 'hazard' && it.id === h.id && !it.line)!;
  expect(row).toMatchObject({ form: 'live', card: h.card, liveAt: h.liveAt, endAt: h.endAt });
  const card = cardOf(row);
  if (card.kind !== 'round' || h.shape.kind !== 'circle') throw Error('Expected the death disk, not a cleave');
  expect(card.hole).toBe(0);
  expect(card.r).toBe(h.shape.r);
  const { x, y, r } = card;
  const draw = (t: number) => {
    const { sink, parts } = recorder();
    ashenFinality(sink, x, y, r, t);
    return parts;
  };
  expect(draw(-.01)).toHaveLength(0);
  expect(draw(1)).toHaveLength(0);
  expect(draw(.5)).toEqual(draw(.5));
  expect(draw(0)).not.toEqual(draw(.5));
  for (let tick = h.liveAt; tick < h.endAt; tick++) {
    const parts = draw((tick - h.liveAt) / (h.endAt - h.liveAt));
    expect(parts.some(p => p.x === x && p.y === y && p.colour === 0xfff4c5)).toBe(true);
    for (const p of parts) {
      const reach = p.shape === 'disc' ? Math.max(p.sx, p.sy) : Math.hypot(p.sx, p.sy) / 2;
      expect(Math.hypot(p.x-x, p.y-y) + reach).toBeLessThan(.83*r);
    }
  }

  const key = 'field-la6/enemy_la6_dread_champion';
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const impact = (t: number, flags = 0, wall = false) => {
    const { sink, parts } = recorder(0, h.liveAt + t * (h.endAt - h.liveAt));
    const paint: PictureSink = { ...sink, part(name, px, py, sx, sy, rot, tint, alpha, ax, ay, add, l, top, right, b) {
      expect([name, alpha, add]).toEqual([key, 1, false]);
      const crop = [320*(ax! + (l-px)/sx), 198*(ay! + (top-py)/sy),
        320*(ax! + (right-px)/sx), 198*(ay! + (b-py)/sy)].map(Math.round);
      expect([[283, 110, 319, 134], [255, 103, 285, 127]]).toContainEqual(crop);
      const reach = Math.hypot(right-px, b-py);
      expect(Math.hypot(px-x, py-y) + reach).toBeLessThan(.83*r);
      if (wall) expect(px-reach).toBeGreaterThan(x);
      sink.add('box', px, py, right-l, b-top, rot, tint, alpha);
    } };
    eliteContact({ ...row, flags }, card, wall ? cutSink(paint, lessOf([[1, 0, x]]), .001) : paint);
    return parts;
  };
  expect(impact(.5)).toEqual(draw(.5));
  hold(sheet);
  try {
    for (let tick = h.liveAt; tick < h.endAt; tick++) {
      const t = (tick - h.liveAt) / (h.endAt - h.liveAt);
      const painted = impact(t);
      expect(painted.filter(p => p.shape !== 'box')).toEqual(draw(t).filter(p => p.shape !== 'box'));
      const shards = painted.filter(p => p.shape === 'box');
      const bare = draw(t).filter(p => p.shape === 'box' && p.colour === 0x1c141b);
      expect(shards).toHaveLength(7);
      shards.forEach((p, i) => {
        const old = bare[i]!;
        expect(p.x).toBeCloseTo(old.x);
        expect(p.y).toBeCloseTo(old.y);
        expect(p.rot).toBeCloseTo(old.rot + Math.PI/2);
        expect(p.colour).toBe(Math.round(255*(1-.68*t*t))*0x010101);
      });
    }
    expect(impact(0, REDUCE_MOTION_BIT)).toEqual(impact(.5));
    expect(impact(1)).toEqual([]);
    const clipped = impact(0, 0, true);
    expect(clipped.some(p => p.colour === 0x695355)).toBe(true);
    expect(clipped.some(p => p.colour === 0xffffff)).toBe(true);
  } finally { drop(sheet); }
});
