import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { notchMarks } from '../../../src/world/marks/notch';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { chainTell } from '../../../src/world/marks/tell-a6';
import { item, recorder } from './raster';

const n = paintNumbers(true);
const w = widths(n, .025, true, .0125);
const fan = { kind: 'wedge', x: 1, y: -3, r: 3.1, hole: 0, half: 50 * Math.PI / 180, dir: 3.7 } as const;
const disk = { kind: 'round', x: 4, y: 2, r: 1.4, hole: 0 } as const;

function draw(t: number, age: number, flags = 0, card: Card = fan, form = 'tell') {
  const { parts, sink } = recorder(0, 100 + age);
  const strikeBeat = card.kind === 'round' ? 1 : 2;
  const row = item('hazard', { card: 'A6', form, liveAt: 100, t, flags, strikeBeat,
    mark: strikeBeat === 2 ? 'sweep.head' : undefined });
  const painted = chainTell(row, card, sink, n, w);
  const front = parts.splice(0);
  const layer = (colour: number): Lay => (s, x, y, sx, sy, rot, p0, p1) =>
    sink.add(s, x, y, sx, sy, rot, colour, 1, p0, p1);
  if (form === 'tell') notchMarks(card, strikeBeat, layer(n.edge), layer(n.palette.bright), n.outsetL, w);
  return { painted, front, notches: parts.filter(p => p.shape === 'sector') };
}

describe('Hung Chain', () => {
  it('leaves the landing ring to the disk painter and the live head to sweepStrike', () => {
    const first = draw(.5, -45, 0, disk);
    expect(first.painted).toBe(false);
    expect(first.front).toEqual([]);
    expect(first.notches.filter(p => p.colour === n.palette.bright)).toHaveLength(1);
    expect(draw(1, ticksOf(.85), 0, fan, 'live')).toEqual({ painted: false, front: [], notches: [] });
  });

  it('keeps a separate crescent increasing past disk drop and rebound, clear of both order notches', () => {
    const lock = draw(0, -ticksOf(1.5));
    expect(lock.notches.filter(p => p.colour === n.palette.bright)).toHaveLength(2);
    let previous = 0;
    for (const frame of [lock, draw(1, 0), draw(1, ticksOf(.4)), draw(1, ticksOf(.85) - 1)]) {
      expect(frame.painted).toBe(true);
      expect(frame.notches).toEqual(lock.notches);
      expect(frame.front.map(p => p.colour)).toEqual([n.edge, n.palette.bright]);
      const [dark, pale] = frame.front;
      expect(pale!.sx).toBeGreaterThan(previous);
      previous = pale!.sx;
      expect(dark!.rot).toBe(fan.dir);
      expect(dark!.p0).toBeLessThan(fan.half);
      expect(dark!.sx).toBeLessThan(Math.min(...frame.notches.map(p => p.sx * p.p1)));
    }
  });

  it('holds reduced-motion steps while waiting for the sweep and declines impossible fits', () => {
    expect(draw(1, 0, REDUCE_MOTION_BIT)).toEqual(draw(1, ticksOf(.4), REDUCE_MOTION_BIT));
    expect(draw(1, ticksOf(.85) - 1, REDUCE_MOTION_BIT).front[0]!.sx)
      .toBeGreaterThan(draw(1, 0, REDUCE_MOTION_BIT).front[0]!.sx);
    expect(draw(.5, 0, 0, { ...fan, half: .001 }).front).toEqual([]);
  });
});
