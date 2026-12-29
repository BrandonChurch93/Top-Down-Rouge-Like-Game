import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import type { WorldSink } from '../../src/contracts/world';
import { bombardier, bombardierOwn } from '../../src/sim/boss/bombardier';
import { chainBlast } from '../../src/sim/boss/bombardier-la4';
import { wastesBomb } from '../../src/world/wastes-bomb';
import { hazardById, roleFixture, tick, untilPhase } from '../sim/boss/role-helpers';
import { rollOf } from '../../src/scenes/level/kegs';
import { item, recorder } from './marks/raster';

it('carries the painted clod to its landing and crops the beetle out of both planted sizes', () => {
  const sign = chainBlast();
  const { state } = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', true, sign.land);
  const packs = ['common', 'la4'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  const pictures: Parameters<WorldSink['picture']>[] = [];
  const sink: WorldSink = { ...recorder().sink, picture: (...args) => { pictures.push(args); } };
  const paint = (look: string, size: number, t: number) => {
    pictures.length = 0;
    const obj = item('burst', { look, x: 4, y: 2, x2: -2, y2: 2, size, t });
    expect(wastesBomb(state, obj, sink)).toBe(true);
    const shells = pictures.filter(([name]) => name.includes('cinder_dung_roller'));
    expect(shells).toHaveLength(2);
    const great = look === 'great_barrel';
    for (const [name, x, y, , height, , , , , ay, , cut] of shells) {
      expect(name).toBe((great ? 'field-la4-dread/' : 'field-la4/') + 'enemy_la4_cinder_dung_roller_tell');
      expect(1 - cut!).toBeCloseTo((great ? 86 : 58) / 235);
      expect(ay).toBeCloseTo(1 - cut!);
      if (look === 'keg_lob') {
        expect(x).toBeCloseTo(t === 1 ? 4 : 1);
        if (t === 1) expect(y).toBeCloseTo(2);
        else expect(y).toBeLessThan(2);
      } else {
        expect(x).toBeCloseTo(4);
        expect(y).toBeCloseTo(2 - size * .22 * (great ? .81 : .34));
        expect(height * ay!).toBeCloseTo(size * .22);
      }
    }
    expect(shells[0]![5] - shells[1]![5]).toBeCloseTo(Math.PI);
  };
  try {
    for (const pack of packs) hold(pack);
    paint('keg_lob', 1.4, .5);
    paint('keg_lob', 1.4, 1);
    paint('keg_set', 1.5, .5);
    paint('great_barrel', 3.5, .5);
  } finally {
    for (const pack of packs) drop(pack);
  }
});

it('shows the live Cinder Bowl front up to the landing ring and removes it on interrupt', () => {
  const sign = chainBlast();
  const f = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  const { state, fight, ctx, body } = f;
  for (const interrupt of [true, false]) {
    untilPhase(f, 'tell', 'roll');
    const own = bombardierOwn(fight);
    const lane = hazardById(f, own.roll.id);
    const end = hazardById(f, own.blasts.find(b => b.attack === 'roll')!.id);
    expect(rollOf(lane)?.rolls).toBe(false);
    if (end.shape.kind !== 'circle') throw Error('Missing landing ring');
    const landing = end.shape;
    while (state.clock.tick < lane.endAt - 1) {
      tick(f);
      const roll = rollOf(lane);
      if (!roll?.rolls) continue;
      const { sink, parts } = recorder();
      const x = roll.x0 + roll.ux * roll.flown, y = roll.y0 + roll.uy * roll.flown;
      wastesBomb(state, item('burst', { look: 'keg_roll', x, y, flown: roll.flown, size: roll.half, angle: roll.heading }), sink);
      const front = parts.find(p => p.shape === 'box' && Math.abs(p.sy - f.kit.roll.wideL) < 1e-8)!;
      expect(front).toBeDefined();
      expect(front.x + roll.ux * front.sx / 2).toBeCloseTo(own.roll.fx);
      expect(front.y + roll.uy * front.sx / 2).toBeCloseTo(own.roll.fy);
      expect(front.sx).toBeLessThanOrEqual(roll.flown);
      if (interrupt && roll.flown > roll.length / 2) {
        f.role.rest(state, ctx, fight, body, f.kit.roll.recoveryS);
        break;
      }
    }
    if (!interrupt) {
      expect(own.roll.fx).toBeCloseTo(landing.x);
      expect(own.roll.fy).toBeCloseTo(landing.y);
      tick(f);
    }
    expect(rollOf(lane)).toBeNull();
    expect(end.phase).toBe(interrupt ? 'spent' : 'live');
  }
});

it('keeps the clod on its lob, rolls the cracked shell behind the lane front and isolates LA4 objects', () => {
  const sign = chainBlast();
  const { state, kit } = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  const lob = item('burst', { look: 'keg_lob', x: 4, y: 2, x2: -2, y2: 2, t: .5, size: kit.lob.radiusL });
  const { parts, sink } = recorder();
  expect(wastesBomb(roleFixture(frame => bombardier(frame, []), 'Bombardier').state, lob, sink)).toBe(false);
  expect(wastesBomb(state, { ...lob, form: 'shadow' }, sink)).toBe(false);
  expect(wastesBomb(state, { ...lob, kind: 'hazard', state: 'cinderBurst' } as typeof lob, sink)).toBe(false);
  expect(parts).toHaveLength(0);
  expect(wastesBomb(state, lob, sink)).toBe(true);
  expect(parts[0]!.x).toBeCloseTo(1);
  expect(parts[0]!.y).toBeLessThan(lob.y);
  parts.length = 0;
  wastesBomb(state, { ...lob, t: 1 }, sink);
  expect(parts[0]).toMatchObject({ x: lob.x, y: lob.y });
  const roll = (flown: number) => {
    const r = recorder();
    expect(wastesBomb(state, { ...lob, look: 'keg_roll', size: .5, flown, angle: Math.PI }, r.sink)).toBe(true);
    return r.parts;
  };
  const sphere = roll(0).find(p => p.shape === 'disc' && p.sx === p.sy)!;
  expect(sphere.x - sphere.sx).toBeCloseTo(lob.x);
  expect(roll(0)).not.toEqual(roll(.5));
  const dread = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', true, sign.land);
  for (const look of ['keg_set', 'keg_blast', 'great_barrel', 'great_burst']) {
    const b = recorder();
    expect(wastesBomb(dread.state, { ...lob, look }, b.sink), look).toBe(true);
    expect(b.parts.length).toBeGreaterThan(0);
  }
});
