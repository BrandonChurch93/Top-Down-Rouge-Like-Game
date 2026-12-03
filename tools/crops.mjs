// npm run crops (kit/05-ARCHITECTURE.md, the helper commands: "full-size crops"; kit/shared/quality-bar.md,
// point 39: a fault has "a cropped picture"; kit/07-QUALITY-BAR.md, Packs: "full-detail crops where they show a fault").
//
//   node tools/crops.mjs <picture> --box x,y,w,h [--box x,y,w,h ...]   the named parts, each a file
//   node tools/crops.mjs <picture> --grid 4x3                          the whole picture cut into 4 across, 3 down
//   node tools/crops.mjs <picture> --tile 512x512                      the whole picture cut into tiles of that size
//   --out <folder>     another folder for the crops (default out/work/crops/<the picture's name>/)
//   --name <word>      a word put before each crop's name (a fault's number)
//
// A crop is the picture's own pixels, one for one: nothing is scaled, sharpened or painted over, and the file
// written holds the pixels alone (no text, no maker's block). Beside the crops lies one record, crops.json:
// the picture's path and sha256, every crop's box, file and sha256, and the code and machine that made them.
// The command judges nothing: exit 0 when every crop was written, 1 when a box does not lie in the picture.
import { args, at } from './lib.mjs';
import { crop } from './lib/png.mjs';
import { boxOf, boxWords, many, readPictures, sizeOf, sourceOf, stem, writePicture, writeRecord } from './lib/picture-files.mjs';

/** The boxes of a picture cut into so many across and so many down; the last column and row take what is left over. */
export function gridBoxes(width, height, across, down) {
  if (!(across >= 1 && down >= 1 && across <= width && down <= height)) throw new Error(`a picture of ${width} x ${height} cannot be cut ${across} across and ${down} down`);
  const w = Math.floor(width / across);
  const h = Math.floor(height / down);
  const out = [];
  for (let r = 0; r < down; r += 1) for (let c = 0; c < across; c += 1) out.push({ x: c * w, y: r * h, w: c === across - 1 ? width - c * w : w, h: r === down - 1 ? height - r * h : h });
  return out;
}

/** The boxes of a picture cut into tiles of one size from the top left; a tile at the right or bottom edge is as small as what is left. */
export function tileBoxes(width, height, w, h) {
  const out = [];
  for (let y = 0; y < height; y += h) for (let x = 0; x < width; x += w) out.push({ x, y, w: Math.min(w, width - x), h: Math.min(h, height - y) });
  return out;
}

/**
 * The boxes a command line asks of a picture, in the order asked: the named boxes, then the grid, then the tiles.
 * @param {{ width: number, height: number }} picture
 * @param {{ boxes?: string[], grid?: string | null, tile?: string | null }} asked
 */
export function boxesAsked(picture, { boxes = [], grid = null, tile = null }) {
  const out = boxes.map((words) => {
    const b = boxOf(words);
    if (!b) throw new Error(`--box is x,y,w,h in whole pixels, and "${words}" is not`);
    return b;
  });
  if (grid !== null) {
    const g = sizeOf(grid);
    if (!g) throw new Error(`--grid is across x down, as 4x3, and "${grid}" is not`);
    out.push(...gridBoxes(picture.width, picture.height, g.w, g.h));
  }
  if (tile !== null) {
    const t = sizeOf(tile);
    if (!t) throw new Error(`--tile is width x height in pixels, as 512x512, and "${tile}" is not`);
    out.push(...tileBoxes(picture.width, picture.height, t.w, t.h));
  }
  return out;
}

/**
 * The name of a crop's file: the picture's name and the box, so that the same crop is the same file.
 * @param {string} file @param {{ x: number, y: number, w: number, h: number }} box @param {string | null} [word]
 */
export const cropName = (file, box, word = null) => `${word ? `${word}__` : ''}${stem(file)}__${boxWords(box).replace(/,/g, '_')}.png`;

async function main() {
  const a = args();
  const argv = process.argv.slice(2);
  if (a._.length !== 1) { console.error('crops: name one picture, and --box x,y,w,h (as often as needed), --grid <across>x<down> or --tile <width>x<height>.'); return 1; }
  const [picture] = await readPictures(a._);
  const boxes = boxesAsked(picture, { boxes: many(argv, 'box'), grid: typeof a.grid === 'string' ? a.grid : null, tile: typeof a.tile === 'string' ? a.tile : null });
  if (boxes.length === 0) { console.error('crops: name what to cut: --box x,y,w,h, --grid <across>x<down> or --tile <width>x<height>.'); return 1; }
  const folder = typeof a.out === 'string' ? a.out : `out/work/crops/${stem(picture.file)}`;
  const word = typeof a.name === 'string' ? a.name.replace(/[^A-Za-z0-9._-]+/g, '-') : null;
  // Every box is cut before a file is written, so a box that lies outside leaves nothing half done.
  const cut = boxes.map((box) => ({ box, picture: crop(picture, box) }));
  const crops = cut.map(({ box, picture: part }) => ({ box, ...writePicture(`${folder}/${cropName(picture.file, box, word)}`, part) }));
  const record = await writeRecord(`${folder}/crops.json`, { command: 'crops', scale: 1, picture: sourceOf(picture), crops });
  for (const c of crops) console.log(`crops: ${c.file}  ${c.width} x ${c.height} at ${c.box.x},${c.box.y}  sha256 ${c.sha256}`);
  console.log(`crops: ${crops.length} crop${crops.length === 1 ? '' : 's'} of ${picture.file} (${picture.width} x ${picture.height}), each at full size; record ${record}`);
  return 0;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/crops.mjs')) main().then((c) => process.exit(c), (e) => { console.error(`crops: ${e.message ?? e}`); process.exit(1); });
