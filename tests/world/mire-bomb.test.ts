import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { fuseCard } from '../../src/world/marks/numbers';
import { bombardier } from '../../src/sim/boss/bombardier';
import { falseMoorings } from '../../src/sim/boss/bombardier-la3';
import { mireBomb } from '../../src/world/mire-bomb';
import { roleFixture } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('keeps the painted load on the landing and roll, dimming only spent rack shelves', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const sign = falseMoorings();
  const { state } = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', true, sign.land);
  const fuse = fuseCard()!;
  const draw = (look: string, flown = 0, spent = 0) => {
    const { sink } = recorder(0, spent*fuse.ticks);
    const pictures: { frame: string; x: number; y: number; rot: number; tint: number }[] = [];
    sink.picture = (frame, x, y, _w, _h, rot, tint) => { pictures.push({ frame, x, y, rot, tint }); };
    mireBomb(state, item('burst', { look, x: 2, y: 1, angle: 0, size: 1, flown, t: 1, until: fuse.count*fuse.ticks }), sink);
    return pictures;
  };
  hold(pack, []);
  try {
    expect(draw('keg_lob')).toMatchObject([{ frame: 'field-la3/ferry_jar', x: 2, y: 1 }]);
    expect(draw('keg_set')).toMatchObject([{ frame: 'field-la3/ferry_jar', x: 2 }]);
    const skin = draw('keg_roll')[0]!;
    expect(skin).toMatchObject({ frame: 'field-la3/ferry_skin', x: 1 });
    expect(draw('keg_roll', Math.PI/2)[0]!.rot - skin.rot).toBeCloseTo(Math.PI/2);
    for (const spent of [0, 1, 2]) {
      const jars = draw('great_barrel', 0, spent);
      expect(jars.map(p => p.frame)).toEqual(Array(6).fill('field-la3/ferry_jar'));
      for (const row of [0, 1, 2]) {
        const left = jars[row*2]!, right = jars[row*2+1]!;
        expect(left.x).toBeLessThan(2);
        expect(right.x).toBeGreaterThan(2);
        expect(left.y).toBe(right.y);
        if (row) expect(left.y).toBeGreaterThan(jars[row*2-2]!.y);
        expect([left.tint, right.tint]).toEqual(Array(2).fill(row < spent ? 0x45453e : 0xffffff));
      }
    }
    hold(pack, ['field-dread']);
    for (const spent of [0, 1, 2]) {
      const rack = draw('great_barrel', 0, spent);
      expect(rack).toHaveLength(3);
      expect(rack.map(p => p.tint === 0xffffff)).toEqual([spent === 0, spent < 2, true]);
    }
  } finally {
    drop(pack);
  }
});

it.each([false, true])('keeps the Ferryman’s jar arc, rolling skin and planted lamps on their own marks (Dread: %s)', strong => {
  const sign = falseMoorings();
  const { state, kit } = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', strong, sign.land);
  const { sink, parts } = recorder();
  const jar = item('burst', { look: 'keg_lob', x: 4, y: 3, x2: -2, y2: 3, size: kit.lob.radiusL, t: .5 });
  expect(mireBomb(state, { ...jar, form: 'shadow' }, sink)).toBe(false);
  if (!strong) for (const look of ['great_barrel', 'great_burst']) {
    expect(mireBomb(state, { ...jar, look }, sink)).toBe(false);
  }
  const other = roleFixture(frame => bombardier(frame, []), 'Bombardier');
  expect(mireBomb(other.state, jar, sink)).toBe(false);
  expect(parts).toEqual([]);
  expect(mireBomb(state, jar, sink)).toBe(true);
  expect(parts[0]!.x).toBeCloseTo(1);
  expect(parts[0]!.y).toBeLessThan(jar.y);
  parts.length = 0;
  mireBomb(state, { ...jar, t: 1 }, sink);
  expect(parts[0]).toMatchObject({ x: jar.x, y: jar.y });
  const roll = { ...jar, look: 'keg_roll', angle: Math.PI/2, size: .5, flown: 0 };
  parts.length = 0;
  expect(mireBomb(state, roll, sink)).toBe(true);
  const knot = parts.find(p => p.shape === 'tri')!;
  expect(parts[0]!.y + roll.size).toBeCloseTo(roll.y);
  expect(knot.x).toBeCloseTo(roll.x);
  parts.length = 0;
  mireBomb(state, { ...roll, flown: Math.PI/2 * roll.size }, sink);
  expect(parts.find(p => p.shape === 'tri')!.x).toBeCloseTo(roll.x + roll.size);
  parts.length = 0;
  const set = { ...jar, look: 'keg_set' };
  expect(mireBomb(state, set, sink)).toBe(true);
  expect(parts[0]).toMatchObject({ x: set.x, y: set.y });
  const planted = parts.splice(0);
  mireBomb(state, { ...set, t: .95 }, sink);
  expect(parts).toEqual(planted);
  parts.length = 0;
  expect(mireBomb(state, { ...jar, look: 'keg_blast' }, sink)).toBe(true);
  expect(parts.length).toBeGreaterThan(0);
  for (const p of parts) expect(Math.hypot(p.x - jar.x, p.y - jar.y) + Math.max(p.sx, p.sy)).toBeLessThan(jar.size);
});

it('dims one pair of Dread lamps per fuse and retires the broken cage at the end of the blast', () => {
  const sign = falseMoorings();
  const { state, kit } = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', true, sign.land);
  function paint(look: string, t: number) {
    const { sink, parts } = recorder();
    expect(mireBomb(state, item('burst', { look, size: kit.barrel.radiusL, t }), sink)).toBe(true);
    return parts;
  }
  const lamps = [0, 1/3, 2/3, .99].map(t =>
    paint('great_barrel', t).filter(p => p.shape === 'disc' && p.colour === 0xb3de4c).length);
  expect(lamps).toEqual([6, 4, 2, 2]);
  expect(paint('great_burst', .5).some(p => p.shape === 'box' && p.alpha > 0)).toBe(true);
  expect(paint('great_burst', 1)).toEqual([]);
});
