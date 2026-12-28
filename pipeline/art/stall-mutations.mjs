// Rebuild with node pipeline/art/stall-mutations.mjs after changing the
// common pack. A menu preview needs a handful of stills, not a loaded land.
import { readFileSync, writeFileSync } from 'node:fs';
import { decodeWebp, encodeWebp } from './lib/webp.mjs';

const common = new URL('../../public/assets/common/', import.meta.url);
const ui = new URL('../../src/ui/', import.meta.url);
const { frames } = JSON.parse(readFileSync(new URL('pack.json', common), 'utf8'));
const source = decodeWebp(readFileSync(new URL('common-0.webp', common)));
const cuts = [];
function take(key, crop, suffix = '') {
  const frame = frames[key];
  if (frame?.sheet !== 0) throw new Error('Missing from common-0: ' + key);
  const [x, y, w, h] = crop ?? [0, 0, frame.w, frame.h];
  if (x < 0 || y < 0 || x + w > frame.w || y + h > frame.h) throw new Error('Bad crop: ' + key);
  cuts.push({ name: key + suffix, sx: x + frame.x, sy: y + frame.y, w, h });
}
for (const key of ['soft-ab', 'front']) take('fx-trail/' + key);
const group = 'mount-destrier/';
for (const level of [1, 2, 3]) {
  for (const line of ['frost', 'blight']) take(group + line + '-' + level + '-horse-halt-1');
  for (const part of ['mane', 'tail']) take(group + 'storm-' + level + '-' + part + '-2');
}
for (const key of ['thin-halo', 'bright-halo', 'rayed-ring', 'wing-folded-horse-halt-1', 'raised-wing', 'far-wing']) take(group + key);
take(group + 'steel-1-horse-halt-1');
take(group + 'steel-2-horse-halt-1', [70, 0, 36, 43], ':front');
take(group + 'steel-2-horse-halt-1', [0, 3, 40, 49], ':rear');
take(group + 'steel-3-horse-halt-1', [59, 0, 49, 54], ':front');
take(group + 'steel-3-horse-halt-1', [0, 6, 43, 54], ':rear');

const width = 384, gap = 2;
let x = gap, y = gap, row = 0;
const atlas = {};
for (const cut of cuts.sort((a, b) => b.h - a.h)) {
  if (x + cut.w + gap > width) { x = gap; y += row + gap; row = 0; }
  atlas[cut.name] = [x, y, cut.w, cut.h];
  x += cut.w + gap;
  row = Math.max(row, cut.h);
}
const height = y + row + gap;
const data = new Uint8Array(width * height * 4);
for (const { name, sx, sy, w, h } of cuts) {
  const [dx, dy] = atlas[name];
  for (let i = 0; i < h; i++) {
    const from = ((sy + i) * source.width + sx) * 4;
    data.set(source.data.subarray(from, from + w * 4), ((dy + i) * width + dx) * 4);
  }
}
writeFileSync(new URL('stall-mutations.webp', ui), encodeWebp({ width, height, data }));
writeFileSync(new URL('stall-mutations.json', ui), JSON.stringify(atlas, null, 2) + '\n');
