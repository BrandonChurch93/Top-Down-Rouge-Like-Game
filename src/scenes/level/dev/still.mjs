// The stills and the draw time of a level's scene, from its dev page (dev/index.html).
//   node src/scenes/level/dev/still.mjs                  the demo state at the three windows of Phase 1, plain and in the standins view
//   node src/scenes/level/dev/still.mjs --time           also the time of draw() at the Computer cap row
//   node src/scenes/level/dev/still.mjs --windows wide   only the windows named (comma separated)
//   --time --row computer --window wide [--small]        the row and the window timed; --small: a tenth of the window's sides
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The PNGs go to out/work/scene/ (git ignores it).
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
/** The three windows of Phase 1 (work/PHASE-1-MAP.md): read by name from config/showcase.json `windows`. */
const PHASE_1_WINDOWS = ['wide', 'ipad', 'phoneUpright'];
const names = typeof a.windows === 'string' ? a.windows.split(',') : PHASE_1_WINDOWS;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`scene still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const OUT = 'out/work/scene';
const PAGE = '/src/scenes/level/dev/index.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  // Only the dev page is read for what to bundle ahead; the cache lies where git ignores it.
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const address = server.httpServer.address();
const base = `http://127.0.0.1:${address.port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;

async function open(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [];
  const errors = [];
  // Nothing is asked of another site: a request that is not to this server is refused and counted.
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  return { page, outside, errors, close: () => context.close() };
}

const ms = (from) => Number(process.hrtime.bigint() - from) / 1e6;

try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const p = await open(width, height);
    const loaded = await p.page.evaluate(() => window.sceneDev.load('demo', 'computer', 8));
    for (const diagnostic of ['none', 'standins']) {
      const counts = await p.page.evaluate((d) => window.sceneDev.show(0.5, d), diagnostic);
      const bytes = pngBytes(await p.page.evaluate((d) => window.sceneDev.png(0.5, d), diagnostic));
      const file = `${OUT}/level-${name}${diagnostic === 'none' ? '' : `-${diagnostic}`}.png`;
      writeFileSync(at(file), bytes);
      console.log(`scene still: ${file}  ${width}x${height}  bodies ${loaded.enemies}, hazards ${loaded.hazards}, parts ${counts.parts}  sha256 ${createHash('sha256').update(bytes).digest('hex')}`);
    }
    if (p.errors.length) { failed = true; console.error(`scene still: errors of the page at ${name}: ${p.errors.join(' | ')}`); }
    console.log(`scene still: ${name}: requests to another site: ${p.outside.length}`);
    await p.close();
  }

  if (a.time) {
    // The draw at the cap: the Computer row at its event cap (the settings cap_computer and cap_event_computer, read by the page from the data).
    const row = typeof a.row === 'string' ? a.row : 'computer';
    const windowName = typeof a.window === 'string' ? a.window : 'wide';
    // --small: the same window at a tenth of its sides, so the card has few pixels to fill and what is left is the work before it.
    const shrink = a.small ? 10 : 1;
    const width = Math.round(cfg.windows[windowName].width / shrink);
    const height = Math.round(cfg.windows[windowName].height / shrink);
    const p = await open(width, height);
    const loaded = await p.page.evaluate((r) => window.sceneDev.load('cap', r, 2), row);
    const counts = await p.page.evaluate(() => window.sceneDev.show(0.5, 'none'));
    const bytes = pngBytes(await p.page.evaluate(() => window.sceneDev.png(0.5, 'none')));
    writeFileSync(at(`${OUT}/level-cap-${row}-${windowName}${a.small ? '-small' : ''}.png`), bytes);
    const N = 400;
    // Warm: the pool grows and the engine compiles the hot paths.
    await p.page.evaluate((n) => window.sceneDev.drawOnly(n), N);
    await p.page.evaluate((n) => window.sceneDev.drawAndRender(n), 20);
    const runs = { call: [], draw: [], both: [] };
    for (let i = 0; i < 5; i++) {
      let t = process.hrtime.bigint();
      await p.page.evaluate((n) => window.sceneDev.nothing(n), N);
      runs.call.push(ms(t));
      t = process.hrtime.bigint();
      await p.page.evaluate((n) => window.sceneDev.drawOnly(n), N);
      runs.draw.push(ms(t));
      t = process.hrtime.bigint();
      await p.page.evaluate((n) => window.sceneDev.drawAndRender(n), 60);
      runs.both.push(ms(t));
    }
    const mid = (list) => [...list].sort((x, y) => x - y)[Math.floor(list.length / 2)];
    const call = mid(runs.call);
    const draw = (mid(runs.draw) - call) / N;
    const both = (mid(runs.both) - call) / 60;

    // Where the time of a picture goes: a CPU profile of the page over draw() and render. The wait for the card
    // (readPixels, finish) is the software drawing of this machine; the rest is the work a real machine does too.
    const P = 120;
    const cdp = await p.page.context().newCDPSession(p.page);
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
    await cdp.send('Profiler.start');
    await p.page.evaluate((n) => window.sceneDev.drawAndRender(n), P);
    const { profile } = await cdp.send('Profiler.stop');
    const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
    const share = { card: 0, scene: 0, pixi: 0, other: 0 };
    profile.samples.forEach((id, i) => {
      const f = nodes.get(id).callFrame;
      const us = profile.timeDeltas[i];
      if (!f.url && (f.functionName === 'readPixels' || f.functionName === 'finish')) share.card += us;
      else if (f.url.includes('/src/scenes/level/')) share.scene += us;
      else if (f.url.includes('/.vite/') || f.url.includes('pixi') || (!f.url && /^(bufferSubData|bufferData|drawElements|drawArrays|uniform|bindBuffer|useProgram)/.test(f.functionName))) share.pixi += us;
      else share.other += us;
    });
    const each = (us) => Number((us / 1000 / P).toFixed(3));
    const report = {
      row, window: windowName, width, height, bodies: loaded.enemies, hazards: loaded.hazards, parts: counts.parts, pool: counts.pool,
      drawMs: Number(draw.toFixed(4)), drawAndRenderMs: Number(both.toFixed(3)), drawsTimed: N, runs: 5,
      profileMsAPicture: { waitingForTheCard: each(share.card), sceneCode: each(share.scene), pixiAndGlCalls: each(share.pixi), other: each(share.other), pictures: P },
      browser: version, drawing,
      note: 'draw() alone is JavaScript; draw and render waits for the picture, and in this sandbox WebGL is drawn in software. "other" in the profile holds the engine\'s own time (idle, garbage collection, the dev page).',
    };
    writeFileSync(at(`${OUT}/draw-time-${row}-${windowName}${a.small ? '-small' : ''}.json`), JSON.stringify(report, null, 2) + '\n');
    console.log(`scene time: row ${row}, window ${windowName} ${width}x${height}: ${loaded.enemies} bodies, ${counts.parts} parts`);
    console.log(`scene time: draw() alone ${report.drawMs} ms a picture (median of 5 runs of ${N}); draw() and render ${report.drawAndRenderMs} ms a picture (median of 5 runs of 60)`);
    console.log(`scene time: profile of ${P} pictures, ms a picture: waiting for the card ${report.profileMsAPicture.waitingForTheCard}; the scene's code ${report.profileMsAPicture.sceneCode}; PixiJS and its GL calls ${report.profileMsAPicture.pixiAndGlCalls}; other ${report.profileMsAPicture.other}`);
    console.log(`scene time: browser ${version}, drawn in ${drawing}`);
    if (p.errors.length) { failed = true; console.error(`scene time: errors of the page: ${p.errors.join(' | ')}`); }
    await p.close();
  }
} catch (e) {
  failed = true;
  console.error(`scene still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
