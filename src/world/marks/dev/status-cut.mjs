// THE CUT OF THE FIVE STATUS MARKS FROM THE TWO REFERENCES (the look B):
//   node src/world/marks/dev/status-cut.mjs [--st1 <file>] [--st2 <file>] [--out assets-src/marks/status]
// The lead's order of Dec 7, 2026, 7:03 PM MT: "you cut the five by script from the two references of Dec 3
// ... with NO new generated picture"; "(1) ... fitted so that a row of five keeps the gaps that the row of A
// has"; "(2) Cut at the largest size at which any of the four windows and the films wide window draws a
// mark ... say those pixels and the bytes once loaded". His ruling of 7:07 PM MT: "you cut from those two
// files untouched, your script checks each sha256 before it cuts and stops if one differs".
//
// What it does, in this order:
//   1. Reads the sha256 of each reference from its row of ASSETS.md and takes the sha256 of the file it was
//      handed (`--st1`, `--st2`; left out, the files at their places in the repo). One that differs, or a
//      row that is not there: it stops, and nothing is cut. The references are read and never written.
//   2. Asks the marks' own module (src/world/marks/status.ts, loaded from the source) for the painted box
//      of each mark by code and for a mark's size, and the data by name for the windows' view: the largest
//      a mark's box is drawn in device pixels in a window of config/showcase.json, from the field's closest
//      view to 1.00. The closest is the least a ride may start at: the setting `field_zoom_start` or a row of
//      `field_zoom_start_choices`, which a ride may carry in its place (RunStart.fieldZoomStart), whichever
//      is the less (MARKS 130: the setting alone was read, and the cut was too small for the least row).
//      No number of the game is typed here.
//      THE FILM'S WIDE WINDOW is not set (config/showcase.json, `film`: every value null "until Project
//      Planner settles the film"): the judged windows alone are read, and the script says so.
//   3. Has dev/status-cut.py cut the five (its head says how) into the out folder, a PNG a look.
//   4. Holds each cut to the module's own fit (statusPictureBox by the cut's pixels: never fewer pixels
//      than the largest window draws) and writes pack.json beside them, a list in the packs' own form
//      (src/world/sheets/pack.ts, PackJson): a sheet a look, the frame the whole sheet. DEV ALONE: a dev page
//      enters it by hand; the sheets' builder packs the five "in the pack he picks" after the lead's look.
// Run again on the same files it writes the same bytes.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../../../tools/lib.mjs';
import { openTs } from '../../../../tools/load-ts.mjs';

const a = args();
const OUT = typeof a.out === 'string' ? a.out : 'assets-src/marks/status';
/** The two references, by their places in the repo (the rows of ASSETS.md name them so). */
const REFS = {
  st1: { repo: 'assets-src/fx-status/original/st1_marks_bare.png', looks: ['bleed', 'burn', 'chill', 'rot'] },
  st2: { repo: 'assets-src/fx-status/original/st2_marks_badge.png', looks: ['shock'] },
};
// The device pixels to one point of a judged window are the game's own (MARKS 170, before it a table typed
// here): the device scale its window rule gives a window of those pixels (src/ui/window-rule.ts,
// referenceWindow), which the app hands the scene. A window that is none of the rule's shapes stops the cut.
/** The list's own name: the folder it lies in, as a pack's is. */
const PACK = 'status';
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const stop = (why) => { console.error(`status cut: ${why}`); process.exit(1); };

// 1. The references, each by the sha256 its row of ASSETS.md holds.
const assets = readFileSync(at('ASSETS.md'), 'utf8').split('\n');
const sources = {};
for (const [key, ref] of Object.entries(REFS)) {
  const row = assets.find((line) => line.includes(`\`${ref.repo}\``));
  const said = row ? /sha256 `([0-9a-f]{64})`/.exec(row)?.[1] : undefined;
  if (!said) stop(`ASSETS.md holds no row with a sha256 of ${ref.repo}`);
  const file = typeof a[key] === 'string' ? a[key] : at(ref.repo);
  let bytes;
  try { bytes = readFileSync(file); } catch { stop(`the reference ${file} cannot be read (this clone may hold no picture of assets-src/: hand the file with --${key})`); }
  const is = sha256(bytes);
  if (is !== said) stop(`${file} is not the reference of ASSETS.md: its sha256 is ${is}, the row says ${said}. Nothing was cut.`);
  sources[key] = { file, sha: said };
}

// 2. The marks' own module and the data, from the source.
const ts = await openTs();
let ask;
let fitOf;
let names;
try {
  const status = await ts.load('src/world/marks/status.ts');
  const data = await ts.load('src/data/index.ts');
  const { visibleArea } = await ts.load('src/core/window.ts');
  const { referenceWindow } = await ts.load('src/ui/window-rule.ts');
  const rule = { areaL2: data.settingNumber('view_area_L2'), minAspect: data.settingNumber('view_min_aspect'), maxAspect: data.settingNumber('view_max_aspect') };
  const windows = [];
  let boxPx = 0;
  for (const [name, w] of Object.entries(config().windows)) {
    if (typeof w !== 'object' || !w.width || !w.height) continue;
    let pxAPoint = 0;
    try { pxAPoint = referenceWindow(name, { width: w.width, height: w.height }).deviceScale; } catch (e) { stop(`the window ${name} of config/showcase.json: ${e instanceof Error ? e.message : e}`); }
    if (!(pxAPoint > 0)) stop(`the window ${name} of config/showcase.json has no pixels a point by the game's window rule`);
    const at100 = visibleArea(w.width, w.height, rule).pxPerL;
    const views = [...new Set([data.settingNumber('field_zoom_start'), ...data.settingNumbers('field_zoom_start_choices'), 1])].sort((p, q) => p - q).map((zoom) => {
      const pxPerL = at100 / zoom;
      return { zoom, pxPerL, markPx: status.statusMarkSizeL({ pointL: pxAPoint / pxPerL }) * pxPerL };
    });
    for (const v of views) boxPx = Math.max(boxPx, v.markPx);
    windows.push({ name, width: w.width, height: w.height, pxAPoint, views });
  }
  if (!(boxPx > 0)) stop('no window was read');
  const boxes = {};
  for (const look of status.STATUS_MARK_LOOKS) boxes[look] = status.statusMarkBox(look);
  ask = { st1: sources.st1.file, st2: sources.st2.file, boxPx, boxes, windows, sizeL: data.proseNumber('status_icon_L'), part: status.STATUS_PICTURE.part, looks: [...status.STATUS_MARK_LOOKS] };
  fitOf = status.statusPictureBox;
  names = status.statusFrame;
} finally {
  await ts.close();
}

// 3. The cut.
mkdirSync(at(OUT), { recursive: true });
mkdirSync(at('out/work/marks/status-cut'), { recursive: true });
const askFile = at('out/work/marks/status-cut/ask.json');
writeFileSync(askFile, JSON.stringify({ st1: ask.st1, st2: ask.st2, boxPx: ask.boxPx, boxes: ask.boxes }));
const run = spawnSync('python3', ['-B', at('src/world/marks/dev/status-cut.py'), askFile, at(OUT)], { encoding: 'utf8' });
if (run.status !== 0) stop(`the cut failed: ${run.stderr.trim() || run.stdout.trim()}`);
const cut = JSON.parse(run.stdout.trim().split('\n').pop());

// 4. Each cut held to the module's fit, and the list.
const sheets = [];
const frames = {};
const said = {};
let memoryBytes = 0;
ask.looks.forEach((look, i) => {
  const c = cut.cuts[look];
  const bytes = readFileSync(at(OUT, c.file));
  // The pixels the file itself says (a PNG's header), not the cut's word of them.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== c.w || height !== c.h) stop(`${c.file} is ${width}x${height}, the cut said ${c.w}x${c.h}`);
  const fit = fitOf(look, width, height);
  const wide = (fit.x1 - fit.x0) * ask.boxPx;
  const high = (fit.y1 - fit.y0) * ask.boxPx;
  if (width < wide - 1e-9 || height < high - 1e-9) stop(`${c.file} of ${width}x${height} is smaller than the ${wide.toFixed(2)}x${high.toFixed(2)} the largest window draws`);
  const sha = REFS.st1.looks.includes(look) ? sources.st1.sha : sources.st2.sha;
  sheets.push({ file: c.file, width, height, bytes: statSync(at(OUT, c.file)).size, sha256: sha256(bytes) });
  frames[names(look)] = { sheet: i, x: 0, y: 0, w: width, h: height, wL: (fit.x1 - fit.x0) * ask.sizeL, hL: (fit.y1 - fit.y0) * ask.sizeL, ax: 0.5, ay: 0.5, from: [sha] };
  memoryBytes += width * height * 4;
  said[look] = { pixels: `${width}x${height}`, drawnAtMostPx: [Number(wide.toFixed(3)), Number(high.toFixed(3))], sourceBox: c.sourceBox, timesSmallerThanItsSource: Number(c.timesSmaller.toFixed(3)), bytesOnceLoaded: width * height * 4 };
});
const list = {
  pack: PACK,
  packer: 1,
  format: 'png',
  pxPerL: ask.boxPx / ask.sizeL,
  note: 'DEV ALONE: the five status marks cut by src/world/marks/dev/status-cut.mjs from the two references of Dec 3, 2026 (generated pictures, their rows in ASSETS.md; working pictures, not approved). No pack of the game holds them; a dev page enters this list by hand. The sheets builder packs them in the pack he picks after the lead has looked.',
  sheets,
  parts: { [ask.part]: { sizeL: ask.sizeL, pxPerL: ask.boxPx / ask.sizeL } },
  frames,
  looks: [],
  sources: {},
  originals: { [sources.st1.sha]: REFS.st1.repo, [sources.st2.sha]: REFS.st2.repo },
  memoryBytes,
  cut: {
    boxPx: ask.boxPx,
    windows: ask.windows,
    filmWideWindow: 'not set: config/showcase.json, film, every value null; the four judged windows alone were read',
    marks: said,
    outlineDrawnPx: Number(cut.outlineDrawnPx.toFixed(3)),
    outlineTone: cut.outlineTone,
    starLineInBadgePx: Number(cut.starLineInBadgePx.toFixed(3)),
  },
};
writeFileSync(at(OUT, 'pack.json'), JSON.stringify(list, null, 1) + '\n');
console.log(`status cut: the references are those of ASSETS.md (sha256 ${sources.st1.sha.slice(0, 12)}, ${sources.st2.sha.slice(0, 12)})`);
console.log(`status cut: the largest box of a mark in a judged window is ${ask.boxPx.toFixed(2)} px (${ask.windows.map((w) => `${w.name} ${w.views.map((v) => v.markPx.toFixed(2)).join(' to ')}`).join('; ')}); the film's wide window is not set`);
for (const look of ask.looks) console.log(`status cut: ${look} ${said[look].pixels} px, drawn at most ${said[look].drawnAtMostPx.join(' by ')}, ${said[look].timesSmallerThanItsSource} times smaller than its source, ${sheets[ask.looks.indexOf(look)].bytes} bytes the file, ${said[look].bytesOnceLoaded} once loaded`);
console.log(`status cut: ${sheets.reduce((n, s) => n + s.bytes, 0)} bytes of files, ${memoryBytes} bytes once loaded; the outline is drawn ${cut.outlineDrawnPx.toFixed(2)} px broad at the largest; ${OUT}/pack.json`);
