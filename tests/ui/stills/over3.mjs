// THE LOOK OF THE KNIGHT OVER THE MARKS OF A BOSS'S STATUS ROW (the keeper's rows O2148 and O3808; the lead's
// sh3bs of Dec 13, 2026, 2:31 PM MT, point 5: "a sheet at true size, before and after, the worst case of each
// of the four windows, the place enlarged beside it"; his sh3bt of 2:38 PM MT, point 1: "one made case of a
// foe before him inside a marks box, enlarged, so that it is seen and not only stated").
// Builds tests/ui/stills/over3.entry.ts (the level's scene, the world's painters, the composer and the
// screens' painter themselves) beside the game's packs and, in each of the four judged windows, draws the
// deepest stand of that window by the test's own measure (over3.case.ts; tests/ui/status-row-over-knight.test.ts)
// in which a drawn pixel differs (PICK J110, below: the deepest by the measure alone may show nothing)
// twice: BEFORE (no box told to the scene: the head before the cure draws so) and AFTER (the row's boxes told).
// In the window of --foe (the first where none is named) the same stand twice more with a foe just before him.
// IT PROVES, from the drawn pixels, before a still is written: BEFORE and AFTER differ; every pixel in which
// they differ lies inside a box told to the scene (a pixel of grain allowed). The same of the pair with the
// foe; and the foe shows (the picture with him differs from the one without). Where a clause fails the tool
// says FAILED and ends 1, and tests/ui/stills/over3-sheet.py draws no sheet of that run.
// The stills (the cut about the row and the knight, a pixel a pixel) and FACTS.json go to
// out/work/stills/screens-3/over/ (git ignores out/work/). Not a test and not a part of the site.
//   node tests/ui/stills/over3.mjs [--windows wide,ipad,phoneUpright,phoneSideways] [--foe wide]
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { args, at, config } from '../../../tools/lib.mjs';
import { launch, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const SITE = at('out/work/over3-site');
const OUT = 'out/work/stills/screens-3/over';
/** A pixel of the canvas: what a box's edge may be off by where a soft edge is drawn. */
const GRAIN = 1;
/** How often BEFORE is drawn again at most till two in a row are the same. */
const REST_TRIES = 4;
/** How many stands of a window are drawn at most, the deepest first, till one differs. */
const STANDS_TRIED = 16;
/** Where the made case's foe is tried, in shares of the knight's body: aside of him, and down the picture (before him). */
const FOE_PLACES = [[1 / 2, 1 / 8], [1 / 2, 1 / 2], [1, 1 / 2]];
/** How well a try of the foe shows the case: not inside a box told; inside one BEFORE; inside one BEFORE and in fewer pixels AFTER. */
const [NOT_INSIDE, INSIDE, FEWER] = [0, 1, 2];
/** How long the page may take to stand and to measure a window, in ms. */
const WAIT_MS = 600_000;
const a = args();
const all = windowsOf(config());
const names = typeof a.windows === 'string' ? a.windows.split(',') : Object.keys(all);
for (const n of names) if (all[n] === undefined) { console.error(`over3: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const foeWindow = typeof a.foe === 'string' ? a.foe : names[0];

await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/over3.entry.ts'), formats: ['es'], fileName: () => 'look.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><canvas id="stage"></canvas><script type="module" src="look.js"></script>');
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
mkdirSync(at(OUT), { recursive: true });
const site = await serveDist(SITE);
const { browser, version, drawing } = await launch();
let failed = false;
/** The windows in which a stand's BEFORE and AFTER differ. */
let differing = 0;
const fail = (why) => { failed = true; console.error(`over3: FAILED: ${why}`); };
const facts = { browser: version, drawing, grainPx: GRAIN, foeWindow, windows: [] };
try {
  for (const name of names) {
    const { width, height } = all[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.setDefaultTimeout(WAIT_MS);
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
    await page.goto(`${site.url}?window=${name}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.over3), null, { timeout: WAIT_MS }).catch(() => { throw new Error(`the page did not start: ${faults.join(' | ') || 'no error was given'}`); });
    const boot = await page.evaluate(() => window.over3.ready);
    if (!boot.shared || !boot.land || boot.faults.length > 0) fail(`${name}: the packs did not stand (shared ${boot.shared}, land ${boot.land}; ${boot.faults.join(' | ') || 'no fault given'})`);
    if (!boot.door || !boot.node) fail(`${name}: the scene holds no door or no node of the knight's second picture (door ${boot.door}, node ${boot.node})`);
    const every = await page.evaluate(() => window.over3.stands());
    // Of the stands alike in the bar's kind, the mark's place and the depth, the first only: what is drawn differs in these.
    const seenAs = new Set();
    const stands = every.filter((s) => { const k = `${s.kind}|${s.place}|${s.under}`; if (seenAs.has(k)) return false; seenAs.add(k); return true; });
    if (stands.length === 0) { fail(`${name}: the measure found no stand with a mark's place over his picture`); await context.close(); continue; }
    const row = { window: name, width, height, stood: null, stands: stands.length, standsInAll: every.length, tried: [], pictures: {}, measures: {} };
    const take = async (stood, keep, told, foe) => {
      const got = await page.evaluate(([s, t, f, k]) => window.over3.show(s, t, f, k), [stood, told, foe, keep]);
      const { url, ...rest } = got;
      row.pictures[keep] = { ...rest, bytes: pngBytes(url) };
      return got;
    };
    const differ = (p, q, boxes) => page.evaluate(([x, y, b, g]) => window.over3.differ(x, y, b, g), [p, q, boxes, GRAIN]);
    // One stand, BEFORE and AFTER. THE PAGE AT REST: BEFORE is drawn until two in a row are the same in every
    // pixel (what comes late, a picture or a face, has come), so that no pixel of BEFORE against AFTER is the
    // page's own unrest.
    const pairOf = async (stood) => {
      let before = await take(stood, 'before', false, null);
      let rest = null;
      for (let n = 0; n < REST_TRIES; n += 1) {
        await page.evaluate(([s]) => window.over3.show(s, false, null, 'rest').then(() => null), [stood]);
        rest = await page.evaluate(([b]) => window.over3.differ('before', 'rest', b, 0), [before.boxes]);
        if (rest.count === 0) break;
        before = await take(stood, 'before', false, null);
      }
      const after = await take(stood, 'after', true, null);
      return { before, after, rest, m: await differ('before', 'after', after.boxes) };
    };
    // THE STAND SHOWN: the deepest by the measure in which a pixel differs. The measure counts by the box of his
    // picture and the box of a mark's place; whether a DRAWN pixel of a mark lies over a drawn pixel of him is
    // read from the pictures here. Where none of the stands tried differs, the deepest is kept and said so.
    // PICK J110 (game-plan/SCREENS-run.md l.993, of the boss's bar: "Never covers the knight"; the lead's order of
    // the sheet, sh3bs of 2:31 PM MT, Dec 13, 2026: "the worst case of each of the four windows"): the worst case
    // of a window is the deepest stand in which a drawn pixel differs, not the deepest by the boxes, which may
    // show nothing; how many deeper stands were drawn and showed nothing is told beside it. To undo: STANDS_TRIED 1.
    let got = null;
    for (const stood of stands.slice(0, STANDS_TRIED)) {
      got = await pairOf(stood);
      row.tried.push({ kind: stood.kind, under: stood.under, place: stood.place, fromLeft: stood.fromLeft, fromTop: stood.fromTop, share: stood.share, differ: got.m.count });
      if (got.m.count > 0) { row.stood = stood; break; }
    }
    if (row.stood === null) {
      row.noneDiffers = { tried: row.tried.length, of: stands.length };
      row.stood = stands[0];
      if (row.tried.length > 1) got = await pairOf(stands[0]);
    } else differing += 1;
    const { before, after, rest, m } = got;
    const stood = row.stood;
    row.measures.beforeDrawnTwice = rest;
    row.measures.beforeAgainstAfter = m;
    if (rest === null || rest.count > 0) fail(`${name}: the page did not come to rest: BEFORE drawn twice differs in ${rest?.count} pixels`);
    if (!before.rested || !after.rested) fail(`${name}: the window did not come to rest`);
    if (after.boxes.length === 0) fail(`${name}: the row laid tells no box`);
    if (m.outside > 0) fail(`${name}: ${m.outside} of the ${m.count} pixels in which BEFORE and AFTER differ lie outside the boxes told`);
    console.log(`over3: ${name}, ${stood.kind}: under the row's foot ${stood.under.toFixed(2)} px, the place ${stood.place} of five (at the lock ${stood.fromLeft.toFixed(2)} L from the left wall, ${stood.fromTop.toFixed(2)} L from the top; share ${stood.share}); ${after.boxes.length} boxes told; BEFORE against AFTER ${m.count} px differ, the most by ${m.most}, in ${JSON.stringify(m.box)}, outside the boxes ${m.outside}; the stand ${row.tried.length} of ${stands.length} unlike in kind, place and depth (${every.length} in all), deepest first`);
    if (row.noneDiffers) console.log(`over3: ${name}: NO STAND DIFFERS: of the ${row.noneDiffers.of} stands where a mark's place lies over his picture that are unlike in kind, place and depth (${every.length} in all), the ${row.noneDiffers.tried} deepest were drawn and BEFORE is AFTER in every pixel of each (the deepest ${stands[0].under.toFixed(2)} px under the row's foot)`);
    if (name === foeWindow && !row.noneDiffers) {
      // THE MADE CASE: a body of the first land's row before him. The tool tries the bodies in their order at each
      // place and takes the first whose picture shows inside a box told BEFORE and in fewer pixels there AFTER;
      // failing that the first that shows inside a box BEFORE; failing that the first tried, and says so.
      const foes = await page.evaluate(([s]) => window.over3.foes(s), [stood]);
      row.foeTries = [];
      let best = null;
      for (const [aside, down] of FOE_PLACES) {
        for (const spec of foes) {
          if (best !== null && best.rank === FEWER) break;
          const foe = { spec, aside, down };
          const fb = await take(stood, 'foe-before', false, foe);
          const fa = await take(stood, 'foe-after', true, foe);
          const shownBefore = await differ('before', 'foe-before', fb.boxes);
          const shownAfter = await differ('after', 'foe-after', fa.boxes);
          const [was, now] = [shownBefore.count - shownBefore.outside, shownAfter.count - shownAfter.outside];
          const rank = was > 0 && now < was ? FEWER : was > 0 ? INSIDE : NOT_INSIDE;
          row.foeTries.push({ ...foe, body: fb.foe.body, form: fb.foe.form, insideBefore: was, insideAfter: now });
          if (best === null || rank > best.rank) best = { foe, rank };
        }
      }
      if (best === null) throw new Error(`${name}: the first land's row holds no body to stand before him`);
      const fb = await take(stood, 'foe-before', false, best.foe);
      const fa = await take(stood, 'foe-after', true, best.foe);
      const pair = await differ('foe-before', 'foe-after', fa.boxes);
      const shownBefore = await differ('before', 'foe-before', fb.boxes);
      const shownAfter = await differ('after', 'foe-after', fa.boxes);
      row.measures.foeBeforeAgainstFoeAfter = pair;
      row.measures.beforeAgainstFoeBefore = shownBefore;
      row.measures.afterAgainstFoeAfter = shownAfter;
      row.foeShown = best.rank === FEWER ? 'fewer' : best.rank === INSIDE ? 'inside' : 'not inside';
      if (pair.count === 0) fail(`${name}: with the foe, BEFORE and AFTER differ in no pixel`);
      if (pair.outside > 0) fail(`${name}: with the foe, ${pair.outside} of the ${pair.count} pixels in which BEFORE and AFTER differ lie outside the boxes told`);
      if (shownBefore.count === 0 || shownAfter.count === 0) fail(`${name}: the foe shows in no pixel (before ${shownBefore.count}, after ${shownAfter.count})`);
      // The foe's pixels inside the boxes told: fewer AFTER than BEFORE where his second picture lies over the foe there.
      console.log(`over3: ${name}, the foe ${fb.foe.body} (${fb.foe.form}; the try ${row.foeTries.length}; aside ${best.foe.aside}, down ${best.foe.down} of his body): with him BEFORE against AFTER ${pair.count} px differ, outside the boxes ${pair.outside}; the foe shows in ${shownBefore.count} px BEFORE (${shownBefore.count - shownBefore.outside} inside the boxes told) and in ${shownAfter.count} px AFTER (${shownAfter.count - shownAfter.outside} inside them): ${row.foeShown}`);
    }
    if (faults.length > 0) fail(`${name}: the page's errors: ${faults.join(' | ')}`);
    facts.windows.push(row);
    await context.close();
  }
  if (differing === 0) fail('in no window do BEFORE and AFTER differ: the look shows nothing');
  // No still of a run that failed: the sheet's script finds no FACTS.json of it.
  if (!failed) {
    for (const row of facts.windows) for (const [keep, pic] of Object.entries(row.pictures)) {
      const file = `${OUT}/${row.window}-${keep}.png`;
      writeFileSync(at(file), pic.bytes);
      pic.file = file;
      pic.sha256 = createHash('sha256').update(pic.bytes).digest('hex');
      pic.size = pic.bytes.length;
      delete pic.bytes;
      console.log(`over3: ${file} (${pic.size} B)`);
    }
    writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
  }
} finally {
  await browser.close();
  await site.close();
}
process.exit(failed ? 1 : 0);
