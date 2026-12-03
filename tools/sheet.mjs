// npm run sheet (kit/05-ARCHITECTURE.md, the helper commands: "contact sheets").
//
//   node tools/sheet.mjs <picture> <picture> ...     the pictures on one sheet, in the order given
//   --cols <n>          how many across (default: as near a square as the count gives)
//   --cell <w>x<h>      the box each picture is fitted into, in pixels (default 320x320)
//   --names file|number|none    what stands under each: its number and file name (default), its number alone, nothing
//   --out <file.png>    another place for the sheet (default out/work/sheets/<first picture's name>__<count>.png)
//
// A sheet is for seeing many pictures at once, so each is made smaller to fit its cell, its shape kept, and
// never larger; a fault is shown at full size by `npm run crops`, not here. Under each stands its number, by
// which the record beside the sheet (<file>.json) names its file, sha256, true size and place on the sheet.
// The command judges nothing: exit 0 when the sheet was made.
import { args, at } from './lib.mjs';
import { blank, fit, paste } from './lib/png.mjs';
import { drawText, fitText, GLYPH } from './lib/png-text.mjs';
import { readPictures, sizeOf, sourceOf, stem, writePicture, writeRecord } from './lib/picture-files.mjs';

// The sheet's own marks: these are the tool's layout, not numbers of the game.
export const SHEET = { cell: { w: 320, h: 320 }, gap: 16, text: 2, ground: [17, 17, 17, 255], bed: [34, 34, 34, 255], ink: [238, 238, 238, 255], names: ['file', 'number', 'none'] };

/** How many across, when none is asked: as near a square as the count gives. */
export const colsFor = (count) => Math.max(1, Math.ceil(Math.sqrt(count)));

/**
 * Lays pictures on one sheet.
 * @param {{ width: number, height: number, data: Uint8Array, label?: string }[]} pictures in the order they are laid
 * @param {{ cols?: number, cell?: { w: number, h: number }, names?: 'file'|'number'|'none' }} [how]
 * @returns {{ sheet: { width: number, height: number, data: Uint8Array }, cols: number, rows: number, cells: { n: number, label: string, x: number, y: number, w: number, h: number, scale: number }[] }}
 */
export function laySheet(pictures, { cols = colsFor(pictures.length), cell = SHEET.cell, names = 'file' } = {}) {
  if (pictures.length === 0) throw new Error('a sheet of no pictures cannot be laid');
  if (!Number.isInteger(cols) || cols < 1) throw new Error('--cols is a whole number from 1 up');
  if (!SHEET.names.includes(names)) throw new Error(`--names is one of: ${SHEET.names.join(', ')}`);
  const across = Math.min(cols, pictures.length);
  const rows = Math.ceil(pictures.length / across);
  const line = names === 'none' ? 0 : GLYPH.height * SHEET.text + SHEET.gap / 2;
  const sheet = blank(SHEET.gap + across * (cell.w + SHEET.gap), SHEET.gap + rows * (cell.h + line + SHEET.gap), SHEET.ground);
  const cells = pictures.map((picture, i) => {
    const left = SHEET.gap + (i % across) * (cell.w + SHEET.gap);
    const top = SHEET.gap + Math.floor(i / across) * (cell.h + line + SHEET.gap);
    paste(sheet, blank(cell.w, cell.h, SHEET.bed), left, top);
    const small = fit(picture, cell.w, cell.h);
    const x = left + Math.floor((cell.w - small.width) / 2);
    const y = top + Math.floor((cell.h - small.height) / 2);
    paste(sheet, small, x, y);
    const n = i + 1;
    const label = names === 'none' ? '' : fitText(names === 'number' || !picture.label ? String(n) : `${n} ${picture.label}`, cell.w, SHEET.text);
    if (label) drawText(sheet, label, left, top + cell.h + SHEET.gap / 4, { scale: SHEET.text, colour: SHEET.ink });
    return { n, label, x, y, w: small.width, h: small.height, scale: small.width / picture.width };
  });
  return { sheet, cols: across, rows, cells };
}

async function main() {
  const a = args();
  if (a._.length === 0) { console.error('sheet: name the pictures to lay on the sheet, in their order.'); return 1; }
  const cell = a.cell === undefined ? SHEET.cell : sizeOf(a.cell);
  if (!cell) { console.error(`sheet: --cell is width x height in pixels, as 320x320, and "${a.cell}" is not.`); return 1; }
  const cols = a.cols === undefined ? undefined : Number(a.cols);
  const names = typeof a.names === 'string' ? a.names : 'file';
  const pictures = await readPictures(a._);
  const laid = laySheet(pictures.map((p) => ({ ...p, label: stem(p.file) })), { cols, cell, names });
  const out = typeof a.out === 'string' ? a.out : `out/work/sheets/${stem(pictures[0].file)}__${pictures.length}.png`;
  const written = writePicture(out, laid.sheet);
  const record = await writeRecord(`${out}.json`, {
    command: 'sheet', sheet: written, cols: laid.cols, rows: laid.rows, cell, names,
    cells: laid.cells.map((c, i) => ({ ...c, picture: sourceOf(pictures[i]) })),
  });
  console.log(`sheet: ${written.file}  ${written.width} x ${written.height}  ${pictures.length} picture${pictures.length === 1 ? '' : 's'}, ${laid.cols} across, ${laid.rows} down, each fitted into ${cell.w} x ${cell.h}  sha256 ${written.sha256}`);
  console.log(`sheet: record ${record}`);
  return 0;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/sheet.mjs')) main().then((c) => process.exit(c), (e) => { console.error(`sheet: ${e.message ?? e}`); process.exit(1); });
