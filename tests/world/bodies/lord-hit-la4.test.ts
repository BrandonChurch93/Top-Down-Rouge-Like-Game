import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { lordHitLA4 } from '../../../src/world/bodies/lord-hit-la4';
import type { PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
const look = 'enemy_la4_pharaoh_of_dust', base = 'field-la4/' + look;
const body = item('enemy', { look, form: 'boss' });

it('keeps all twelve phase cuts planted through recoil, collar load and brace', () => {
  for (const picture of [1, 2, 3]) for (const state of ['rest', 'tell', 'strike', 'opening']) {
    const open = state === 'opening';
    const key = base + (picture === 1 ? '' : '_phase' + picture) +
      (open ? '_open' : state === 'rest' ? '' : '_' + state);
    const { w, h, ay } = pack.frames[key]!;
    const row = { ...body, picture, state, flags: open ? FLAG.open : 0 };
    const hit = (p: number, width = w) => lordHitLA4(row, key, width, h, 0, p)!;
    const contact = hit(0), load = hit(1 / 3), brace = hit(2 / 3);
    expect(ay).toBe(1);
    expect(contact.from).toBeLessThanOrEqual(-h / 2);
    expect(load.to + load.dy).toBeLessThan(load.from);
    expect(contact.dx).toBeLessThan(0);
    expect(load.dy).toBeGreaterThan(brace.dy);
    expect(brace.dx).toBeGreaterThan(0);
    expect(hit(0, -w)).toEqual({ ...contact, dx: -contact.dx });
    expect(lordHitLA4({ ...row, form: 'lord' }, key, w, h, 0, 0)).toEqual(contact);
    expect(Math.hypot(hit(.999).dx, hit(.999).dy)).toBeLessThan(.001);
    expect(hit(1)).toBeUndefined();
  }
});

it('pins the sight rails and leaves the sinking D3 seam alone', () => {
  for (const [picture, tell, strike] of [[1, 43, 105], [2, 34, 70], [3, 49, 30]] as const) {
    for (const state of ['tell', 'strike']) {
      const key = base + (picture === 1 ? '' : '_phase' + picture) + '_' + state;
      const row = { ...body, picture, state, card: picture === 3 ? 'D7' : 'D1' };
      const hit = lordHitLA4(row, key, 285, 320, 0, .3)!;
      expect(320 + hit.from).toBeLessThanOrEqual(state === 'tell' ? tell : strike);
      if (picture === 2) {
        const seam = lordHitLA4({ ...row, card: 'D3' }, key, 285, 320, 0, .3);
        if (state === 'tell') expect(seam).toBeUndefined();
        else expect(320 + seam!.from).toBeLessThan(96);
      }
    }
  }
});

it('rejects protected states, copies and mismatched cuts', () => {
  for (const patch of [{ state: 'entry' }, { state: 'break' }, { state: 'dying' }, { deadAt: 0 },
    { pale: 0 }, { heldSince: 0 }, { flags: FLAG.reduceMotion }, { flags: FLAG.untargetable },
    { flags: FLAG.stunned }, { picture: 2 }, { state: 'tell' }, { form: 'regular' }])
    expect(lordHitLA4({ ...body, ...patch }, base, 1, 1, 0, 0)).toBeUndefined();
});
