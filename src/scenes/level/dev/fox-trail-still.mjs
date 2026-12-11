// The still of the Fox's dust trail before his Head Off (the lead's order of Dec 6, 2026, 1:47 PM MT, "one
// still"; card game-plan/boss-cards/LA1-borderland-keep.md l.175 to l.178), from the dev page (dev/index.html):
//   node src/scenes/level/dev/fox-trail-still.mjs    a run of the real rules on the level of the Fox's fight
//                                                    (dev.ts, foxRide: the fights before it marked done, the
//                                                    wave's clock put a tick before it, the knight kept alive),
//                                                    ridden by the dev rider to the first tick the fight's
//                                                    bag holds a trail of --places places at the least with the
//                                                    Runner and the trail's far end inside the window; the
//                                                    whole window at 100 percent, and the Runner and his trail
//                                                    cut out of it at 300 percent
//   --window wide     the window (config/showcase.json; wide where none is given)     --seed 1     --places 45
// The packs are loaded (the land's and the shared one), so that the marks' painter answers the trail: the
// scene lists it only where a painter does (model.ts, foxTrail). The strip's share of the window and the
// pixels of a point are the app's (dev.ts, composedHudShare; src/scenes/test/plan-values.json).
// The ride is this script's own, on the tree it is run from; no committed replay is read.
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The stills go to out/work/scene/fox/ (git ignores it), with FACTS.json: each file's sha256 and what it holds.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { FOX_EDGE, FOX_MOST, FOX_PLACES, FOX_SEED, lineWord } from './still-asks.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture). Kept as a word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`fox trail still: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : FOX_SEED;
// The script's own framing: the fewest places of the trail, the room the Runner and the far end keep to the
// window's edge and the cut keeps about them (in his radii), how many times larger the cut is, the most steps.
const PLACES = typeof a.places === 'string' ? Number(a.places) : FOX_PLACES;
const EDGE = FOX_EDGE;
const ROOM = 3;
const TIMES = 3;
const MOST = FOX_MOST;
const OUT = 'out/work/scene/fox';
const PAGE = '/src/scenes/level/dev/index.html';
const plan = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8'));
// The main the tree stands on is named by hand (--main): a clone that fetches no branch name holds a stale origin/main.
const main = typeof a.main === 'string' ? a.main : 'unnamed';
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim().slice(0, 8);
const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
// The line's name as a word of a file's name (still-asks.mjs, lineWord).
const line = lineWord(branch);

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
  const share = await page.evaluate(() => window.sceneDev.composedHudShare());
  // The level is the data's (a ride of no step names it); its packs are loaded before the ride that is drawn.
  const named = await page.evaluate(([s, h]) => window.sceneDev.foxRide('computer', s, h, 1, 0, 0), [seed, share]);
  const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), named.level);
  if (!world.shared || world.faults.length) throw new Error(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
  const got = await page.evaluate(([s, h, d, p, e, m]) => { const r = window.sceneDev.foxRide('computer', s, h, p, e, m); window.sceneDev.pointScale(d); return r; }, [seed, share, plan.windows[name].deviceScale, PLACES, EDGE, MOST]);
  if (!got.found) { failed = true; console.error(`fox trail still: ${name}: no trail of ${PLACES} places inside the window was reached (${got.end}, ${got.steps} steps, ${got.places} places, stage ${got.stage})`); }
  else {
    const shot = await page.evaluate(([g, times, room]) => {
      const whole = window.sceneDev.png(1, 'none');
      // Read back from the drawn picture: the pixels that differ with the bag's list held aside, and their box.
      const listed = window.sceneDev.foxTrailProof();
      const stage = document.getElementById('stage');
      const r = g.runnerR * g.pxPerL;
      const x0 = Math.max(0, Math.floor(Math.min(g.runnerX, g.farX) - room * r));
      const y0 = Math.max(0, Math.floor(Math.min(g.runnerY, g.farY) - room * r));
      const x1 = Math.min(stage.width, Math.ceil(Math.max(g.runnerX, g.farX) + room * r));
      const y1 = Math.min(stage.height, Math.ceil(Math.max(g.runnerY, g.farY) + room * r));
      const cut = document.createElement('canvas');
      cut.width = (x1 - x0) * times;
      cut.height = (y1 - y0) * times;
      const c = cut.getContext('2d');
      c.imageSmoothingEnabled = false;
      window.sceneDev.show(1, 'none');
      c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
      return { whole, cut: cut.toDataURL('image/png'), box: [x0, y0, x1, y1], listed };
    }, [got, TIMES, ROOM]);
    if (shot.listed.differ <= 0) { failed = true; console.error(`fox trail still: ${name}: the picture is the same with the trail held aside (${shot.listed.differ}): no trail is drawn`); }
    for (const [url, percent, w, h] of [[shot.whole, 100, width, height], [shot.cut, TIMES * 100, (shot.box[2] - shot.box[0]) * TIMES, (shot.box[3] - shot.box[1]) * TIMES]]) {
      const bytes = pngBytes(url);
      const file = `${OUT}/Dusk Knight - the Fox's dust trail before his Head Off - ${got.level} tick ${got.tick} ${name}${percent === 100 ? '' : ` cut at ${percent} percent`} - main ${main} ${line} ${head} - ${w}x${h}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, window: name, width: w, height: h, seed, wholeTrail: got.whole, percent, cutBox: percent === 100 ? null : shot.box, proof: shot.listed, hudTopShare: share, ...got, drawing, browser: version, main, branch, head });
      console.log(`fox trail still: ${file}  ${w}x${h} at ${percent} percent, ${bytes.length} B; ${got.level} tick ${got.tick} (${got.steps} steps), stage ${got.stage}, ${got.places} places, ${shot.listed.differ} pixels differ with the trail held aside, in ${shot.listed.x0}, ${shot.listed.y0} to ${shot.listed.x1}, ${shot.listed.y1}; Runner at ${Math.round(got.runnerX)}, ${Math.round(got.runnerY)}, far end ${Math.round(got.farX)}, ${Math.round(got.farY)}, knight ${Math.round(got.knightX)}, ${Math.round(got.knightY)}; zoom ${got.zoom}`);
    }
  }
  if (errors.length || outside.length) { failed = true; console.error(`fox trail still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
  await context.close();
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
