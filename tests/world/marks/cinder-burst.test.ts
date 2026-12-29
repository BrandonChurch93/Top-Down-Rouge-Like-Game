import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { cinderBurst } from '../../../src/world/marks/cinder-burst';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { cardOf, hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { makeEliteBed, runOut, start } from '../../sim/enemies/elites/bed';
import { recorder } from './raster';

it('fits the separately warned Graze disk where the veteran’s third orb stops', ({ onTestFinished }) => {
  const key = 'field-la6/enemy_la6_brimstone_warlock_tell';
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  hold(sheet);
  onTestFinished(() => drop(sheet));
  let previous = Infinity;
  const heading = 'Tri-Orb Barrage, Brimstone Warlock';
  const bed = makeEliteBed('Brimstone Warlock', false, true);
  const d = (eliteNumber(heading, 'rangeFrom_L') + eliteNumber(heading, 'range_L')) / 2;
  bed.rider(d, 0);
  const model = new SceneModel();
  const draws = new Set<number>();
  const warningKeys = new Set<number>();
  runOut(bed, start(bed, heading), () => {
    if (bed.bag().act === 2) bed.rider(0, d);
    const h = bed.hazards().find(h => h.card === heading && h.shape.kind === 'circle');
    if (!h) return;
    const row = model.list(bed.state, .5).find(it => it.kind === 'hazard' && it.id === h.id && !it.line)!;
    if (h.phase === 'spent') { expect(row).toBeUndefined(); return; }
    expect(row).toMatchObject({ card: heading, look: 'circle.Graze', form: h.phase, liveAt: h.liveAt, endAt: h.endAt });
    const ground = recorder(0, bed.state.clock.tick);
    const widths: number[] = [];
    const out: typeof ground.sink & Pick<PictureSink, 'part'> = { ...ground.sink,
      part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect([name, x, y, rot, tint, alpha]).toEqual([key, row.x, row.y, 0, 0xffffff, 1]);
        expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([274, 314]);
        expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([33, 73]);
        const iron = ground.parts.at(-1)!;
        expect(iron).toMatchObject({ shape: 'disc', x, y, colour: 0x210e20 });
        expect(Math.hypot(x1-x, y1-y)).toBeLessThan(iron.sx);
        widths.push(x1-x0);
      },
    };
    hazard(row, out);
    if (h.phase === 'tell') {
      expect(widths).toHaveLength(0);
      const points = ground.parts.filter(p => p.shape === 'tri');
      expect(new Set(points.map(p => p.rot)).size).toBe(8);
      warningKeys.add(points[0]!.sx);
      return;
    }
    expect(warningKeys.size).toBe(3);
    expect(widths).toHaveLength(1);
    expect(widths[0]!).toBeLessThan(previous);
    previous = widths[0]!;
    expect(new Set(ground.parts.filter(p => p.shape === 'tri').map(p => p.rot)).size).toBe(8);
    const card = cardOf(row);
    if (card.kind !== 'round' || h.shape.kind !== 'circle') throw Error('Expected the Orb 3 disk');
    expect(card.hole).toBe(0);
    expect(card.x).toBeCloseTo(eliteNumber(heading, 'travel_L'));
    expect(card.r).toBe(h.shape.r);
    const { x, y, r } = card;
    ground.parts.length = 0;
    cinderBurst(cutSink(out, keepOf([[1, 0, x]]), .001), x, y, r, 0);
    expect(widths).toHaveLength(1);
    expect(ground.parts.some(p => p.colour === 0xde1647)).toBe(true);
    const { sink, parts } = recorder();
    cinderBurst(sink, x, y, r, (bed.state.clock.tick - h.liveAt) / (h.endAt - h.liveAt));
    expect(new Set(parts.filter(p => p.shape === 'tri').map(p => p.rot)).size).toBe(8);
    for (const p of parts) {
      const reach = p.shape === 'disc' ? p.sx : Math.hypot(p.sx, p.sy)/2;
      expect(Math.hypot(p.x-x, p.y-y) + reach).toBeLessThan(.82*r);
    }
    draws.add(h.id);
  });
  expect(draws.size).toBe(1);
  const { sink, parts } = recorder();
  cinderBurst(sink, 0, 0, 1, 1);
  expect(parts).toHaveLength(0);
});
