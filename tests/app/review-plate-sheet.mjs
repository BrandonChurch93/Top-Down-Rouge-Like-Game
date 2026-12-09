// THE SHEET OF THE PLAY COPY'S START VIEWS ON THEIR PLATE (the lead's order of Dec 8, 2026, 8:52 PM MT; row
// O2155: "the block stands on the kits own shade or plate ... so that every row reads over the painting ...
// with the piece a before and after sheet of the computer and the upright phone at true size").
//
//   node tests/app/review-plate-sheet.mjs --stills <folder> [--dist <a built play copy>] [--windows a,b]
//       the stills of one built play copy (by default out/work/dist-review, which the page's check builds with
//       the door's word): in the computer's window and in the upright phone's, each opened as its device opens
//       it (tests/app/true-window.mjs), the fresh Title of the game's own page is taken through the page's true
//       door for stills (window.showcase.gamePng). Each still is written as <folder>/<window>--title.png with
//       one record, <folder>/stills.json, which names where the rows of the start views stand in it.
//       --windows names other windows of the config to take (to look at the four); the sheets are of the two.
//   node tests/app/review-plate-sheet.mjs --before <folder> --after <folder> --out <file.png>
//       two sheets: <file.png>, the whole windows, before beside after, made smaller to be seen at once; and
//       <file>--true.png, the block of the start views cut from each still PIXEL FOR PIXEL (nothing scaled),
//       before beside after. THE SHEETS ARE LAID ONLY IF THE STILLS DIFFER, pair by pair (the lead's rule of
//       the sheets: "every sheet setting two states side by side is made by a script that PROVES the stills
//       differ"): each pair is of one size and of one moment of the Title, its two files are not the same
//       bytes, and the cut round the block differs as well, while there are as many rows as before (inside
//       the plate a row is narrower by the kit's inset, so the rows' width is named, not judged).
//       The record beside the sheet (<file.png>.json) names each still, its sha256 and the cut.
//
// It judges no number of the game and types none: what the plate is and that it holds the block, the test holds
// (tests/app/review-plate.test.ts). Exit code 0 only when the stills were taken, or the sheets were laid.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { launch, pngBytes, record, serveDist } from '../../tools/browser.mjs';
import { args, at } from '../../tools/lib.mjs';
import { crop, decodePng, sha256 } from '../../tools/lib/png.mjs';
import { writePicture, writeRecord } from '../../tools/lib/picture-files.mjs';
import { laySheet } from '../../tools/sheet.mjs';
import { trueWindow } from './true-window.mjs';

/** The two windows of the order, by the config's names: the computer and the upright phone. */
const WINDOWS = ['wide', 'phoneUpright'];
const TITLE = 'title';
const STILLS = 'stills.json';
/** The sheet's own layout (no number of the game): the cell of the whole windows; and round the rows of the block, how many of the rows' own heights are cut over them and under them, and of their own width at each side. */
const CELL = { w: 620, h: 620 };
const CUT = { over: 3, under: 2, beside: 0.5 };

const a = args();
const fail = (words) => { console.error(`review-plate-sheet: ${words}`); process.exit(1); };
/** The control of a row of the start views, read from the door's own file: nothing of it is typed here. */
const source = readFileSync(at('src', 'app', 'review-door.ts'), 'utf8');
const ROW = /export const zoomControl = \(row: number\): string => `([^$`]+)\$\{row\}`/.exec(source)?.[1] ?? fail('src/app/review-door.ts names no control of a row');

async function takeStills(folder) {
  const dist = typeof a.dist === 'string' ? resolve(a.dist) : at('out', 'work', 'dist-review');
  if (!existsSync(join(dist, 'index.html'))) fail(`${dist} holds no built play copy: build one with the door's word (the page's check does: node tests/app/page-check.mjs only=review)`);
  mkdirSync(folder, { recursive: true });
  const site = await serveDist(dist);
  const { browser, version, drawing } = await launch({});
  const taken = [];
  try {
    for (const name of typeof a.windows === 'string' ? a.windows.split(',') : WINDOWS) {
      const { family, context: how } = trueWindow(name);
      const context = await browser.newContext({ ...how, colorScheme: 'dark', reducedMotion: 'no-preference' });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
      try {
        await page.goto(`${site.url}?${new URLSearchParams({ mode: 'capture', window: name, scene: 'game' })}`, { waitUntil: 'load' });
        await page.waitForFunction(() => Boolean(window.showcase && window.game));
        await page.evaluate(() => window.showcase.ready);
        const bytes = pngBytes(await page.evaluate(() => window.showcase.gamePng()));
        const read = await page.evaluate((prefix) => {
          const g = window.game;
          return { screen: g.screen(), laid: g.laid(), layout: g.layout(), rows: g.controls().filter((c) => c.id.startsWith(prefix)).map((c) => ({ id: c.id, x: c.x, y: c.y, width: c.width, height: c.height, enabled: c.enabled })) };
        }, ROW);
        if (read.screen?.id !== TITLE) fail(`${name}: the page opens on ${JSON.stringify(read.screen)}, not on the Title`);
        if (read.layout.family !== family) fail(`${name}: the page lays ${read.layout.family}, not the family of the window, ${family}`);
        if (read.rows.length === 0) fail(`${name}: the Title holds no row of the start views: ${dist} is not a play copy, or no band held the block`);
        if (faults.length > 0) fail(`${name}: the page threw: ${faults.join(' | ')}`);
        const path = join(folder, `${name}--${TITLE}.png`);
        writeFileSync(path, bytes);
        const picture = decodePng(bytes);
        taken.push({ window: name, family, file: path, sha256: sha256(bytes), bytes: bytes.length, width: picture.width, height: picture.height, screen: read.screen, laid: read.laid, scale: read.layout.scale, rows: read.rows });
        console.log(`review-plate-sheet: ${name} (${family}): ${picture.width} x ${picture.height}, ${read.rows.length} rows, ${JSON.stringify(read.screen)}; ${path}`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
    await site.close();
  }
  writeFileSync(join(folder, STILLS), `${JSON.stringify({ ...record({ command: 'review-plate-sheet --stills', browser: version, drawing, dist }), stills: taken }, null, 2)}\n`);
  console.log(`review-plate-sheet: ${taken.length} stills in ${folder}`);
}

/** The box that holds every row of a still, in its px. */
function rowsBox(still) {
  const left = Math.min(...still.rows.map((r) => r.x)), top = Math.min(...still.rows.map((r) => r.y));
  const right = Math.max(...still.rows.map((r) => r.x + r.width)), bottom = Math.max(...still.rows.map((r) => r.y + r.height));
  return { x: left, y: top, w: right - left, h: bottom - top };
}

async function laySheets(beforeAt, afterAt, out) {
  const read = (folder) => {
    const path = join(folder, STILLS);
    if (!existsSync(path)) fail(`${folder} holds no ${STILLS}: take its stills first (--stills)`);
    return JSON.parse(readFileSync(path, 'utf8'));
  };
  const was = read(beforeAt), now = read(afterAt);
  const whole = [], cuts = [], pairs = [];
  let same = 0;
  for (const name of WINDOWS) {
    const find = (list) => list.stills.find((s) => s.window === name) ?? fail(`no still of ${name}`);
    const before = find(was), after = find(now);
    const b = readFileSync(before.file), n = readFileSync(after.file);
    const pb = decodePng(b), pn = decodePng(n);
    // The cut: one box for both stills, round the rows of both, widened by the rows' own measures; kept in the picture.
    const rb = rowsBox(before), rn = rowsBox(after);
    const rows = { x: Math.min(rb.x, rn.x), y: Math.min(rb.y, rn.y), right: Math.max(rb.x + rb.w, rn.x + rn.w), bottom: Math.max(rb.y + rb.h, rn.y + rn.h) };
    const high = Math.max(rb.h, rn.h), wide = rows.right - rows.x;
    const x = Math.max(0, Math.floor(rows.x - wide * CUT.beside)), y = Math.max(0, Math.floor(rows.y - high * CUT.over));
    const box = { x, y, w: Math.min(pb.width, Math.ceil(rows.right + wide * CUT.beside)) - x, h: Math.min(pb.height, Math.ceil(rows.bottom + high * CUT.under)) - y };
    const oneSize = pb.width === pn.width && pb.height === pn.height;
    const cb = oneSize ? crop(pb, box) : null, cn = oneSize ? crop(pn, box) : null;
    // THE PROOF: one size, one moment of the Title, other bytes; the cut round the block differs too (what the
    // order changes stands there); and no row was lost to the plate.
    const cutDiffers = cb !== null && cn !== null && !Buffer.from(cb.data).equals(Buffer.from(cn.data));
    const differ = sha256(b) !== sha256(n) && oneSize && before.laid === after.laid && cutDiffers && before.rows.length === after.rows.length;
    if (!differ) same += 1;
    console.log(`review-plate-sheet: ${differ ? 'PASS' : 'FAIL'}  ${name}: ${before.laid} and ${after.laid}; ${pb.width} x ${pb.height} and ${pn.width} x ${pn.height}; the files ${sha256(b) !== sha256(n) ? 'differ' : 'are the same'}, the cut ${JSON.stringify(box)} ${cutDiffers ? 'differs' : 'does not differ'}; the rows ${rb.w} px wide before, ${rn.w} px after`);
    whole.push({ ...pb, label: `${name} before` }, { ...pn, label: `${name} after` });
    if (cb !== null && cn !== null) cuts.push({ ...cb, label: `${name} before, true size` }, { ...cn, label: `${name} after, true size` });
    pairs.push({ window: name, family: after.family, differ, cut: box, before: { file: before.file, sha256: sha256(b), laid: before.laid, rows: rb }, after: { file: after.file, sha256: sha256(n), laid: after.laid, rows: rn } });
  }
  if (same > 0) fail(`${same} pair${same === 1 ? '' : 's'} of stills do not differ as the order asks: no sheet is laid`);
  const sheet = laySheet(whole, { cols: 2 * WINDOWS.length, cell: CELL, names: 'file' });
  const written = writePicture(out, sheet.sheet);
  // The cuts at true size: a cell as large as the largest cut, so nothing is made smaller (tools/sheet.mjs fits and never enlarges).
  const cell = { w: Math.max(...cuts.map((c) => c.width)), h: Math.max(...cuts.map((c) => c.height)) };
  const trueSheet = laySheet(cuts, { cols: 2, cell, names: 'file' });
  if (trueSheet.cells.some((c) => c.scale !== 1)) fail('a cut was made smaller on the sheet of true size');
  const trueOut = out.replace(/\.png$/, '--true.png');
  const trueWritten = writePicture(trueOut, trueSheet.sheet);
  const rec = await writeRecord(`${out}.json`, { command: 'review-plate-sheet', sheet: written, trueSheet: trueWritten, cell: CELL, trueCell: cell, before: { commit: was.commit, dirty: was.dirty, dist: was.dist }, after: { commit: now.commit, dirty: now.dirty, dist: now.dist }, pairs });
  console.log(`review-plate-sheet: ${written.file}  ${written.width} x ${written.height}, ${written.bytes} B; ${trueWritten.file}  ${trueWritten.width} x ${trueWritten.height}, ${trueWritten.bytes} B, every cut pixel for pixel; ${pairs.length} pairs, every pair differs; record ${rec}`);
}

if (typeof a.stills === 'string') await takeStills(resolve(a.stills));
else if (typeof a.before === 'string' && typeof a.after === 'string' && typeof a.out === 'string') await laySheets(resolve(a.before), resolve(a.after), a.out);
else fail('name --stills <folder>, or --before <folder> --after <folder> --out <file.png>');
