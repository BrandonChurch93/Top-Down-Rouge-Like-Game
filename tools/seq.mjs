// npm run seq (kit/05-ARCHITECTURE.md, the helper commands: "frame runs"; kit/shared/quality-bar.md, point 32:
// motion that no reviewer can watch "is judged from sheets of frames in a row").
//
//   node tools/seq.mjs --window wide --from 0 --to 120 --step 20     frames of the test scene, as `npm run still` draws them
//   node tools/seq.mjs <frame> <frame> ...                           frames that are already files, in the order given
//   --cols <n>          how many in a row before a new row begins (default: all in one row)
//   --cell <w>x<h>      the box each frame is fitted into on the strip (default 480x480); --full lays each at its own size
//   --diagnostic <id>   a diagnostic view of the test scene
//   --gpu               draw on the graphics card, not in software
//   --out <file.png>    another place for the strip (default out/work/seq/<name>.png; the frames lie in the folder of that name)
//
// The output is the frames in a row on one picture, the frame's number under each, and for a run of the scene
// every frame as its own full-size PNG beside it. The record (<strip>.json) names each frame, its sha256, its
// size and its place on the strip, the window, and the code, machine and browser. The strip says nothing of
// motion between its frames: a status that judges motion from it says that motion was not watched.
// The command judges nothing: exit 0 when the strip was made.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { args, at, config } from './lib.mjs';
import { decodePng, pixelsSha256, sha256 } from './lib/png.mjs';
import { named, readPictures, sizeOf, sourceOf, stem, writePicture, writeRecord } from './lib/picture-files.mjs';
import { laySheet } from './sheet.mjs';

// The strip's own mark: the tool's layout, not a number of the game.
export const SEQ = { cell: { w: 480, h: 480 } };

/** The frames of a run: from one frame to another by a step, both ends in when the step lands on them. */
export function framesOf(from, to, step) {
  if (![from, to, step].every(Number.isInteger) || from < 0 || to < from || step < 1) throw new Error('--from and --to are whole frames from 0 up, --to not before --from, and --step a whole number from 1 up');
  const out = [];
  for (let f = from; f <= to; f += step) out.push(f);
  return out;
}

/**
 * The cell of a strip: the asked box, or with --full the largest frame's own size, so that nothing is made smaller.
 * @param {{ width: number, height: number }[]} pictures
 * @param {{ cell?: { w: number, h: number } | null, full?: boolean }} [how]
 */
export function cellFor(pictures, { cell = null, full = false } = {}) {
  if (full) return { w: Math.max(...pictures.map((p) => p.width)), h: Math.max(...pictures.map((p) => p.height)) };
  return cell ?? SEQ.cell;
}

async function sceneFrames(a, frames) {
  const { ensureBuilt, launch, openPage, pngBytes, serveDist } = await import('./browser.mjs');
  const { windowsOf } = await import('../src/core/config.mjs');
  const cfg = config();
  const windows = windowsOf(cfg);
  const name = typeof a.window === 'string' ? a.window : cfg.formats.game[0];
  if (!windows[name]) throw new Error(`there is no window "${name}". The windows are: ${Object.keys(windows).join(', ')}.`);
  const diagnostic = typeof a.diagnostic === 'string' ? a.diagnostic : null;
  ensureBuilt();
  const { width, height } = windows[name];
  const run = `test-scene-${name}-frames-${frames[0]}-${frames[frames.length - 1]}-by-${frames.length > 1 ? frames[1] - frames[0] : 1}${diagnostic ? `-${diagnostic}` : ''}`;
  const out = typeof a.out === 'string' ? a.out : `out/work/seq/${run}.png`;
  const folder = out.replace(/\.png$/i, '');
  const site = await serveDist();
  const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
  try {
    const p = await openPage(browser, site.url, { width, height, mode: 'capture', window: name, diagnostic });
    if (diagnostic) await p.page.evaluate((d) => window.showcase.setDiagnostic(d), diagnostic);
    const pictures = [];
    for (const frame of frames) {
      await p.page.evaluate((f) => window.showcase.renderFrame(f), frame);
      const bytes = pngBytes(await p.page.evaluate((f) => window.showcase.framePng(f), frame));
      const file = `${folder}/frame-${String(frame).padStart(6, '0')}.png`;
      mkdirSync(dirname(at(file)), { recursive: true });
      // The frame is kept as the page gave it, byte for byte, as `npm run still` keeps its frame.
      writeFileSync(at(file), bytes);
      const picture = decodePng(bytes);
      pictures.push({ file: named(file), sha256: sha256(bytes), bytes: bytes.length, format: 'png', ...picture, pixels: pixelsSha256(picture), frame, label: `F${frame}` });
    }
    const info = await p.page.evaluate(() => window.showcase.info());
    const outside = p.outside;
    await p.close();
    return { out, pictures, what: { scene: 'test', window: name, width, height, diagnostic, mode: 'capture', format: info.format, tier: info.tier, hashes: info.hashes, browser: version, drawing, outsideRequests: outside } };
  } finally {
    await browser.close();
    await site.close();
  }
}

async function main() {
  const a = args();
  const cell = a.cell === undefined ? null : sizeOf(a.cell);
  if (a.cell !== undefined && !cell) { console.error(`seq: --cell is width x height in pixels, as 480x480, and "${a.cell}" is not.`); return 1; }
  let got;
  if (a._.length > 0) {
    if (a.from !== undefined || a.to !== undefined || a.window !== undefined) { console.error('seq: name frames that are files, or a run of the test scene (--window, --from, --to, --step), not both.'); return 1; }
    const pictures = (await readPictures(a._)).map((p) => ({ ...p, label: stem(p.file) }));
    got = { out: typeof a.out === 'string' ? a.out : `out/work/seq/${stem(pictures[0].file)}__${pictures.length}.png`, pictures, what: { scene: null } };
  } else {
    if (a.to === undefined) { console.error('seq: name the run: --from <frame> --to <frame> --step <frames> (and --window), or the frames as files.'); return 1; }
    got = await sceneFrames(a, framesOf(a.from === undefined ? 0 : Number(a.from), Number(a.to), a.step === undefined ? 1 : Number(a.step)));
  }
  const { out, pictures, what } = got;
  const box = cellFor(pictures, { cell, full: Boolean(a.full) });
  const laid = laySheet(pictures, { cols: a.cols === undefined ? pictures.length : Number(a.cols), cell: box, names: 'file' });
  const written = writePicture(out, laid.sheet);
  const record = await writeRecord(`${out}.json`, {
    command: 'seq', strip: written, cols: laid.cols, rows: laid.rows, cell: box, ...what,
    frames: laid.cells.map((c, i) => ({ ...c, frame: pictures[i].frame ?? null, picture: sourceOf(pictures[i]) })),
  });
  console.log(`seq: ${written.file}  ${written.width} x ${written.height}  ${pictures.length} frame${pictures.length === 1 ? '' : 's'} in ${laid.rows} row${laid.rows === 1 ? '' : 's'}, each fitted into ${box.w} x ${box.h}  sha256 ${written.sha256}`);
  if (what.scene) console.log(`seq: the test scene in the window ${what.window} (${what.width} x ${what.height}), frames ${pictures.map((p) => p.frame).join(', ')}; browser ${what.browser}, drawn in ${what.drawing}; requests to another site: ${what.outsideRequests.length}`);
  console.log(`seq: record ${record}`);
  return 0;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/seq.mjs')) main().then((c) => process.exit(c), (e) => { console.error(`seq: ${e.message ?? e}`); process.exit(1); });
