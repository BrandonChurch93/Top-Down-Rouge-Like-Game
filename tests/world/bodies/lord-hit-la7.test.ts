import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { lordHitLA7 } from '../../../src/world/bodies/lord-hit-la7';
import type { PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

const look = 'enemy_la7_the_gloaming_queen', base = 'field-la7/' + look;

it('checks the crown above the train on every packed Queen cut and releases to neutral', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  for (const picture of [1, 2, 3] as const) {
    for (const suffix of ['', '_tell', '_strike', '_open']) {
      const key = base + (picture === 1 ? '' : '_phase' + picture) + suffix;
      const f = pack.frames[key]!;
      expect([f.w, f.h, f.ay]).toEqual([206, 320, 1]);
      const q = item('enemy', { form: 'boss', look, picture, flags: suffix === '_open' ? FLAG.open : 0 });
      const draw = (p: number, face = 1, rot = 0) => lordHitLA7(q, key, face * f.wL, f.hL, rot, p)!;
      const hit = draw(0), dip = draw(1 / 3), brace = draw(2 / 3);
      expect(hit.dx).toBeLessThan(0);
      expect(dip.dy).toBeGreaterThan(brace.dy);
      expect(brace.dx).toBeGreaterThan(0);
      expect(dip.from).toBeLessThan(-.44 * f.hL);
      expect(dip.to + dip.dy).toBeLessThan(dip.from);
      expect(draw(0, -1, Math.PI / 2).dy).toBeCloseTo(-hit.dx);
      expect(lordHitLA7({ ...q, form: 'lord' }, key, f.wL, f.hL, 0, 0)).toEqual(hit);
      expect(Math.hypot(draw(.999).dx, draw(.999).dy)).toBeLessThan(.00001);
      expect(draw(1)).toBeUndefined();
    }
  }
});

it('never flinches a false court figure, transition, hold or mismatched cut', () => {
  const q = item('enemy', { form: 'boss', look });
  const glamour = { hazard: 1, body: look, x: 0, y: 0, stage: 1 as const, step: false };
  for (const patch of [{ pale: 0 }, { glamour }, { state: 'entry' }, { state: 'break' }, { state: 'dying' },
    { deadAt: 0 }, { heldSince: 0 }, { flags: FLAG.stunned }, { flags: FLAG.untargetable },
    { flags: FLAG.reduceMotion }, { look: 'enemy_la7_hollow_herald' }, { form: 'giant' }]) {
    expect(lordHitLA7({ ...q, ...patch }, base, 1, 1, 0, .1)).toBeUndefined();
  }
  for (const suffix of ['_phase2', '_fall', '_stride']) {
    expect(lordHitLA7(q, base + suffix, 1, 1, 0, .1)).toBeUndefined();
  }
});
