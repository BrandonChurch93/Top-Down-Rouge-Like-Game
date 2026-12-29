import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { stepHz } from '../../src/sim/contract/ticks';
import { warlord } from '../../src/sim/boss/warlord';
import { breakTheSquare, squareOwn } from '../../src/sim/boss/warlord-la8';
import { hostBreak, hostSquare, paintHostSquare } from '../../src/world/host-square';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { rideTo, until } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { inPart, item, recorder } from './marks/raster';

const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
const pillar = 'props-la8/pillar';
const sheet = { ...pack, frames: { [pillar]: pack.frames[pillar]! } };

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
  const now = f.state.clock.tick;
  function check(row: typeof snapshot | NonNullable<ReturnType<typeof hostBreak>>, separation: number) {
    const posts: number[] = [];
    const paint: WorldSink = { ...sink, picture(key, x, y, width, height, turn, tint, alpha, ax, ay) {
      expect([key, tint, alpha, ax, ay]).toEqual([pillar, 0xffffff, 1, .5, .5]);
      const along = (x - p.x)*dy - (y - p.y)*dx;
      posts.push(along);
      expect((x - p.x)*dx + (y - p.y)*dy).toBeCloseTo(-half + ('state' in row ? .12 : -.2));
      const extent = Math.abs(Math.cos(turn)*dy - Math.sin(turn)*dx) * width/2 +
        Math.abs(Math.sin(turn)*dy + Math.cos(turn)*dx) * height/2;
      expect(Math.abs(along) - extent).toBeGreaterThan(half - .15);
    } };
    parts.length = 0;
    paintHostSquare(item('ring', row), paint);
    expect(posts).toHaveLength(2);
    expect(posts[0]).toBeCloseTo(-separation);
    expect(posts[1]).toBeCloseTo(separation);
  }
  hold(sheet);
  try {
    square.align = { from: now - 10, until: now };
    check(hostSquare(f.fight, now)!, half);
    expect(parts.filter(p => p.shape === 'disc')).toHaveLength(6);
    square.formed = false;
    square.posts = [];
    square.brokeAt = now;
    expect(hostSquare(f.fight, now)).toBeNull();
    for (const t of [0, .5, .95]) {
      check(hostBreak(f.fight, now + t * .5 * stepHz())!, half + .14 + .36*t);
      expect(parts.every(p => p.shape === 'diamond')).toBe(true);
    }
    expect(hostBreak(f.fight, now + .5 * stepHz())).toBeNull();
  } finally { drop(sheet); }
});
