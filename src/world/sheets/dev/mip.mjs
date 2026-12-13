// The measure of mipmaps on a moving body (PACK.md, The texture). One tick of the real level (level.html), the
// painted bodies' packs entered once without and once with mipmaps, at the rules' zoom 1 and at the most the
// boss's camera zooms out (`boss_camera_max_zoom_out` of src/data, read by the page). For each of the four,
// STEPS pictures of the same tick with the draw's alpha stepping from 0 toward 1: the bodies move by parts
// of a pixel between two pictures. mip.py takes the numbers and lays the proof sheet.
//   node src/world/sheets/dev/mip.mjs [--base /assets/] [--packs common,la1] [--seed 20261202] [--at 30] [--out out/work/sheets/proof]
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const { width, height } = cfg.windows.wide;
// no folder typed: under out/work/ (git leaves it out); the committed proofs are made again only by a typed `--out pipeline/art/proof`
const OUT = typeof a.out === 'string' ? a.out : 'out/work/sheets/proof';
const WORK = 'out/work/sheets/mip';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
const packBase = typeof a.base === 'string' ? a.base : '/assets/';
const packs = typeof a.packs === 'string' ? a.packs.split(',') : ['common', 'la1'];
const STEPS = 16;
// a frame of the packs whose sheet is asked how it stands on the card
const probe = typeof a.probe === 'string' ? a.probe : 'body-la1-boar-raider/move-1';

const server = await createServer({
  // appType 'mpa': a path that is not there is answered 404, as a plain host of files answers it. Vite's default
  // answers such a path with the root index.html, whose script (src/app/main.ts) this server cannot transform:
  // `virtual:showcase-config` is made by the project's own config, which is not read here (configFile: false).
  configFile: false, root: ROOT, logLevel: 'error', appType: 'mpa',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/sheets/dev/level.html'] },
  cacheDir: at('out/work/sheets/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  rmSync(at(WORK), { recursive: true, force: true });
  mkdirSync(at(WORK), { recursive: true });
  mkdirSync(at(OUT), { recursive: true });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + LEVEL_PAGE());
  await page.waitForFunction(() => Boolean(window.sheetsLevel), null, { timeout: 60000 });
  await page.evaluate(([s]) => { window.sheetsLevel.bodiesOnly(); return window.sheetsLevel.startRun('computer', s); }, [seed]);
  const got = await page.evaluate(([sec]) => window.sheetsLevel.rideTo(sec), [second]);
  const most = await page.evaluate(() => window.sheetsLevel.zoomTo(1));
  const sets = [];
  for (const zoom of [1, most]) {
    await page.evaluate(([z]) => window.sheetsLevel.zoomTo(z), [zoom]);
    // the stand-ins of this zoom: where the bodies are, for the crop
    const plain = pngBytes(await page.evaluate(() => window.sheetsLevel.png(0)));
    const plainFile = `${WORK}/zoom-${zoom}-standin.png`;
    writeFileSync(at(plainFile), plain);
    for (const mip of [false, true]) {
      for (const p of packs) if (!(await page.evaluate(([b, n, m]) => window.sheetsLevel.enter(b, n, m), [packBase, p, mip]))) throw new Error(`the pack ${p} did not enter`);
      const urls = await page.evaluate(([n]) => window.sheetsLevel.steps(n), [STEPS]);
      const files = urls.map((u, i) => { const f = `${WORK}/zoom-${zoom}-mip-${mip ? 'on' : 'off'}-${String(i).padStart(2, '0')}.png`; writeFileSync(at(f), pngBytes(u)); return f; });
      // after the pictures: the card holds the levels only once the sheet was drawn
      const sheet = await page.evaluate(([n]) => window.sheetsLevel.sheetOf(n), [probe]);
      if (!sheet || sheet.mipmaps !== mip || (sheet.mipLevels > 1) !== mip) throw new Error(`mipmaps ${mip ? 'on' : 'off'} were asked and the sheet stands as ${JSON.stringify(sheet)}`);
      for (const p of packs) await page.evaluate(([n]) => window.sheetsLevel.leave(n), [p]);
      sets.push({ zoom, mipmaps: mip, sheet, standIn: plainFile, files });
    }
  }
  if (errors.length) throw new Error(errors.join(' | '));
  await context.close();
  const job = `${WORK}/job.json`;
  writeFileSync(at(job), JSON.stringify({ made: 'node src/world/sheets/dev/mip.mjs', browser: version, drawing, width, height, seed, tick: got.tick, steps: STEPS, sets, out: OUT }, null, 2));
  const run = spawnSync('python3', [at('src/world/sheets/dev/mip.py'), at(job), ROOT], { encoding: 'utf8' });
  process.stdout.write(run.stdout);
  if (run.status !== 0) { failed = true; process.stderr.write(run.stderr); }
} catch (e) {
  failed = true;
  console.error(`mip: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);

function LEVEL_PAGE() { return '/src/world/sheets/dev/level.html'; }
