// Recover the ground plane of the approved painting, not its cliffs or falling sky.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { decodePng, encodePng } from '../../pipeline/art/lib/png.mjs';

const here = new URL('./', import.meta.url);
const bytes = readFileSync(new URL('../../references/approved/Dusk Knight - Approved - LA5 - Land 5 Frostpeak Pass - 1672x941.png', here));
if (createHash('sha256').update(bytes).digest('hex') !== '01baca952ec942bedeac8e08ec8df21a7e650ff6c8727cf6a02fbce7d0881433') {
  throw Error('Expected approved LA5');
}
const src = decodePng(bytes);
mkdirSync(new URL('original/', here), { recursive: true });
writeFileSync(new URL('original/LA5.png', here), bytes);
const part = {
  part: 'floor-la5', pack: 'la5', alpha: 'asis', from: 'original/LA5.png',
  size: { px: 98.53444594169613, L: 1, pick: 'Native field density, pipeline/art/PACK.md:146. Keep the paving at the scale of LA2.' },
  frames: [],
};
function canvas(width, height) {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}
function save(name, img, options = {}) {
  const file = name + '.png';
  writeFileSync(new URL(file, here), encodePng(img));
  part.frames.push({ name, file, lies: 'flat', ...options });
}
const fade = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
// Marks on a 1429-wide working view. The long and short diagonals of a
// paving stone are nearly 2:1. Bring those axes back to square on the flat.
function sample(out, k, x, y, opacity = 1) {
  x *= src.width / 1429;
  y *= src.height / 804;
  const i = (Math.floor(y) * src.width + Math.floor(x)) * 4;
  const j = i + src.width * 4;
  const u = x % 1, v = y % 1;
  for (let c = 0; c < 3; c++) {
    const a = src.data[i+c] * (1-u) + src.data[i+c+4] * u;
    const b = src.data[j+c] * (1-u) + src.data[j+c+4] * u;
    out[k+c] = out[k+c] * (1-opacity) + (a * (1-v) + b * v) * opacity;
  }
  out[k+3] = 255;
}

// Snow between the ruts. Wrap the *strokes* across both edges, so that
// neither a reflected ridge nor a rectangular border repeats in play.
const snow = [
  [392,268],[473,273],[561,293],[654,291],[740,267],[826,239],
  [322,361],[589,332],[686,314],[747,454],[847,482],[951,482],
  [1055,460],[1130,440],[1158,382],[1080,349],[991,377],[916,408],
  [687,524],[574,548],[470,556],[413,514],[873,548],[946,510],
];
let state = 0x51ce;
function next(n) {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return Math.floor(state / 4294967296 * n);
}
const side = 1024, base = canvas(side, side);
for (let row = 0; row < 16; row++) {
  for (let col = 0; col < 16; col++) {
    const ox = col * 64 + next(15), oy = row * 64 + next(15);
    const [cx, cy] = snow[next(snow.length)];
    const x = cx + next(31) - 15, y = cy + next(13) - 6;
    const mirror = next(2) ? 1 : -1;
    for (let v = -64; v < 64; v++) for (let u = -64; u < 64; u++) {
      const r = Math.hypot(u, v);
      if (r >= 64) continue;
      const k = 4 * (((oy + v + side) % side) * side + (ox + u + side) % side);
      const feather = fade((64 - r) / 18);
      sample(base.data, k, x + 0.72 * (mirror*u + v), y + 0.36 * (v - mirror*u), base.data[k+3] ? feather : 1);
    }
  }
}
if (base.data.some((b,i) => i % 4 === 3 && b !== 255)) throw Error('Snow gap');
// Bury stray dark paving in the base under spindrift. Keep the strong
// contrasts on the separate, non-tile-locked islands instead.
for (let i = 0; i < base.data.length; i += 4) {
  const x = (i/4 % side) * 2 * Math.PI / side;
  const y = Math.floor(i/4 / side) * 2 * Math.PI / side;
  const wind = 7 * Math.sin(x + 2*y + Math.sin(3*x)) + 4 * Math.sin(3*x - y);
  const lift = 0.54 * Math.max(0, 143 - base.data[i+1]);
  for (let c = 0; c < 3; c++) base.data[i+c] += wind + lift;
}
save('base', base, { alone: true, opaque: true, repeat: true, lossy: 92 });

// Leave the snow in the joints. Each island fades beyond the last stone.
function island(name, cx, cy, width, height) {
  const img = canvas(width, height);
  for (let i = 0; i < width * height; i++) {
    const u = i % width - width / 2, v = Math.floor(i / width) - height / 2;
    const r = Math.hypot(2*u/width, 2*v/height);
    if (r >= 1) continue;
    sample(img.data, i*4, cx + 0.72*(u + v), cy + 0.36*(v - u));
    img.data[i*4+3] = 255 * fade((1-r) * 4);
  }
  save(name, img);
}
island('causeway', 542, 472, 212, 142);
island('remnant', 414, 336, 128, 168);
island('flags', 566, 210, 124, 182);
island('grit', 976, 442, 142, 90);
island('drift', 697, 277, 136, 90);
island('scree', 1082, 366, 164, 98);

// Trace the double rut by its bends. Unroll the foreshortened snow on
// either side, keeping the paint's broken edges instead of drawing lines.
const track = [[220,485],[291,443],[371,417],[453,401],[543,384],
  [642,381],[712,375],[782,355],[831,328],[914,284],[996,252],[1080,210]];
const rut = canvas(896, 126);
for (let x = 0; x < rut.width; x++) {
  const a = x / rut.width * (track.length - 1);
  const n = Math.floor(a), t = a - n;
  const [x0,y0] = track[n], [x1,y1] = track[n+1];
  for (let y = 0; y < rut.height; y++) {
    const v = y - rut.height/2, k = (y * rut.width + x) * 4;
    sample(rut.data, k, x0 + (x1-x0)*t + 0.52*v, y0 + (y1-y0)*t + 0.42*v);
    rut.data[k+3] = 255 * fade((63-Math.abs(v))/22) * fade(Math.min(x,895-x)/122);
  }
}
save('ruts', rut);
writeFileSync(new URL('part.json', here), JSON.stringify(part, null, 2) + '\n');
