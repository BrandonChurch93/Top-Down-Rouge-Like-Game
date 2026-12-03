// The stills of the picture seam (kit/REQUESTS.md R1), from its dev page (dev/seam.html).
//   node src/scenes/level/dev/seam-still.mjs                 a run of the real rules ridden by the dev rider to 0:30 of the
//                                                            clock, in the four windows: one still with nothing registered,
//                                                            one with the page's test texture on every Boar Raider, and that
//                                                            one in the standins view
//                                                            one in the standins view; then, ridden on with the painter on, one
//                                                            still at the first picture that holds a dead body of the list
//   --reach                                                  no stills: the measure of the ground item's reach. The ground is
//                                                            laid as one box of exactly the item's x2 by y2; the run is ridden
//                                                            to --until seconds (330 where none is given: past the first ring's
//                                                            lock) and a picture is read every --every seconds (0.5): a pixel
//                                                            of the canvas's rim left the clear colour is a place not covered.
//                                                            --less 0.1 is its control: the box that much (L) smaller than the
//                                                            item says must leave bare pixels (written to REACH-control.json)
//   --windows wide,ipad   only the windows named     --seed 2   another seed (1 where none is given)     --at 30   another second
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The stills go to out/work/scene/seam/ (git ignores it), with FACTS.json: each file's sha256 and what it holds.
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
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`seam still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
const until = typeof a.until === 'string' ? Number(a.until) : 330;
const every = typeof a.every === 'string' ? Number(a.every) : 0.5;
// The control of the reach measure: the box laid this much (L) smaller than the item says. Its file is another.
const less = typeof a.less === 'string' ? Number(a.less) : 0;
// The dead body's still: the run is ridden on by this much a look, for this long at the most. The script's patience.
const DEAD_LOOK_S = 0.1;
const DEAD_WAIT_S = 60;
const OUT = 'out/work/scene/seam';
const PAGE = '/src/scenes/level/dev/seam.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/seam.html'] },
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
    await page.waitForFunction(() => Boolean(window.sceneDev) && Boolean(window.seamDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the seam page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    await page.evaluate(([s]) => window.sceneDev.startRun('computer', s), [seed]);
    if (a.reach) {
      const sum = await page.evaluate(([end, step, less]) => {
        window.seamDev.groundBox(true, less);
        const out = { pictures: 0, rim: 0, bareMost: 0, barePictures: 0, shaken: 0, shakeMostL: 0, rollMost: 0, zoomed: 0, zoomLeast: 1, zoomMost: 1, ringPictures: 0, reachedS: 0, end: 'reached' };
        for (let t = step; t <= end; t += step) {
          const got = window.sceneDev.rideTo('clock', t);
          if (got.end !== 'reached') { out.end = String(got.end); break; }
          // Three shares between two ticks: the camera and the shake lie between the tick before and this one.
          for (const alpha of [0, 0.5, 1]) {
            const r = window.seamDev.rim(alpha);
            out.pictures++;
            out.rim = r.rim;
            if (r.bare > 0) out.barePictures++;
            out.bareMost = Math.max(out.bareMost, r.bare);
            if (r.shakeL > 0) out.shaken++;
            out.shakeMostL = Math.max(out.shakeMostL, r.shakeL);
            out.rollMost = Math.max(out.rollMost, Math.abs(r.roll));
            if (got.zoom !== 1) out.zoomed++;
            out.zoomLeast = Math.min(out.zoomLeast, Number(got.zoom));
            out.zoomMost = Math.max(out.zoomMost, Number(got.zoom));
            if (got.ringLocked) out.ringPictures++;
          }
          out.reachedS = Number(got.clockS);
        }
        window.seamDev.groundBox(false);
        return out;
      }, [until, every, less]);
      facts.push({ window: name, width, height, seed, ...sum });
      console.log(`seam reach: ${name} ${width}x${height}: ${sum.pictures} pictures to ${sum.reachedS.toFixed(1)} s of the clock (${sum.end}); rim ${sum.rim} px a picture; pictures with a bare rim pixel ${sum.barePictures}, the most bare pixels in one ${sum.bareMost}; shaken pictures ${sum.shaken}, the largest shake ${sum.shakeMostL.toFixed(4)} L, the largest roll ${sum.rollMost.toFixed(5)} rad; pictures at a zoom other than 1: ${sum.zoomed} (zoom ${sum.zoomLeast.toFixed(3)} to ${sum.zoomMost.toFixed(3)}); with the ring locked ${sum.ringPictures}`);
      // The measure fails on a bare pixel; its control fails where the smaller box left none.
      if (less ? sum.barePictures === 0 : sum.barePictures > 0) failed = true;
      if (errors.length) { failed = true; console.error(`seam reach: errors of the page at ${name}: ${errors.join(' | ')}`); }
      await context.close();
      continue;
    }
    const got = await page.evaluate(([sec]) => window.sceneDev.rideTo('clock', sec), [second]);
    if (got.end !== 'reached') { failed = true; console.error(`seam still: ${name}: second ${second} was not reached (${got.end})`); }
    for (const [label, paint, diagnostic] of [['nothing', false, 'none'], ['painted', true, 'none'], ['painted-standins', true, 'standins']]) {
      const shot = await page.evaluate(([on, d]) => {
        window.seamDev.paint(on);
        window.seamDev.painted();
        const counts = window.sceneDev.show(0.5, d);
        const url = window.sceneDev.png(0.5, d);
        return { url, counts, asked: window.seamDev.painted() / 2 };
      }, [paint, diagnostic]);
      const bytes = pngBytes(shot.url);
      const file = `${OUT}/seam-${name}-${label}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      facts.push({ file, window: name, width, height, seed, clockS: got.clockS, bodies: got.enemies, painter: paint, diagnostic, parts: shot.counts.parts, pictures: shot.counts.pictures, paintersAsked: shot.asked, sha256 });
      console.log(`seam still: ${file}  ${width}x${height}  ${got.clockS.toFixed(2)} s of the clock, bodies ${got.enemies}; painter ${paint ? 'on' : 'off'}, view ${diagnostic}: parts ${shot.counts.parts}, of them pictures ${shot.counts.pictures}, painter asked ${shot.asked} times a picture  sha256 ${sha256.slice(0, 16)}`);
    }
    // A dead body on the list: ridden on with the painter on (a body is kept only where a painter answers at its death).
    const died = await page.evaluate(([from, look, wait]) => {
      window.seamDev.paint(true);
      for (let t = from + look; t <= from + wait; t += look) {
        const got = window.sceneDev.rideTo('clock', t);
        if (got.end !== 'reached') return { found: false, clockS: Number(got.clockS), dead: 0, url: '', pictures: 0 };
        window.seamDev.dead();
        const counts = window.sceneDev.show(0.5, 'none');
        const n = window.seamDev.dead();
        if (n > 0) return { found: true, clockS: Number(got.clockS), dead: n, url: window.sceneDev.png(0.5, 'none'), pictures: counts.pictures };
      }
      return { found: false, clockS: from + wait, dead: 0, url: '', pictures: 0 };
    }, [second, DEAD_LOOK_S, DEAD_WAIT_S]);
    if (died.found) {
      const bytes = pngBytes(died.url);
      const file = `${OUT}/seam-${name}-dead.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      facts.push({ file, window: name, width, height, seed, clockS: died.clockS, painter: true, diagnostic: 'none', pictures: died.pictures, deadBodies: died.dead, sha256 });
      console.log(`seam still: ${file}  ${width}x${height}  ${died.clockS.toFixed(2)} s of the clock: dead bodies on the list ${died.dead}, pictures ${died.pictures}  sha256 ${sha256.slice(0, 16)}`);
    } else {
      failed = true;
      console.error(`seam still: ${name}: no dead body came onto the list by ${died.clockS.toFixed(1)} s of the clock`);
    }
    await page.evaluate(() => window.seamDev.paint(false));
    if (errors.length) { failed = true; console.error(`seam still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    console.log(`seam still: ${name}: requests to another site: ${outside.length}`);
    if (outside.length) failed = true;
    await context.close();
  }
  if (a.reach) writeFileSync(at(`${OUT}/${less ? 'REACH-control' : 'REACH'}.json`), JSON.stringify({ browser: version, drawing, seed, until, every, less, windows: facts }, null, 2) + '\n');
  else writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, seed, second, stills: facts }, null, 2) + '\n');
  console.log(`seam still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
