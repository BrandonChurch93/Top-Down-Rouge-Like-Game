import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { reave } from '../../../src/world/marks/reave';
import { reaveLA4 } from '../../../src/world/marks/reave-la4';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, reader, recorder, sidesOf } from './raster';

it('sweeps only the painted Khopesh metal during live W3 and holds it under Reduce Motion', () => {
  const key = 'field-la4/enemy_la4_sand_khan_of_the_jackals_strike';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const attack = item('hazard', { card: 'W3', reaveLand: 'LA4', form: 'live', liveAt: 20, endAt: 30 });
  const fan = { kind: 'wedge', dir: 0, half: .8, x: 0, y: 0, r: 1, hole: 0 } as const;
  const n = paintNumbers();
  function draw(now: number, flags = 0) {
    const { sink } = recorder(.01, now);
    const poses: number[][] = [];
    sink.picture = (name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, _cut, bend) => {
      expect([name, alpha]).toEqual([key, 1]);
      const { positions, indices, uvs } = recoilChart(bend!, sx, sy, rot, ax!, ay!);
      expect(indices.length).toBeGreaterThan(0);
      for (const i of indices) {
        const u = uvs[2*i]! * 305, v = uvs[2*i+1]! * 320;
        expect(u >= 121 && u <= 233 && v >= 193 && v <= 240).toBe(true);
        const d = Math.hypot(positions[2*i]!, positions[2*i+1]!);
        expect(d).toBeLessThan(.19);
        expect(d).toBeGreaterThan(.04);
      }
      poses.push([x, y, rot]);
    };
    reave({ ...attack, flags }, fan, sink, n);
    return poses;
  }
  hold(sheet);
  try {
    expect(draw(20)).toHaveLength(1);
    expect(draw(29)).not.toEqual(draw(20));
    expect(draw(30)).toEqual([]);
    expect(draw(20, REDUCE_MOTION_BIT)).toEqual(draw(25));
    const { sink, parts } = recorder(.01, 25);
    reave(attack, fan, cutSink(sink, lessOf([[1, 0, .76]]), .001), n);
    expect(parts.some(p => p.colour === 0xc47c39)).toBe(true);
  } finally { drop(sheet); }
});

it('Khopesh Hook curls back inside the supplied contact diameter without closing across the hollow', () => {
  const x = -2.3, y = 1.9, span = .73;
  for (const angle of [0, 1.7, -2.8]) {
    let previous = Infinity;
    for (let tick = 0; tick <= 12; tick++) {
      const { sink, parts } = recorder();
      reaveLA4(sink, x, y, angle, span, tick / 12);
      const ink = reader(parts);
      expect(ink(x, y)).toBe(0);
      expect(ink(x + .23*span*Math.cos(angle), y + .23*span*Math.sin(angle))).toBeGreaterThan(0);
      let hook = Infinity;
      for (const part of parts) {
        const { sides, arcs } = sidesOf(part);
        for (const { ax, ay, bx, by } of sides) {
          const dx = ax - x, dy = ay - y;
          expect(Math.hypot(dx, dy)).toBeLessThan(span / 2);
          expect(Math.hypot(bx - x, by - y)).toBeLessThan(span / 2);
          if (dy*Math.cos(angle) - dx*Math.sin(angle) > .3*span)
            hook = Math.min(hook, dx*Math.cos(angle) + dy*Math.sin(angle));
        }
        for (const a of arcs) {
          // Besides the endpoints, the antipode of the stamp centre is
          // the only possible maximum on the curved portion.
          const d = Math.atan2(a.y - y, a.x - x) - (a.from + a.to)/2;
          if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) <= (a.to - a.from)/2)
            expect(Math.hypot(a.x - x, a.y - y) + a.r).toBeLessThan(span/2);
        }
      }
      expect(hook).toBeLessThan(previous);
      previous = hook;
    }
  }
});
