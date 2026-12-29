import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('snaps the Gloam Hound muzzle inside the moving G2 cap and keeps a cuttable bite at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const open = 'body-la7-giant-gloam-hound/pounce-tell-3';
  const shut = 'body-la7-giant-gloam-hound/pounce-recovery-1';
  const cut = { ...pack, frames: { [open]: pack.frames[open]!, [shut]: pack.frames[shut]! } };
  const liveCapsule = { x0: 1, y0: 0, x1: 2, y1: 1, r: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA7', card: 'G2', liveAt: 30, endAt: 38,
    liveCapsule, pounceAngle: Math.PI / 4 });
  const { sink, parts } = recorder(.01, 34);
  const jaws = new Set<string>();
  const draw: PictureSink = { ...sink, part(name, x, y, sx, _sy, rot, _tint, _alpha, ax, _ay, _add, x0, y0, x1, y1) {
    jaws.add(name);
    const frame = pack.frames[name]!;
    expect(Math.round(frame.w * (ax! + (x0 - x) / sx))).toBeGreaterThanOrEqual(119);
    for (const u of [x0 - x, x1 - x]) for (const v of [y0 - y, y1 - y]) {
      const dx = x - liveCapsule.x1 + u * Math.cos(rot) - v * Math.sin(rot);
      const dy = y - liveCapsule.y1 + v * Math.cos(rot) + u * Math.sin(rot);
      expect(Math.hypot(dx, dy)).toBeLessThan(liveCapsule.r);
    }
  } };
  hold(cut);
  try {
    for (let now = 30; now < 38; now++) {
      rush(attack, { ...draw, now });
      expect([...jaws]).toEqual([now < 36 ? open : shut]);
      jaws.clear();
    }
    rush({ ...attack, form: 'tell' }, draw);
    rush(attack, { ...draw, now: 38 });
    expect(parts).toHaveLength(0);
    rush(attack, cutSink(draw, lessOf([[1, 0, 2]]), .001));
    expect(jaws.size).toBe(0);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
  parts.length = 0;
  rush(attack, draw);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
