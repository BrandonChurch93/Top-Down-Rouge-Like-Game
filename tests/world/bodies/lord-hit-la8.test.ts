import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { firstLightBend } from '../../../src/world/bodies/archon-attack';
import { lordHitLA8 } from '../../../src/world/bodies/lord-hit-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

const look = 'enemy_la8_the_dawn_archon';
const base = 'field-la8/'+look;

it('catches the Archon’s rings without adding travel to First Light, the slab grip or the feet', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  for (const picture of [1, 2, 3]) {
    for (const pose of ['stand', 'tell', 'strike', 'open']) {
      const key = base+(picture === 1 ? '' : '_phase'+picture)+(pose === 'stand' ? '' : '_'+pose);
      const { w, h, ay } = frames[key];
      const body = item('enemy', { look, form: 'boss', picture, flags: pose === 'open' ? FLAG.open : 0,
        state: pose === 'open' ? 'recovery' : pose, card: ['R1', 'R4', 'R6'][picture-1], stateSince: 0, until: 180 });
      const hit = (p: number) => lordHitLA8(body, key, w, h, 0, p)!;
      const first = hit(0), load = hit(1/3), brace = hit(2/3);
      expect(load.dx).toBeLessThan(first.dx);
      expect(brace.dx).toBeGreaterThan(0);
      expect(hit(.9999).dy).toBeCloseTo(0);
      expect(bendWeight(load, (.95-ay)*h)).toBe(0);
      expect(bendWeight(load, (.06-ay)*h)).toBe(1);
      const mirror = lordHitLA8({ ...body, form: 'lord' }, key, -w, h, 0, 1/3)!;
      expect(mirror.dx).toBeCloseTo(-load.dx);
      if (pose !== 'tell' && pose !== 'strike') continue;
      if (picture === 3) {
        const sweep = firstLightBend(body, recorder(0, 1).sink, key, 0, 0, w, h, 0)!;
        expect(bendWeight(sweep, (.36-ay)*h)).toBe(1);
        expect(bendWeight(load, (.36-ay)*h)).toBe(0);
        expect(load.dy).toBeLessThan(.1*(load.from-load.to));
      } else {
        expect(bendWeight(load, ((picture === 1 ? .425 : .46)-ay)*h)).toBe(0);
      }
    }
  }
});

it('rejects the wrong phase, finale, copies and protected ticks', () => {
  const body = item('enemy', { look, form: 'boss' });
  for (const change of [{ state: 'entry' }, { state: 'break' }, { state: 'dying' }, { deadAt: 0 },
    { picture: 2 }, { pale: 0 }, { heldSince: 0 }, { flags: FLAG.stunned }, { flags: FLAG.untargetable },
    { flags: FLAG.reduceMotion }, { form: 'giant' }]) {
    expect(lordHitLA8({ ...body, ...change }, base, 1, 1, 0, .2)).toBeUndefined();
  }
  expect(lordHitLA8(body, 'finale-la8/'+look+'_k1', 1, 1, 0, .2)).toBeUndefined();
  expect(lordHitLA8(body, base, 1, 1, 0, 1)).toBeUndefined();
});
