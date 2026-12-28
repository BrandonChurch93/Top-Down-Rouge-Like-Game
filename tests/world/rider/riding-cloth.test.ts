import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
import { embroider } from '../../../src/world/rider/riding-cloth';

it('sews Midnight Chevrons through the packed Destrier silk without dyeing the saddle or leg', () => {
  const dir = join(__dirname, '../../../public/assets/common');
  const pack = JSON.parse(readFileSync(join(dir, 'pack.json'), 'utf8'));
  const name = 'mount-destrier/horse-halt-1';
  const { x, y, w, h, sheet } = pack.frames[name];
  const atlas = decodeWebp(readFileSync(join(dir, pack.sheets[sheet].file)));
  const data = new Uint8ClampedArray(w*h*4);
  for (let row = 0; row < h; row++) {
    const i = 4*((y+row)*atlas.width+x);
    data.set(atlas.data.subarray(i, i+4*w), 4*w*row);
  }
  const original = data.slice();
  embroider({ data, width: w, height: h }, name, 'horse_cloth_midnight_chevrons');
  const pixel = (x: number, y: number, src = data) => src.slice(4*(y*w+x), 4*(y*w+x+1));
  // Both arms descend to the point. The gap inside the V and the old
  // sun's bright crown are navy, not a silver copy of the painted star.
  for (const [x,y] of [[16,50], [20,52], [23,50]] as const) {
    expect(Math.min(...pixel(x,y).slice(0,3))).toBeGreaterThan(120);
  }
  for (const [x,y] of [[20,50], [26,44]] as const) {
    const p = pixel(x,y);
    expect(p[0]).toBeLessThan(55);
    expect(p[2]).toBeGreaterThan(p[0]!);
  }
  for (const [x,y] of [[53,32], [55,54], [23,69], [77,68]] as const) {
    expect(pixel(x,y)).toEqual(pixel(x,y,original));
  }
  expect(data.filter((_,i) => i%4 === 3)).toEqual(original.filter((_,i) => i%4 === 3));
});
