// The proof of the sheets: the test pack (pipeline/art/test-part, pictures made by code) packed and drawn
// through the register of src/world/ on the sheets' dev page, at the four windows of config/showcase.json.
//   node src/world/sheets/dev/still.mjs                the stills into out/work/sheets/proof/, the facts beside them: the
//                                                      sheets' own page, and the REAL level (level.html: the scene of the
//                                                      build on a run of the real rules) with the test pack entered
//   --seed 20261202 --at 30                            the run's seed and the second of its clock the level is stilled at
//   node src/world/sheets/dev/still.mjs --windows wide only the windows named (comma separated)
//   --format png                                       the test pack as PNG (the measure of PACK.md)
// The page is served by the pinned Vite from the source, with no build; the browser is the machine's own
// Chromium through playwright-core, headless, as the scene's own still script has it.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`sheets still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const format = a.format === 'png' ? 'png' : 'webp';
const PACK_OUT = 'out/work/pack-test';
// no folder typed: under out/work/ (git leaves it out); the committed proofs are made again only by a typed `--out pipeline/art/proof`
const OUT = typeof a.out === 'string' ? a.out : 'out/work/sheets/proof';
const PAGE = '/src/world/sheets/dev/index.html';
const LEVEL = '/src/world/sheets/dev/level.html';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
// the moment drawn, in ticks of the rules: any one, the same for every window
const NOW = 0;

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'pipeline/art/test-part', '--out', PACK_OUT, '--format', format], { cwd: ROOT, encoding: 'utf8' });
process.stdout.write(packed.stdout);
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
const pack = JSON.parse(readFileSync(at(PACK_OUT, 'test', 'pack.json'), 'utf8'));

const server = await createServer({
  // appType 'mpa': a path that is not there is answered 404, as a plain host of files answers it. Vite's default
  // answers such a path with the root index.html, whose script (src/app/main.ts) this server cannot transform:
  // `virtual:showcase-config` is made by the project's own config, which is not read here (configFile: false).
  configFile: false, root: ROOT, logLevel: 'error', appType: 'mpa',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/sheets/dev/index.html', 'src/world/sheets/dev/level.html'] },
  cacheDir: at('out/work/sheets/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = { made: 'node src/world/sheets/dev/still.mjs', browser: version, drawing, pack: { format: pack.format, pxPerL: pack.pxPerL, sheets: pack.sheets, frames: Object.keys(pack.frames).length }, stills: [], level: { seed, second, stills: [] } };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [], errors = [], asked = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) { if (url.includes(PACK_OUT)) asked.push(url.slice(base.length)); return route.continue(); }
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sheetsDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    // before the pack is entered nothing is loaded and every thing is a stand-in
    const before = await page.evaluate(() => window.sheetsDev.draw(0));
    const askedBefore = asked.length;
    const stood = await page.evaluate((b) => window.sheetsDev.enter(b), `/${PACK_OUT}/`);
    const after = await page.evaluate((n) => window.sheetsDev.draw(n), NOW);
    const bytes = pngBytes(await page.evaluate((n) => window.sheetsDev.png(n), NOW));
    const view = await page.evaluate(() => window.sheetsDev.view);
    // after leave the stand-ins show again
    const left = await page.evaluate(() => { window.sheetsDev.leave(); return window.sheetsDev.draw(0); });
    const file = `${OUT}/Dusk Knight - test sheet - ${width}x${height}.png`;
    writeFileSync(at(file), bytes);
    const fact = { file, window: name, width, height, pxPerL: view.pxPerL, viewL: [view.widthL, view.heightL], bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), before, askedBefore, stood, after, left, asked, outside: outside.length };
    facts.stills.push(fact);
    console.log(`sheets still: ${file}  ${width}x${height}  ${view.pxPerL.toFixed(2)} px a L  ${bytes.length} bytes; before enter: ${before.pictures} pictures, ${before.standIns} stand-ins, ${askedBefore} files asked; entered ${stood}: ${after.pictures} pictures, ${after.standIns} stand-ins, ${after.missing} missing; after leave: ${left.pictures} pictures, ${left.standIns} stand-ins`);
    if (!stood || after.missing || after.standIns || before.pictures || askedBefore || left.pictures || errors.length || outside.length) { failed = true; console.error(`sheets still: ${name}: FAULT ${errors.join(' | ')}`); }
    await context.close();
  }
  // The real level: a run of the real rules ridden by the page's rider to a second of its clock. One
  // picture with nothing entered (every thing a stand-in, counted), one with the test pack entered (kept).
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [], errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + LEVEL);
    await page.waitForFunction(() => Boolean(window.sheetsLevel), null, { timeout: 60000 }).catch(() => { throw new Error(`the level page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    await page.evaluate(([s]) => window.sheetsLevel.startRun('computer', s), [seed]);
    const got = await page.evaluate(([sec]) => window.sheetsLevel.rideTo(sec), [second]);
    const before = await page.evaluate(() => { window.sheetsLevel.asked(); const c = window.sheetsLevel.show(0.5); return { ...c, asked: window.sheetsLevel.asked() }; });
    const stood = await page.evaluate((b) => window.sheetsLevel.enter(b), `/${PACK_OUT}/`);
    const shot = await page.evaluate(() => { window.sheetsLevel.asked(); const c = window.sheetsLevel.show(0.5); const asked = window.sheetsLevel.asked(); return { url: window.sheetsLevel.png(0.5), counts: c, asked }; });
    const left = await page.evaluate(() => { window.sheetsLevel.leave(); window.sheetsLevel.asked(); const c = window.sheetsLevel.show(0.5); return { ...c, asked: window.sheetsLevel.asked() }; });
    const bytes = pngBytes(shot.url);
    const file = `${OUT}/Dusk Knight - test sheet in the level - ${width}x${height}.png`;
    writeFileSync(at(file), bytes);
    facts.level.stills.push({ file, window: name, width, height, clockS: got.clockS, end: got.end, bodies: got.enemies, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), before, stood, after: { ...shot.counts, asked: shot.asked }, left, outside: outside.length });
    console.log(`sheets still: ${file}  ${width}x${height}  ${bytes.length} bytes; seed ${seed}, ${Number(got.clockS).toFixed(2)} s of the clock (${got.end}), bodies ${got.enemies}; before enter: pictures ${before.pictures}, painters asked ${before.asked}; entered ${stood}: parts ${shot.counts.parts}, pictures ${shot.counts.pictures}, painters asked ${shot.asked}; after leave: pictures ${left.pictures}, painters asked ${left.asked}`);
    if (got.end !== 'reached' || !stood || before.pictures || before.asked || !shot.counts.pictures || left.pictures || left.asked || errors.length || outside.length) { failed = true; console.error(`sheets still: the level at ${name}: FAULT ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/stills.json`), JSON.stringify(facts, null, 2) + '\n');
} catch (e) {
  failed = true;
  console.error(`sheets still: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
