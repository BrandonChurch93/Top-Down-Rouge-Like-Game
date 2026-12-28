import { expect, it } from 'vitest';
import { warlord } from '../../src/sim/boss/warlord';
import { breakTheSquare, squareOwn } from '../../src/sim/boss/warlord-la8';
import { hostSquare, paintHostSquare } from '../../src/world/host-square';
import { rideTo, until } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { inPart, item, recorder } from './marks/raster';

it.each([[0, 1], [-1, 0], [0, -1], [1, 0]] as const)('leaves the real door clear with rider at %i,%i', (dx, dy) => {
  const f = landFixture(frame => warlord(frame, [breakTheSquare()]), 8, 'Warlord');
  const square = squareOwn(f.fight);
  const p = square.place!;
  expect(hostSquare(f.fight, 0)).toBeNull();
  rideTo(f, { x: p.x + 5*dx, y: p.y + 5*dy });
  until(f, () => square.formed, 'Hierarch posts guards');
  const snapshot = hostSquare(f.fight, f.state.clock.tick)!;
  const { sink, parts } = recorder();
  paintHostSquare(item('ring', snapshot), sink);
  const studs = parts.filter(part => part.shape === 'disc');
  expect(studs).toHaveLength(6);
  for (const post of square.posts) {
    expect(studs.some(s => Math.hypot(s.x - post.x, s.y - post.y) < 1e-6)).toBe(true);
  }
  const half = f.data.number('hierarch.square_L') / 2;
  for (const offset of [-0.75, 0, 0.75]) {
    expect(parts.some(part => inPart(part, p.x - half*dx + offset*dy, p.y - half*dy - offset*dx))).toBe(false);
  }
  square.formed = false;
  square.posts = [];
  expect(hostSquare(f.fight, f.state.clock.tick)).toBeNull();
});
