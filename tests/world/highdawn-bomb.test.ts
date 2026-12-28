import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { bombardier } from '../../src/sim/boss/bombardier';
import { snagTheChain } from '../../src/sim/boss/bombardier-la8';
import { highdawnBomb } from '../../src/world/highdawn-bomb';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { roleFixture } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

function bearer(strong = false) {
  const sign = snagTheChain();
  return roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', strong, sign.land);
}

it('lands the painted coal on the locked point and leaves shadow, bowl, chain and other fights alone', () => {
  const { state, kit } = bearer();
  const lob = item('burst', { look: 'keg_lob', x: 3, y: 2, x2: -1, y2: -2, t: 1, size: kit.lob.radiusL });
  const { sink, parts } = recorder();
  const pictures: Parameters<WorldSink['picture']>[] = [];
  const draw = { ...sink, picture: (...args: Parameters<WorldSink['picture']>) => { pictures.push(args); } };
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const key = 'fx-cinder/cinder';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(cut);
  try {
    for (const look of ['keg_chain', 'keg_roll']) expect(highdawnBomb(state, { ...lob, look }, draw)).toBe(false);
    expect(highdawnBomb(state, { ...lob, form: 'shadow' }, draw)).toBe(false);
    const plain = roleFixture(frame => bombardier(frame, []), 'Bombardier');
    expect(highdawnBomb(plain.state, lob, draw)).toBe(false);
    expect(highdawnBomb(state, lob, draw)).toBe(true);
    expect(parts).toEqual([]);
    expect(pictures).toHaveLength(1);
    expect(pictures[0]!.slice(0, 3)).toEqual([key, lob.x, lob.y]);
    expect(pictures[0]![8]).toBeGreaterThan(.5);
    expect(highdawnBomb(state, { ...lob, look: 'keg_set' }, draw)).toBe(true);
    expect(pictures[1]![5]).toBeCloseTo(Math.PI/2);
    expect(highdawnBomb(state, { ...lob, look: 'keg_blast', t: .4 }, draw)).toBe(true);
    expect(pictures.slice(2).length).toBeGreaterThan(1);
    expect(pictures.slice(2).every(p => p[0] === key && p[7] === .6)).toBe(true);
  } finally { drop(cut); }
});

it('lights the Great Censer holes in order instead of burning down the Keep fuses', () => {
  const { state } = bearer(true);
  const cores = [0, .5, .99].map(t => {
    const { sink, parts } = recorder();
    expect(highdawnBomb(state, item('burst', { look: 'great_barrel', size: 2, t }), sink)).toBe(true);
    return parts.filter(p => p.colour === 0xffec9f).map(p => p.x);
  });
  expect(cores.map(c => c.length)).toEqual([1, 2, 3]);
  expect(cores[2]).toEqual([...cores[2]!].sort((a, b) => a-b));
});
