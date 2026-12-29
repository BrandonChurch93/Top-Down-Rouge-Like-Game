import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cardBox } from '../../../src/sim/enemies/hand';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { turnbackRam } from '../../../src/world/marks/turnback-ram';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { inPart, item, recorder } from './raster';

it('LA1 fits the painted brow and both horns to the swept sliver and restores cuttable iron at a wall', () => {
  const key = 'body-la1-battering-rammer/strike-2';
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  const lane = { kind: 'lane', square: true, x: 0, y: 0, x2: 3.2, y2: 0, r: .375 } as const;
  function draw(depth: number, wall = false) {
    const liveBox = cardBox(2, 3, 2 - .6*depth, 3 + .8*depth, lane.r);
    const hit = item('hazard', { card: 'Ram, Telegraphed Charger', mark: 'lane', form: 'live',
      liveAt: 10, endAt: 43, liveBox, contactLand: 'LA1' });
    const { sink, parts } = recorder(0, 10);
    const centres: number[][] = [];
    const part: PictureSink['part'] = (frame, x, y, sx, _sy, rot, _tint, _alpha, _ax, _ay, _add, x0, y0, x1, y1) => {
      expect(frame).toBe(key);
      const dx = x-liveBox.x, dy = y-liveBox.y;
      centres.push([(-.6*dx+.8*dy)/depth, (-.8*dx-.6*dy)/lane.r, Math.sign(sx)]);
      for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
        const px = dx + u*Math.cos(rot) - v*Math.sin(rot);
        const py = dy + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.abs(-.6*px+.8*py)).toBeLessThan(depth/2);
        expect(Math.abs(-.8*px-.6*py)).toBeLessThan(lane.r);
      }
    };
    const into = Object.assign(sink, { part });
    turnbackRam(hit, lane, wall ? cutSink(into, lessOf([[1, 0, liveBox.x]]), .001) : into);
    return { centres, parts };
  }
  const clipped = draw(.847, true);
  expect(clipped.parts.length).toBeGreaterThan(0);
  hold(art);
  try {
    for (const depth of [.097, .847]) {
      const { centres, parts } = draw(depth);
      expect(centres.some(([u, v]) => u! > .3 && Math.abs(v!) < .01)).toBe(true);
      for (const side of [-1, 1]) {
        expect(centres.some(([, v, sign]) => side*v! > .7 && sign === side)).toBe(true);
      }
      expect(parts.some(p => p.shape === 'tri' && p.colour === 0x23191a)).toBe(true);
    }
    expect(draw(.847, true)).toEqual(clipped);
  } finally { drop(art); }
});

it.each([
  ['LA1', 0, true],
  ['LA4', .71, false],
  ['LA5', .50, false],
  ['LA6', 0, true],
  ['LA8', 0, true],
] as const)('%s keeps the leading gear on the swept edge through the launch axis change', (contactLand, tip, solid) => {
  const lane = { kind: 'lane', square: true, x: 0, y: 0, x2: 3.2, y2: 0, r: .375 } as const;
  for (const depth of [.097, .847]) {
    const liveBox = cardBox(2, 3, 2 - .6*depth, 3 + .8*depth, .375);
    const hit = item('hazard', { card: 'Ram, Telegraphed Charger', mark: 'lane', form: 'live',
      liveAt: 10, endAt: 43, liveBox, contactLand });
    const { sink, parts } = recorder(0, 10);
    turnbackRam(hit, lane, sink);
    const lit = (u: number, v: number) => parts.some(p => inPart(p, 2 - .6*u - .8*v, 3 + .8*u - .6*v));
    for (const side of [-1, 1]) expect(lit(.95*depth, side*tip*.375)).toBe(true);
    expect(lit(.95*depth, 0)).toBe(solid);
    // Either cheek must still read outside the torso, fore and aft of the old studs.
    if (contactLand === 'LA1') for (const side of [-1, 1]) {
      expect(lit(.45*depth, side*.73*.375)).toBe(true);
      expect(lit(.84*depth, side*.73*.375)).toBe(true);
    }
    if (contactLand === 'LA5') expect(lit(.75*depth, .5*.375)).toBe(false);
    if (contactLand === 'LA8') expect(lit(.65*depth, .75*.375)).toBe(false);
    if (contactLand === 'LA6') expect(lit(.70*depth, .58*.375)).toBe(true);
    expect(lit(.05*depth, 0)).toBe(false);
    for (const p of parts) {
      const dx = p.x - liveBox.x, dy = p.y - liveBox.y;
      const scale = p.shape === 'disc' || p.shape === 'annulus' ? 1 : .5;
      expect(Math.abs(-.6*dx + .8*dy) + scale*p.sx).toBeLessThanOrEqual(depth/2);
      expect(Math.abs(-.8*dx - .6*dy) + scale*p.sy).toBeLessThanOrEqual(.375);
    }
    parts.length = 0;
    for (const other of [{ form: 'tell' }, { seen: 'spent' }, { mark: undefined }, { liveBox: undefined },
      { endAt: 10 }, { rushLand: 'LA1' }, { contactLand: undefined }, { contactLand: 'LA3' },
      { card: 'Turnback Ram, elite Telegraphed Charger' }] as const)
      turnbackRam({ ...hit, ...other }, lane, sink);
    expect(parts).toHaveLength(0);
  }
});
