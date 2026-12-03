// The still of a regular's wind-up (the manager's BUILD-24 point 1), from the dev page (dev/index.html):
//   node src/scenes/level/dev/wind-still.mjs                  a run of the real rules ridden by the dev rider from 0:20 of the
//                                                             clock to the first tick a regular stands wound up in a tell with
//                                                             another of its body walking near it; the whole window at 100
//                                                             percent, and the two bodies cut out of it at 400 percent
//   --windows wide,ipad   only the windows named (wide where none is given)     --seed 2     --from 20
//   --body enemy_la1_gargoyle_hound   another body than the Boar Raider (any: the first that winds up)
// Who wrote the tell is in FACTS.json (`actBy`): `rules` where the rules write Enemy.act, `dev` where the page
// wrote it from the body's own machine because the main it is built from writes none (dev.ts, standInActs).
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The stills go to out/work/scene/wind/ (git ignores it), with FACTS.json: each file's sha256 and what it holds.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture). Kept as a word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`wind still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 20;
// The body whose wind-up is stilled, by its data id (--body any: the first regular or elite that winds up).
const body = typeof a.body === 'string' ? (a.body === 'any' ? '' : a.body) : 'enemy_la1_boar_raider';
// The cut-out: how many times larger, and how much room it keeps about the two bodies, in the body's radii. The script's own framing.
const TIMES = 4;
const ROOM = 5;
const OUT = 'out/work/scene/wind';
const PAGE = '/src/scenes/level/dev/index.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];

try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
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
    await page.evaluate(([s]) => window.sceneDev.startRun('computer', s), [seed]);
    const got = await page.evaluate(([sec, b]) => { window.sceneDev.windUpOf(b); return window.sceneDev.rideTo('windUp', sec); }, [from, body]);
    if (got.end !== 'reached') { failed = true; console.error(`wind still: ${name}: no wound-up regular beside a walking one was reached (${got.end}, ${got.clockS} s, acts by ${got.actBy})`); await context.close(); continue; }
    const shot = await page.evaluate(([g, times, room]) => {
      const whole = window.sceneDev.png(0, 'none');
      const stage = document.getElementById('stage');
      const r = g.radiusL * g.pxPerL;
      const x0 = Math.max(0, Math.floor(Math.min(g.tellX, g.walkX) - room * r));
      const y0 = Math.max(0, Math.floor(Math.min(g.tellY, g.walkY) - room * r));
      const x1 = Math.min(stage.width, Math.ceil(Math.max(g.tellX, g.walkX) + room * r));
      const y1 = Math.min(stage.height, Math.ceil(Math.max(g.tellY, g.walkY) + room * r));
      const cut = document.createElement('canvas');
      cut.width = (x1 - x0) * times;
      cut.height = (y1 - y0) * times;
      const c = cut.getContext('2d');
      c.imageSmoothingEnabled = false;
      window.sceneDev.show(0, 'none');
      c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
      return { whole, cut: cut.toDataURL('image/png'), box: [x0, y0, x1, y1] };
    }, [got, TIMES, ROOM]);
    for (const [label, url, percent] of [['100', shot.whole, 100], [`${TIMES * 100}`, shot.cut, TIMES * 100]]) {
      const bytes = pngBytes(url);
      const file = `${OUT}/wind-${name}-${label}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width, height, seed, percent, cutBox: percent === 100 ? null : shot.box, ...got, drawing, browser: version, errors, outside });
      console.log(`wind still: ${file}  ${width}x${height} at ${percent} percent  ${Number(got.clockS).toFixed(2)} s of the clock; acts by ${got.actBy}; ${got.body} (${got.form}) ${got.tellRun} of ${got.tellTicks} ticks into its tell at (${Number(got.tellX).toFixed(0)}, ${Number(got.tellY).toFixed(0)}) px, aim (${Number(got.dirX).toFixed(2)}, ${Number(got.dirY).toFixed(2)}); one walking at (${Number(got.walkX).toFixed(0)}, ${Number(got.walkY).toFixed(0)}) px; hazards of the winding body ${got.hazardsOfIt}; ${Number(got.pxPerL).toFixed(1)} px a L, radius ${(got.radiusL * got.pxPerL).toFixed(1)} px`);
    }
    if (errors.length || outside.length) { failed = true; console.error(`wind still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
