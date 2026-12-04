// The stills of the painted floor under the real level (work/SAMPLE-MAP.md 3.2, P3), from its dev page.
//   node tests/world/floors/dev/floor-still.mjs          packs assets-src/ into out/work/floors/assets/, then a run of
//                                                      the real rules ridden by the dev rider, in the four windows:
//                                                      at second 0 (the floor with the rider alone) and at --at
//                                                      (the crowd), each with the floor on and with the stand-in
//                                                      ground, and the floor in the standins view
//   --windows wide,ipad   only the windows named     --seed 2   another seed     --at 30   another second
//   --demo                 no run: the fixture of the scene's dev page (src/scenes/level/dev/demo-state.ts: one of
//                          every kind in view, the crate and the food barrel among them), floor off and on
//   --lay tile|repeat      the base's sheet read as each tile a picture of its own, or as one repeating picture,
//                          whatever the pack says (floorDev.lay); the stills are then named ...-lay-tile, ...-lay-repeat
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/. The browser
// is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it. The stills go
// to out/work/floors/stills/ (git ignores it), with FACTS.json: each file's sha256 and what it holds.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`floor still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
const LAY = typeof a.lay === 'string' ? a.lay : '';
if (LAY && LAY !== 'tile' && LAY !== 'repeat') { console.error('floor still: --lay is tile or repeat'); process.exit(1); }
const PACK_OUT = 'out/work/floors/assets';
const OUT = 'out/work/floors/stills';
const PAGE = '/tests/world/floors/dev/floor.html';

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--out', PACK_OUT], { cwd: ROOT, encoding: 'utf8' });
process.stdout.write(packed.stdout.split('\n').slice(-2).join('\n'));
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/floors/dev/floor.html'] },
  cacheDir: at('out/work/floors/.vite'),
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
    await page.goto(base + PAGE + (a.demo ? '?scene=demo&row=computer&after=6' : ''));
    await page.waitForFunction(() => Boolean(window.sceneDev) && Boolean(window.floorDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the floor page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    if (!a.demo) await page.evaluate(([s]) => window.sceneDev.startRun('computer', s), [seed]);
    for (const [moment, sec] of a.demo ? [['demo', 0]] : [['start', 0], ['crowd', second]]) {
      let got = { clockS: 0, enemies: 0, end: 'reached' };
      if (sec > 0) got = await page.evaluate(([s]) => window.sceneDev.rideTo('clock', s), [sec]);
      if (got.end !== 'reached') { failed = true; console.error(`floor still: ${name}: second ${sec} was not reached (${got.end})`); }
      // `painted-on-standin-ground`: the pack stands (the bodies and the things painted) and the ground alone is the
      // scene's stand-in: with the still `floor` it tells the outline measure where a painted body is.
      for (const [label, on, diagnostic, ground] of [['standin-ground', false, 'none', true], ['floor', true, 'none', true], ['floor-standins', true, 'standins', true], ['painted-on-standin-ground', true, 'none', false]]) {
        const shot = await page.evaluate(async ([floorOn, d, assets, painted, lay]) => {
          if (floorOn) await window.floorDev.on(assets); else window.floorDev.off();
          if (floorOn) window.floorDev.ground(painted);
          if (floorOn && lay) window.floorDev.lay(lay);
          const layNow = floorOn ? window.floorDev.layNow() : '';
          const counts = window.sceneDev.show(0.5, d);
          const url = window.sceneDev.png(0.5, d);
          if (floorOn) window.floorDev.ground(true);
          return { url, counts, standing: window.floorDev.standing(), layNow };
        }, [on, diagnostic, `/${PACK_OUT}/`, ground, LAY]);
        if (shot.standing !== on) { failed = true; console.error(`floor still: ${name}: the pack ${on ? 'did not stand' : 'still stands'}`); }
        const bytes = pngBytes(shot.url);
        const file = `${OUT}/floor-${name}-${moment}-${label}${LAY ? `-lay-${LAY}` : ''}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        facts.push({ file, window: name, width, height, seed, clockS: got.clockS, bodies: got.enemies, floor: on, diagnostic, parts: shot.counts.parts, pictures: shot.counts.pictures, lay: shot.layNow, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`floor still: ${file}  ${width}x${height}  ${Number(got.clockS).toFixed(2)} s of the clock, bodies ${got.enemies}; floor ${on ? 'on' : 'off'}, view ${diagnostic}: parts ${shot.counts.parts}, of them pictures ${shot.counts.pictures}`);
      }
    }
    await page.evaluate(() => window.floorDev.off());
    if (errors.length) { failed = true; console.error(`floor still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    console.log(`floor still: ${name}: requests to another site: ${outside.length}`);
    if (outside.length) failed = true;
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS${LAY ? `-lay-${LAY}` : ''}.json`), JSON.stringify({ browser: version, drawing, seed, second, stills: facts }, null, 2) + '\n');
  console.log(`floor still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
