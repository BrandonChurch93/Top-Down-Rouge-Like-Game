// What the packer's own scaling makes of a soft end and its mend: where, on the pack's px, they would add up
// to more than the trail's frame does. The packer scales with a filter that sharpens (pipeline/art/lib/
// image.mjs, resize: Lanczos, clamped to 255), so two pieces that add up to the trail px for px in this folder
// can add up to a little more than the trail's frame where the trail is full. cut_ends.py runs this and lowers
// the mend there until nothing is over.
//
// Run from the repository's root: node assets-src/fx-trail/over_on_the_pack.mjs
// It prints one JSON: { pack: [width, height] (the trail's frame on the pack, px), over: { a | b | ab: [[x, y, by], ...] } }:
// the px of the pack at which soft-a + mend-a, soft-b + mend-b, or soft-ab + both mends is more than the trail, and by how many 255ths.
import { join } from 'node:path';
import { ROOT, buildPart, readPart, sharpest } from '../../pipeline/art/pack.mjs';

const PART = 'fx-trail';
const read = readPart(join(ROOT, 'assets-src', PART));
if (read.faults.length) { console.error(read.faults.join('\n')); process.exit(1); }
const built = buildPart(read.part, sharpest().pxPerL);
const img = (name) => {
  const f = built.frames.find((x) => x.key === `${PART}/${name}`);
  if (!f) { console.error(`the part holds no frame ${name}`); process.exit(1); }
  return f.img;
};
const whole = img('trail');
const sums = { a: ['soft-a', 'mend-a'], b: ['soft-b', 'mend-b'], ab: ['soft-ab', 'mend-a', 'mend-b'] };
const over = {};
for (const [key, names] of Object.entries(sums)) {
  const parts = names.map(img);
  for (const p of parts) if (p.width !== whole.width || p.height !== whole.height) { console.error(`${names}: a frame is not the trail's size on the pack; its box is not the trail's`); process.exit(1); }
  over[key] = [];
  for (let y = 0; y < whole.height; y++) for (let x = 0; x < whole.width; x++) {
    const i = (y * whole.width + x) * 4 + 3;
    const by = parts.reduce((s, p) => s + p.data[i], 0) - whole.data[i];
    if (by > 0) over[key].push([x, y, by]);
  }
}
console.log(JSON.stringify({ pack: [whole.width, whole.height], over }));
