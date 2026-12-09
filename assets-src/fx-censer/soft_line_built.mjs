// THE PACKER'S OWN FRAME OF THE CENSER'S CURLS, with no pack written (pipeline/art/pack.mjs: readPart, buildPart at the sharpest cut,
// as the pack's script itself does and as tests/world/effects/censer-curls.test.ts reads the part's book).
//   node assets-src/fx-censer/soft_line_built.mjs <out.png>
// Writes the frame fx-censer/curls as the packer would lay it and prints its facts (px, L, anchor, the piece's sha256).
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, buildPart, readPart, sharpest } from '../../pipeline/art/pack.mjs';
import { encodePng } from '../../pipeline/art/lib/png.mjs';

const read = readPart(join(ROOT, 'assets-src', 'fx-censer'));
if (read.faults.length) { console.error(read.faults.join('; ')); process.exit(1); }
const built = buildPart(read.part, sharpest().pxPerL);
const f = built.frames.find((x) => x.key === 'fx-censer/curls');
if (!f) { console.error('the part holds no frame fx-censer/curls'); process.exit(1); }
writeFileSync(process.argv[2], encodePng(f.img));
console.log(JSON.stringify({ key: f.key, w: f.img.width, h: f.img.height, wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, pxPerL: built.pxPerL, sources: built.sources, warnings: built.warnings }));
