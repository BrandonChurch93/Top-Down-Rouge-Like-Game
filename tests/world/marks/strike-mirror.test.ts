import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { mirrorStrike } from '../../../src/world/marks/strike-mirror';
import { item, recorder, sidesOf, type Part } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 64, true, 1 / 96);
const disk = { kind: 'round', x: 3, y: -4, r: 1.1, hole: 0 } as const;
const radius = (p: Part) => Math.hypot(p.x - disk.x, p.y - disk.y);

function draw(card: string, seconds: number, change: Partial<WorldItem> = {}) {
  const { sink, parts } = recorder(0, 100 + ticksOf(seconds));
  const row = item('hazard', { lordMark: true, card, form: 'live', liveAt: 100, ...change });
  const target = { ...disk, r: card === 'G5' ? 1.15 : 1.1 };
  mirrorStrike(row, target, sink, n, w);
  const limit = target.r - Math.max(0, w.dark + w.pale - n.outsetL);
  for (const p of parts) {
    if (p.shape === 'disc') expect(radius(p) + p.sx).toBeLessThan(limit);
    else for (const s of sidesOf(p).sides) {
      expect(Math.hypot(s.ax - disk.x, s.ay - disk.y)).toBeLessThan(limit);
    }
  }
  return parts;
}

it('closes G5 thorns and splinters G7 outward once, holding through the live extension', () => {
  for (const code of ['G5', 'G7']) {
    const first = draw(code, code === 'G5' ? .28 : 0);
    const hold = draw(code, .6);
    const tip = (parts: Part[]) => radius(parts.find(p => p.shape === 'tri' && p.colour !== n.edge)!);
    expect(hold.some(p => p.colour === n.edge)).toBe(true);
    expect(Math.sign(tip(hold) - tip(first))).toBe(code === 'G5' ? -1 : 1);
    expect(draw(code, code === 'G5' ? .9 : 2)).toEqual(hold);
    expect(draw(code, .28, { flags: REDUCE_MOTION_BIT })).toEqual(hold);
  }
});

it('never decorates a copy, a reused card, a tell, a spent disk or its edge pass', () => {
  for (const code of ['G5', 'G7']) {
    for (const change of [{ kind: 'enemy' }, { pale: .4 }, { lordMark: undefined },
      { form: 'tell' }, { seen: 'spent' }, { edges: true }] as const) {
      expect(draw(code, .5, change)).toEqual([]);
    }
  }
  expect(draw('G3', .5)).toEqual([]);
});
