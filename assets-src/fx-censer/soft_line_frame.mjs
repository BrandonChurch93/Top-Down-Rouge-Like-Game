// SCRATCH, FOR A SHEET (nothing built): a piece of the Censer's curls brought to the pack's own frame BY THE PACKER'S OWN HANDS
// (pipeline/art/lib/image.mjs: crop to the box of TODAY's piece, resize, clearHidden; pipeline/art/pack.mjs, buildPart), so that a softer-line
// piece stands in the pack's sheet exactly where and as large as today's.
//   node assets-src/fx-censer/soft_line_frame.mjs <today's piece.png> <a piece.png> <w> <h> <out.png>
// The box is read from TODAY's piece for every strength of the line: a thinned edge must not move or resize the frame.
import { readFileSync, writeFileSync } from 'node:fs';
import { alphaBox, clearHidden, crop, resize } from '../../pipeline/art/lib/image.mjs';
import { decodePng, encodePng } from '../../pipeline/art/lib/png.mjs';

const [today, piece, w, h, out] = process.argv.slice(2);
const b = alphaBox(decodePng(readFileSync(today), today));
const img = decodePng(readFileSync(piece), piece);
const cut = crop(img, b[0], b[1], b[2], b[3]);
const got = clearHidden(resize(cut, Number(w), Number(h)));
writeFileSync(out, encodePng(got));
console.log(JSON.stringify({ box: b, cut: [cut.width, cut.height], frame: [got.width, got.height] }));
