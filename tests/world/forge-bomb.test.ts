import { expect, it } from 'vitest';
import { bombardier } from '../../src/sim/boss/bombardier';
import { crossfire } from '../../src/sim/boss/bombardier-la6';
import { forgeBomb } from '../../src/world/forge-bomb';
import { roleFixture } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

function forge(strong = false) {
  const sign = crossfire();
  return roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', strong, sign.land);
}

it('lands only the Forge shell at the locked spot and delegates the separate shadow', () => {
  const { state, kit } = forge();
  const { sink, parts } = recorder();
  const lob = item('burst', { look: 'keg_lob', size: kit.lob.radiusL, t: 1, x: 3, y: 2, x2: -2, y2: -1 });
  expect(forgeBomb(state, { ...lob, form: 'shadow' }, sink)).toBe(false);
  expect(forgeBomb({ ...state, boss: { ...state.boss!, own: {} } }, lob, sink)).toBe(false);
  expect(parts).toEqual([]);
  expect(forgeBomb(state, lob, sink)).toBe(true);
  expect(parts[0]).toMatchObject({ x: 3, y: 2, shape: 'disc' });
});

it('rolls behind the front and freezes only the tumble under reduced motion', () => {
  const { state } = forge();
  const roll = (flown: number, reduceMotion: boolean) => {
    const { sink, parts } = recorder();
    const billet = item('burst', { look: 'keg_roll', x: 3, y: 1, angle: Math.PI/2, size: .5, flown });
    forgeBomb({ ...state, options: { ...state.options, reduceMotion } }, billet, sink);
    return parts;
  };
  expect(roll(0, false)[0]).toMatchObject({ x: 3, y: .5 });
  expect(roll(1, false)).not.toEqual(roll(0, false));
  expect(roll(1, true)).toEqual(roll(0, true));
});

it('vents slag upward, burns down the three crucible slots, and leaves no spent burst', () => {
  const { state, kit } = forge(true);
  const paint = (look: string, t: number, size = kit.ring.radiusL) => {
    const { sink, parts } = recorder();
    expect(forgeBomb(state, item('burst', { look, size, t }), sink)).toBe(true);
    return parts;
  };
  expect(paint('keg_set', .5).some(p => p.shape === 'disc')).toBe(true);
  const spray = paint('keg_blast', .3);
  expect(spray.length).toBeGreaterThan(0);
  expect(spray.every(p => p.y < 0)).toBe(true);
  expect(paint('keg_blast', .3, kit.lob.radiusL).some(p => p.y > 0)).toBe(true);
  const counts = [0, 1/3, 2/3].map(t => paint('great_barrel', t, 3.5).filter(p => p.shape === 'box' && p.colour === 0xffedac).length);
  expect(counts).toEqual([3, 2, 1]);
  expect(paint('great_burst', .5, 3.5).length).toBeGreaterThan(0);
  expect(paint('great_burst', 1, 3.5)).toEqual([]);
});
