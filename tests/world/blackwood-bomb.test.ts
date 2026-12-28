import { expect, it } from 'vitest';
import { bombardier } from '../../src/sim/boss/bombardier';
import { backdraftBloom } from '../../src/sim/boss/bombardier-la2';
import { ticksOf } from '../../src/sim/contract/ticks';
import { blackwoodBomb } from '../../src/world/blackwood-bomb';
import { roleFixture } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('peels the Dread Bellows Sack before its last swell, then replaces it with gold splinters', () => {
  const make = (strong: boolean) => roleFixture(frame => bombardier(frame, [backdraftBloom()]), 'Bombardier', strong, 2);
  const { state, kit } = make(true);
  const each = ticksOf(kit.barrel.markS), until = 3*each + ticksOf(kit.barrel.windupS);
  const bulb = item('burst', { look: 'great_barrel', size: kit.barrel.radiusL, stateSince: 0, until });
  const { sink, parts } = recorder();
  expect(blackwoodBomb(make(false).state, bulb, sink)).toBe(false);
  function draw(left: number) {
    parts.length = 0;
    expect(blackwoodBomb(state, { ...bulb, t: 1-left*each/until }, sink)).toBe(true);
    return { skin: parts.find(p => p.colour === 0xffc32e), seam: parts.find(p => p.colour === 0xfff4bb) };
  }
  const early = draw(2.5);
  const peeled = draw(1.5);
  expect(peeled.seam!.sx).toBeGreaterThan(early.seam!.sx);
  expect(peeled.skin!.sx).toBeCloseTo(early.skin!.sx);
  expect(draw(.1).skin!.sx).toBeGreaterThan(early.skin!.sx);
  draw(0);
  expect(parts).toEqual([]);
  const burst = { ...bulb, look: 'great_burst' };
  expect(blackwoodBomb(state, burst, sink)).toBe(true);
  expect(parts.some(p => p.shape === 'tri' && p.colour === early.skin!.colour)).toBe(true);
  parts.length = 0;
  expect(blackwoodBomb(state, { ...burst, t: 1 }, sink)).toBe(true);
  expect(parts).toEqual([]);
});

it('lands the Rotcap bulb on its lock, rolls from the leading edge and leaves only brief splinters and spores', () => {
  const { state, kit } = roleFixture(frame => bombardier(frame, [backdraftBloom()]), 'Bombardier', false, 2);
  const lob = item('burst', { look: 'keg_lob', x: 3, y: 2, x2: -1, y2: -2, t: 1, size: kit.lob.radiusL });
  const { sink, parts } = recorder();
  const plain = roleFixture(frame => bombardier(frame, []), 'Bombardier');
  expect(blackwoodBomb(plain.state, lob, sink)).toBe(false);
  expect(blackwoodBomb(state, { ...lob, form: 'shadow' }, sink)).toBe(false);
  expect(blackwoodBomb(state, { ...lob, kind: 'hazard' }, sink)).toBe(false);
  expect(parts).toEqual([]);
  expect(blackwoodBomb(state, lob, sink)).toBe(true);
  expect(parts[0]).toMatchObject({ x: lob.x, y: lob.y });
  parts.length = 0;
  const roll = { ...lob, look: 'keg_roll', size: .5, angle: Math.PI / 2 };
  expect(blackwoodBomb(state, roll, sink)).toBe(true);
  expect(parts[0]!.y + parts[0]!.sx).toBeCloseTo(roll.y);
  const seam = parts.find(p => p.sx === roll.size && p.sy < .1)!;
  parts.length = 0;
  blackwoodBomb(state, { ...roll, flown: .5 }, sink);
  expect(parts.some(p => p.rot === seam.rot + 1)).toBe(true);
  parts.length = 0;
  expect(blackwoodBomb(state, { ...lob, look: 'keg_set' }, sink)).toBe(true);
  expect(parts.filter(p => p.y === lob.y && p.x !== lob.x).map(p => Math.sign(p.x - lob.x))).toEqual([-1,-1,1,1]);
  parts.length = 0;
  const blast = { ...lob, look: 'keg_blast' };
  expect(blackwoodBomb(state, { ...blast, t: .8 }, sink)).toBe(true);
  expect(new Set(parts.map(p => p.shape))).toEqual(new Set(['tri', 'disc']));
  expect(parts.every(p => Math.hypot(p.x-lob.x, p.y-lob.y) + Math.max(p.sx,p.sy) <= lob.size)).toBe(true);
  parts.length = 0;
  expect(blackwoodBomb(state, blast, sink)).toBe(true);
  expect(parts).toEqual([]);
});
