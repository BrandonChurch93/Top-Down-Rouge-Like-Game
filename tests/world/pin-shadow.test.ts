import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../src/scenes/level/table';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { pinTheShadow, shadowOf, shadowOwn } from '../../src/sim/boss/runner-la7';
import { pinShadow, pinShadowOf } from '../../src/world/pin-shadow';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { at, rideTo, tick } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { item, recorder } from './marks/raster';

it.each([false, true])('the painted head pins the actual LA7 Runner and vanishes at release (Dread: %s)', strong => {
  const f = landFixture(frame => runner(frame, [pinTheShadow()]), 7, 'Runner', strong);
  const read = () => pinShadowOf(f.state, f.fight);
  expect(read()).toBeNull();
  const close = f.body.radius + f.data.number('rider_body_radius_L');
  const follow = () => {
    rideTo(f, at(f.body.pos, runnerOwn(f.fight).head + Math.PI, close));
    tick(f);
  };
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !shadowOwn(f.fight).stretch; i++) follow();
  for (let i = 0; i < 3; i++) {
    const actual = shadowOf(f.ctx, f.fight, f.body)!;
    const row = read()!;
    expect(row.picture).toBe(strong ? 2 : 1);
    expect({ x: row.x, y: row.y }).toEqual(actual.head);
    expect(row.size).toBeCloseTo(Math.hypot(actual.head.x - actual.end.x, actual.head.y - actual.end.y));
    const { sink, parts } = recorder();
    pinShadow(item('warning', row), sink);
    const head = parts.find(p => p.shape === 'disc' && p.sx === row.size)!;
    expect([head.x, head.y]).toEqual([actual.head.x, actual.head.y]);
    expect(parts.filter(p => p.shape === 'tri' && p.sy > .5 * row.size)).toHaveLength(2);
    expect(parts.filter(p => p.shape === 'diamond')).toHaveLength(3);
    expect(parts.every(p => ['disc', 'tri', 'diamond'].includes(p.shape))).toBe(true);
    if (i < 2) follow();
    else {
      rideTo(f, { x: head.x, y: head.y });
      tick(f);
    }
  }
  expect(shadowOwn(f.fight).pinned).toBe(true);
  expect(f.fight.open).toBe(true);
  expect(read()).not.toBeNull();
  for (let i = 0; i < limit && f.fight.open; i++) tick(f);
  expect(read()).toBeNull();
});

it('mirrors just the loaded Hob head along the stretch and binds the real pin above it', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  for (const picture of [1, 2]) {
    const key = (picture === 2 ? 'field-la7-dread/' : 'field-la7/') + 'enemy_la7_hob_horse_thief';
    const art = { ...pack, frames: { [key]: pack.frames[key]! } };
    hold(art);
    try {
      for (const dx of [-2, 2]) for (const t of [0, 1]) {
        const { sink, parts } = recorder();
        const row = item('warning', { look: 'pinShadow', picture, x: 3, y: 4, x2: 3-dx, y2: 2.5, size: .5, t });
        let heads = 0;
        const part: PictureSink['part'] = (frame, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) => {
          heads++;
          expect(frame).toBe(key);
          expect([x, y]).toEqual([row.x, row.y]);
          expect(Math.sign(sx)*Math.cos(rot)).toBeCloseTo(dx/2.5);
          expect(Math.sign(sx)*Math.sin(rot)).toBeCloseTo(1.5/2.5);
          expect(Math.cos(rot)).toBeGreaterThan(0);
          expect(x1-x0).toBeCloseTo(2*row.size);
          expect((ax! - (x1-x0)/2/Math.abs(sx))*320).toBeCloseTo(132);
          expect((ay! + (y1-y0)/2/sy)*290).toBeCloseTo(34);
          expect(parts.some(p => p.shape === 'diamond')).toBe(false);
        };
        pinShadow(row, Object.assign(sink, { part }));
        expect(heads).toBe(1);
        expect(parts.some(p => p.shape === 'tri')).toBe(false);
        const glints = parts.filter(p => p.shape === 'diamond' && p.colour === 0xe1e7df);
        expect(glints).toHaveLength(3);
        expect(glints.every(p => p.x === row.x && p.y === row.y)).toBe(t === 1);
      }
    } finally { drop(art); }
  }
});
