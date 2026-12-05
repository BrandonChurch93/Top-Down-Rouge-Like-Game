// THE PROOF of the flash made at the draw (the lead's order of Dec 4, 2026, 4:17 PM MT), from its dev page
// (dev/flash.html), BUILT: the page is built by the pinned Vite as the site is (the same target, minified)
// into out/work/scene/flash/site (git ignores it) and served from there, the packs from public/assets.
//   node src/scenes/level/dev/flash-proof.mjs [--windows wide,ipad] [--pictures 120] [--stills] [--gpu]
// In each window named (all four where none is), at the window's own cap row, with the land's packs loaded:
//  - the crowd at the cap, every body struck: the picture with the pack's stored flash frames (today) and
//    with the shapes made at the draw, read back from the canvas and held against each other, and each
//    against the same crowd unstruck (the control: the flash is in the picture);
//  - the sheet: every stored flash frame of a whole key, laid on a body beside its key at the page's sizes,
//    mirrors, turns, colours and strengths, stored and made, the same way;
//  - the draw calls of a picture, the textures made and filled, the programs and the frame buffers;
//  - the time of a picture (the scene's draw and the card's), each picture timed from outside the page, the
//    modes taken in turns; and the scene's draw alone.
// The browser is the machine's own Chromium through playwright-core, headless. Facts to out/work/scene/flash/PROOF.json.
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { build } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';
import { windowStart } from '../../../../tools/lib/judged-ride.mjs';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
const PICTURES = typeof a.pictures === 'string' ? Number(a.pictures) : 120;
const TURN = 10;
const level = 'LA1.1';
const OUT = 'out/work/scene/flash';
const SITE = at(`${OUT}/site`);
const PAGE = '/src/scenes/level/dev/flash.html';
// The packs the level holds: the shared one and its land's (their lists are read here, from the files the page is served).
const PACKS = ['common', 'la1'];
const frameNames = PACKS.flatMap((p) => Object.keys(JSON.parse(readFileSync(at(`public/assets/${p}/pack.json`), 'utf8')).frames));
const STILL_KIND = 'png';

const rules = await openRules();
const rows = {};
try {
  for (const n of names) rows[n] = (await windowStart(rules, cfg, n)).capRow;
} finally {
  await rules.close();
}

await build({
  configFile: false, root: ROOT, base: './', logLevel: 'error', publicDir: false,
  build: { target: 'es2022', outDir: SITE, emptyOutDir: true, assetsDir: 'js', sourcemap: false, modulePreload: { polyfill: false }, chunkSizeWarningLimit: 4000, rollupOptions: { input: at('src/scenes/level/dev/flash.html') } },
});
// What the server says a file is, by the end of its name (the packs' sheets are the one kind of picture it serves).
const TYPES = Object.fromEntries([['html', 'text/html; charset=utf-8'], ['js', 'text/javascript; charset=utf-8'], ['json', 'application/json'], ['webp', 'image/webp']].map(([end, type]) => [`.${end}`, type]));
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1/').pathname);
  const dir = path.startsWith('/assets/') ? at('public') : SITE;
  let file = normalize(join(dir, path));
  if (!file.startsWith(dir + sep)) { res.writeHead(403).end(); return; }
  if (!existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const ms = (from) => Number(process.hrtime.bigint() - from) / 1e6;
const sorted = (list) => [...list].sort((x, y) => x - y);
const mid = (list) => sorted(list)[Math.floor(list.length / 2)];
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const round = (n) => Math.round(n * 1000) / 1000;
const facts = { level, browser: version, drawing, page: 'built (vite build, target es2022, minified), served from out/work/scene/flash/site', picturesTimed: PICTURES, windows: {} };
let failed = false;
const fail = (line) => { failed = true; console.error(`flash proof: FAULT ${line}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const row = rows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    const outside = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
    context.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url().replace(base, '')}`); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev) && Boolean(window.flashDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the flash page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || !world.land || world.faults.length) fail(`${name}: the world did not load: ${JSON.stringify(world.faults)}`);
    const pairs = await page.evaluate((list) => window.flashDev.pairs(list), frameNames);
    const wrapped = await page.evaluate(() => window.flashDev.wrap());
    if (wrapped.some((w) => w.startsWith('NO PAINTER'))) fail(`${name}: ${wrapped.filter((w) => w.startsWith('NO PAINTER')).join(', ')}`);
    const load = await page.evaluate(([r]) => window.sceneDev.load('cap', r, 0), [row]);
    const w = { width, height, capRow: row, bodies: load.enemies, pack: pairs };

    // The crowd at the cap: unstruck, struck with the stored frames (twice: the control of the reading), struck and made.
    const crowd = await page.evaluate(() => {
      const f = window.flashDev;
      const before = f.calls();
      f.set(false, false); const plain = f.shot('plain', 0.5);
      f.set(true, false); const stored = f.shot('stored', 0.5);
      const again = f.shot('stored again', 0.5);
      const mid = f.calls();
      f.set(true, true); const made = f.shot('made', 0.5);
      const after = f.calls();
      return { plain, stored, again, made, before, mid, after,
        storedAgainstMade: f.compare('stored', 'made'), plainAgainstStored: f.compare('plain', 'stored'), plainAgainstMade: f.compare('plain', 'made'), storedAgainstItself: f.compare('stored', 'stored again') };
    });
    w.crowd = {
      flashPicturesStored: crowd.stored.stored, partFramesKeptStored: crowd.stored.keptPart, shapesMade: crowd.made.made, storedLeftWhenMade: crowd.made.stored, partFramesKeptMade: crowd.made.keptPart,
      drawCalls: { unstruck: crowd.plain.draws, stored: crowd.stored.draws, made: crowd.made.draws },
      indices: { unstruck: crowd.plain.indices, stored: crowd.stored.indices, made: crowd.made.indices },
      storedAgainstMade: crowd.storedAgainstMade, unstruckAgainstStored: crowd.plainAgainstStored, unstruckAgainstMade: crowd.plainAgainstMade, storedAgainstItself: crowd.storedAgainstItself,
      texturesMadeByTheFirstMadePicture: crowd.after.texturesMade - crowd.mid.texturesMade, texturesFilledByIt: crowd.after.texturesFilled - crowd.mid.texturesFilled,
      programsMadeByIt: crowd.after.programs - crowd.mid.programs, frameBuffersMadeByIt: crowd.after.frameBuffers - crowd.mid.frameBuffers,
    };
    if (crowd.storedAgainstMade.most > 1) fail(`${name}: the crowd, stored against made: a channel differs by ${crowd.storedAgainstMade.most} of 255 (${crowd.storedAgainstMade.overOne} pixels over 1)`);
    if (crowd.plainAgainstStored.differ === 0 || crowd.plainAgainstMade.differ === 0) fail(`${name}: the struck crowd's picture is the unstruck one: no flash was drawn`);
    if (crowd.storedAgainstItself.differ !== 0) fail(`${name}: the same picture read twice differs in ${crowd.storedAgainstItself.differ} pixels`);
    if (crowd.made.made === 0 || crowd.made.stored !== 0) fail(`${name}: ${crowd.made.made} shapes made, ${crowd.made.stored} whole keys left stored`);
    if (w.crowd.texturesMadeByTheFirstMadePicture || w.crowd.texturesFilledByIt || w.crowd.frameBuffersMadeByIt) fail(`${name}: the made picture asked the card for a texture or a frame buffer`);

    // The sheet: every stored flash frame of a whole key over its key, stored and made. APART: each in a cell of
    // its own, none over another: what one flash frame differs by, the order's term. STACKED: one on every body
    // where it stands, shapes over shapes: harder than the order's (the layers' differences add up), said, not judged.
    const sheets = await page.evaluate(([n]) => {
      const f = window.flashDev;
      const run = (apart, each) => {
        const out = { passes: 0, framesAPass: each, pixelsDiffering: 0, most: 0, overOne: 0, sheetAgainstCrowd: 0, laidStored: 0, laidMade: 0, drawsStored: [], drawsMade: [] };
        for (let from = 0; from < n; from += each) {
          f.set(false, false, 'stored', from, false, apart); const s = f.shot('sheet stored', 0.5);
          f.set(false, false, 'made', from, false, apart); const m = f.shot('sheet made', 0.5);
          const c = f.compare('sheet stored', 'sheet made');
          out.passes++;
          out.pixelsDiffering += c.differ; out.overOne += c.overOne; out.most = Math.max(out.most, c.most);
          out.sheetAgainstCrowd += f.compare('sheet stored', 'plain').differ;
          out.laidStored += s.sheet; out.laidMade += m.sheet;
          out.drawsStored.push(s.draws); out.drawsMade.push(m.draws);
        }
        return out;
      };
      const grid = f.cells();
      f.set(false, false, 'stored', 0, false, true);
      const each = f.shot('sheet stored', 0.5).sheet;
      const out = { cells: grid, apart: run(true, each), stacked: run(false, f.shot('plain again', 0.5).bodies || 1) };
      f.set(false, false);
      return out;
    }, [pairs.pairs]);
    w.sheet = sheets;
    const sheet = sheets.apart;
    if (sheet.laidMade < pairs.pairs || sheet.laidStored !== sheet.laidMade) fail(`${name}: the sheet laid apart holds ${sheet.laidMade} frames made, ${sheet.laidStored} stored, of ${pairs.pairs}`);
    if (sheet.most > 1) fail(`${name}: the sheet laid apart, stored against made: a channel differs by ${sheet.most} of 255 (${sheet.overOne} pixels over 1)`);
    if (sheet.sheetAgainstCrowd === 0) fail(`${name}: the sheet's picture is the crowd's: the sheet was not drawn`);
    if (sheets.stacked.most > 1) console.log(`flash proof: SAID ${name}: the STACKED sheet (shapes over shapes, not the order's term), stored against made: a channel differs by ${sheets.stacked.most} of 255 in ${sheets.stacked.overOne} pixels`);

    // The times: one picture a call, from outside; the modes in turns of TURN pictures.
    // `today`: the scene's sink as the scene made it. `todayThroughThePatch`: today's stored frames laid through the
    // page's patch (a look-up of the frame's name a picture), so that what the patch costs is not laid on the way.
    const modes = { unstruck: [false, false, '', 0, true], today: [true, false, '', 0, true], todayThroughThePatch: [true, false, '', 0, false], made: [true, true, '', 0, false] };
    const times = Object.fromEntries(Object.keys(modes).map((m) => [m, []]));
    const draws = Object.fromEntries(Object.keys(modes).map((m) => [m, []]));
    const empty = [];
    await page.evaluate(() => window.sceneDev.drawAndRender(3));
    for (let done = 0; done < PICTURES; done += TURN) {
      for (const m of Object.keys(modes)) {
        await page.evaluate((set) => { window.flashDev.set(...set); window.sceneDev.drawAndRender(2); }, modes[m]);
        for (let i = 0; i < TURN; i++) {
          const t = process.hrtime.bigint();
          await page.evaluate(() => window.sceneDev.drawAndRender(1));
          times[m].push(ms(t));
        }
        const t = process.hrtime.bigint();
        await page.evaluate(() => window.sceneDev.drawOnly(40));
        draws[m].push(ms(t) / 40);
      }
      for (let i = 0; i < TURN; i++) {
        const t = process.hrtime.bigint();
        await page.evaluate(() => window.sceneDev.nothing(1));
        empty.push(ms(t));
      }
    }
    const call = mid(empty);
    w.timeMs = { aCallIntoThePage: round(call) };
    for (const m of Object.keys(modes)) {
      const s = sorted(times[m]);
      w.timeMs[m] = { pictures: s.length, median: round(mid(s) - call), ninetyFifth: round(s[Math.floor(s.length * 0.95)] - call), worst: round(s[s.length - 1] - call), drawAloneMedian: round(mid(draws[m])) };
    }
    w.timeMs.madeOverToday = { median: round(w.timeMs.made.median / w.timeMs.today.median), worst: round(w.timeMs.made.worst / w.timeMs.today.worst), drawAlone: round(w.timeMs.made.drawAloneMedian / w.timeMs.today.drawAloneMedian) };
    w.timeMs.madeOverTodayThroughThePatch = { median: round(w.timeMs.made.median / w.timeMs.todayThroughThePatch.median), drawAlone: round(w.timeMs.made.drawAloneMedian / w.timeMs.todayThroughThePatch.drawAloneMedian) };
    const end = await page.evaluate(() => window.flashDev.calls());
    w.cardAtTheEnd = { texturesMade: end.texturesMade, texturesMadeBeforeTheFirstMadePicture: crowd.mid.texturesMade, texturesFilled: end.texturesFilled, texturesFilledBefore: crowd.mid.texturesFilled, programs: end.programs, programsBefore: crowd.mid.programs, frameBuffers: end.frameBuffers, frameBuffersBefore: crowd.mid.frameBuffers };
    if (end.texturesMade !== crowd.mid.texturesMade || end.texturesFilled !== crowd.mid.texturesFilled || end.frameBuffers !== crowd.mid.frameBuffers) fail(`${name}: textures or frame buffers were asked of the card after the first made picture`);

    if (a.stills) {
      w.stills = {};
      for (const [label, set] of [['unstruck', [false, false]], ['stored', [true, false]], ['made', [true, true]], ['sheet-stored', [false, false, 'stored', 0, false, true]], ['sheet-made', [false, false, 'made', 0, false, true]]]) {
        const got = await page.evaluate(([l, s]) => { window.flashDev.set(...s); return window.flashDev.still(`still ${l}`, 0.5); }, [label, set]);
        const bytes = pngBytes(got.url);
        const file = `${OUT}/${name}-${label}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        w.stills[label] = { file, bytes: bytes.length, sha256: sha(bytes) };
      }
      const pair = await page.evaluate(() => ({ storedAgainstMade: window.flashDev.compare('still stored', 'still made'), unstruckAgainstStored: window.flashDev.compare('still unstruck', 'still stored'), sheetStoredAgainstMade: window.flashDev.compare('still sheet-stored', 'still sheet-made') }));
      w.stills.pairs = pair;
      await page.evaluate(() => window.flashDev.set(false, false));
    }
    w.errors = errors;
    w.outside = outside;
    if (errors.length) fail(`${name}: the page said: ${errors.join(' | ')}`);
    if (outside.length) fail(`${name}: asked of another site: ${outside.join(', ')}`);
    facts.windows[name] = w;
    console.log(`flash proof: ${name} ${width}x${height}, cap row ${row}, ${load.enemies} bodies: stored ${w.crowd.flashPicturesStored} flash pictures (+${w.crowd.partFramesKeptStored} of parts), made ${w.crowd.shapesMade} shapes (+${w.crowd.partFramesKeptMade} of parts kept stored); stored against made ${crowd.storedAgainstMade.differ} px differ, most ${crowd.storedAgainstMade.most} of 255; unstruck against stored ${crowd.plainAgainstStored.differ} px; sheet apart ${sheet.laidMade} frames in ${sheet.passes} passes: ${sheet.pixelsDiffering} px differ, most ${sheet.most}; stacked ${sheets.stacked.laidMade} in ${sheets.stacked.passes}: ${sheets.stacked.pixelsDiffering} px, most ${sheets.stacked.most}; draw calls unstruck ${crowd.plain.draws}, stored ${crowd.stored.draws}, made ${crowd.made.draws}; a picture ${w.timeMs.today.median} ms today, ${w.timeMs.made.median} ms made (worst ${w.timeMs.today.worst}, ${w.timeMs.made.worst}); textures made by the made way ${end.texturesMade - crowd.mid.texturesMade}, programs ${end.programs - crowd.mid.programs}`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
facts.failed = failed;
writeFileSync(at(`${OUT}/PROOF${typeof a.windows === 'string' ? `-${names.join('-')}` : ''}.json`), JSON.stringify(facts, null, 1));
process.exit(failed ? 1 : 0);
