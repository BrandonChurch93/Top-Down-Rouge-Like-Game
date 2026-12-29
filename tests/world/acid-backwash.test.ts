import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../src/contracts/world';
import { marksman, marksmanOwn } from '../../src/sim/boss/marksman';
import { acidBackwash, acidPool } from '../../src/sim/boss/marksman-la3';
import { listAcidBackwash, paintAcidBackwash } from '../../src/world/acid-backwash';
import { cutSink, lessOf } from '../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { at, rideTo, roleFixture, tick, until, untilPhase } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('hands the striped reservation to live acid and traces the locked retreat rather than following the rider', () => {
  const f = roleFixture(frame => marksman(frame, [acidBackwash()]), 'Marksman', false, 3);
  const ring = f.fight.ring!;
  f.body.pos = at(ring, 2/3, ring.r/2);
  f.body.prev = { ...f.body.pos };
  rideTo(f, at(ring, 5/2, ring.r/3));
  tick(f);
  const bag = marksmanOwn(f.fight);
  const cues = () => {
    const out: WorldItem[] = [];
    listAcidBackwash(f.state, (id, x, y, size) => {
      const cue = item('prop', { id, x, y, size });
      out.push(cue);
      return cue;
    });
    return out;
  };
  const preview = cues();
  expect(preview).toHaveLength(1);
  const { parts, sink } = recorder();
  paintAcidBackwash(preview[0]!, sink);
  expect(parts.some(p => p.shape === 'box')).toBe(true);
  expect(parts.some(p => p.shape === 'sector')).toBe(true);
  until(f, () => {
    const p = f.body.pos;
    rideTo(f, at(p, Math.atan2(ring.y-p.y, ring.x-p.x), f.data.number('marksman.keep_L')));
    return !!acidPool(f.state, f.body);
  }, 'first reserved glob lands');
  const pool = acidPool(f.state, f.body)!.shape;
  expect(pool).toMatchObject({ x: preview[0]!.x, y: preview[0]!.y, r: preview[0]!.size });
  expect(cues()).toEqual([]);
  rideTo(f, at(f.body.pos, 0, .5));
  untilPhase(f, 'tell', 'fallback');
  const { x0, y0, x1, y1 } = bag.leap;
  expect(cues()).toMatchObject([{ form: 'wake', state: 'tell', x: x1, y: y1, x2: x0, y2: y0 }]);
  rideTo(f, at(f.body.pos, Math.PI, 1));
  untilPhase(f, 'strike', 'fallback');
  tick(f);
  expect(cues()).toMatchObject([{ state: 'strike', x: x1, y: y1, x2: f.body.pos.x, y2: f.body.pos.y }]);
  until(f, () => bag.phase !== 'strike', 'surfaced');
  expect(cues()).toEqual([]);
});

it('parts packed Mire water only on the remaining submerged line, behind the same neutral dashes', () => {
  const key = 'floor-la3/pool_2';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const loaded = { ...pack, frames: { [key]: pack.frames[key]! } };
  const paint = (length: number, state = 'strike', wall = false) => {
    const { sink, parts } = recorder();
    const cue = item('prop', { form: 'wake', state, x: 0, y: 0, x2: -.6*length, y2: .8*length, size: .55 });
    let count = 0;
    const out: WorldSink = { ...sink, picture(name, x, y, w, h, angle) {
      expect(name).toBe(key);
      expect(parts).toHaveLength(0);
      for (const u of [-w/2,w/2]) for (const v of [-h/2,h/2]) {
        const px = x + u*Math.cos(angle) - v*Math.sin(angle);
        const py = y + u*Math.sin(angle) + v*Math.cos(angle);
        const d = -.6*px + .8*py;
        expect(d).toBeGreaterThanOrEqual(-1e-9);
        expect(d).toBeLessThanOrEqual(length + 1e-9);
        expect(Math.abs(.8*px + .6*py)).toBeLessThan(cue.size);
      }
      count++;
    } };
    paintAcidBackwash(cue, wall ? cutSink(out, lessOf([[1,0,0]]), .001) : out);
    return { count, parts };
  };
  const lengths = [4, .17, .051];
  const bare = lengths.map(d => paint(d));
  hold(loaded);
  try {
    lengths.forEach((d, i) => {
      expect(bare[i]!.count).toBe(0);
      expect(paint(d)).toEqual({ count: 1, parts: bare[i]!.parts });
      expect(paint(d, 'tell')).toEqual(bare[i]);
    });
    expect(paint(0).count).toBe(0);
    expect(paint(.17, 'strike', true).count).toBe(0);
  } finally { drop(loaded); }
});
