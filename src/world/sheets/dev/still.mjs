// The proof of the sheets: the test pack (pipeline/art/test-part, pictures made by code) packed and drawn
// through the register of src/world/ on the sheets' dev page, at the four windows of config/showcase.json.
//   node src/world/sheets/dev/still.mjs                the four stills into pipeline/art/proof/, the facts beside them
//   node src/world/sheets/dev/still.mjs --windows wide only the windows named (comma separated)
//   --format png                                       the test pack as PNG (the measure of PACK.md)
// The page is served by the pinned Vite from the source, with no build; the browser is the machine's own
// Chromium through playwright-core, headless, as src/scenes/level/dev/still.mjs has it.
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
const OUT = typeof a.out === 'string' ? a.out : 'pipeline/art/proof';
const PAGE = '/src/world/sheets/dev/index.html';
// the moment drawn, in ticks of the rules: any one, the same for every window
const NOW = 0;

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'pipeline/art/test-part', '--out', PACK_OUT, '--format', format], { cwd: ROOT, encoding: 'utf8' });
process.stdout.write(packed.stdout);
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
const pack = JSON.parse(readFileSync(at(PACK_OUT, 'test', 'pack.json'), 'utf8'));

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/sheets/dev/index.html'] },
  cacheDir: at('out/work/sheets/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = { made: 'node src/world/sheets/dev/still.mjs', browser: version, drawing, pack: { format: pack.format, pxPerL: pack.pxPerL, sheets: pack.sheets, frames: Object.keys(pack.frames).length }, stills: [] };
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
  writeFileSync(at(`${OUT}/stills.json`), JSON.stringify(facts, null, 2) + '\n');
} catch (e) {
  failed = true;
  console.error(`sheets still: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
