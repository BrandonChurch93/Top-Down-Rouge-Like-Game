import { expect, it } from 'vitest';
import { glacierWarning } from '../../../src/world/marks/arena-warning';
import { NEUTRAL } from '../../../src/world/marks/numbers';
import { inPart, item, recorder } from './raster';

it('F3 marks the future wall in separate runs with open arms pointing into safe ground, then clears', () => {
  const rim = item('warning', { id: -1, look: 'neutral', shape: 'ring', x: 2, y: -3, size: 8, size2: 6.25 });
  const { sink, parts } = recorder(1 / 64);
  glacierWarning(rim, sink);
  const painted = (x: number, y: number) => parts.some(p => inPart(p, rim.x + x, rim.y + y));
  expect(parts.every(p => p.colour === NEUTRAL.outer || p.colour === NEUTRAL.inner)).toBe(true);
  expect(painted(6.32, 0)).toBe(true);
  expect(painted(6.32 * Math.cos(Math.PI / 12), 6.32 * Math.sin(Math.PI / 12))).toBe(false);
  expect(painted(6, 0)).toBe(false);
  // Right-hand bracket: the apex is closer to the centre than either tip.
  expect(painted(6.92, 0)).toBe(true);
  expect(painted(7.5, -0.58)).toBe(true);
  expect(painted(7.5, 0.58)).toBe(true);
  expect(painted(7.5, 0)).toBe(false);
  parts.length = 0;
  glacierWarning({ ...rim, size: rim.size2 }, sink);
  expect(parts).toHaveLength(0);
});
