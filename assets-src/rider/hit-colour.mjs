// THE PICTURES OF THE SHEET `the knight's flash at a hit in the data's HitFlash_rgb, before and after` (the mapper's
// row O1889; kit/addenda/047-a-hits-pulse-is-warm-white.md, rule 4). A SCRATCH DRIVER, the sibling of
// assets-src/mount-destrier/halt-gallop-halt.mjs: it opens the rider's own proof page (src/world/rider/dev/level.html)
// in each of the sheet's windows, under each of the sheet's values of Flashing, PLAYS THE STORED RIDE AS IT IS STORED
// to his first hit BY THE RULES, and cuts him out of the game's own picture on the step before that hit and on the
// step of it. Nothing is told by the page's hand but the value of Flashing (the page says who gave it: `flashingBy`).
// The tree it runs on is the tree it stands in: run once on the tree before the change (--tag before) and once on
// the tree with it (--tag after); hit-colour.py sets the two side by side and proves they differ.
// It stops unless: the page said no error, a hit fell on him inside the picks' limit, and he lived that hit.
//   node assets-src/rider/hit-colour.mjs --tag before|after [--set more] [--base /public/assets/]
// Into out/work/rider/hit-colour/<tag>/ (scratch, never committed): the cuts and ride.json.
// --set more (the lead's kp12): the picks' `more` in place of the first sheet's windows and values (the iPad and the
// sideways phone under on, reduced and off; the wide screen and the upright phone under off), into
// out/work/rider/hit-colour/more-<tag>/. The two sheets of them: hit-colour.py more, hit-colour.py off.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
if (a.tag !== 'before' && a.tag !== 'after') throw new Error('--tag before|after');
const packBase = typeof a.base === 'string' ? a.base : '/public/assets/';
const pick = JSON.parse(readFileSync(at('assets-src/rider/hit-colour.json'), 'utf8'));
const set = typeof a.set === 'string' ? a.set : 'first';
const rows = set === 'first' ? pick.windows.map((window) => ({ window, flashing: pick.flashing })) : pick[set];
if (!Array.isArray(rows)) throw new Error(`the picks hold no set ${set}`);
const OUT = `out/work/rider/hit-colour/${set === 'first' ? '' : `${set}-`}${a.tag}`;
const replay = 'replays/la1-1-none-seed-0.json';
const file = JSON.parse(readFileSync(at(replay), 'utf8'));
const painter = createHash('sha256').update(readFileSync(at('src/world/rider/index.ts'))).digest('hex');

const server = await createServer({
  configFile: false, root: at('.'), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/rider/dev/level.html'] },
  cacheDir: at('out/work/rider/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  rmSync(at(OUT), { recursive: true, force: true });
  mkdirSync(at(OUT), { recursive: true });
  const shots = [];
  for (const { window: key, flashing } of rows) {
    const w = config().windows[key];
    if (!w) throw new Error(`no window ${key} in config/showcase.json`);
    for (const word of flashing) {
      const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const errors = [];
      await page.route('**/*', (route) => (/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
      page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(`${base}/src/world/rider/dev/level.html${word === 'on' ? '' : `?flashing=${word}`}`);
      await page.waitForFunction(() => Boolean(window.riderLevel), null, { timeout: 120000 });
      // once without a picture: the step of his first hit in this window's ride
      await page.evaluate((f) => window.riderLevel.load(f), file);
      const hit = await page.evaluate((n) => window.riderLevel.until('hit', n), pick.limit);
      if (!hit.found) throw new Error(`${key} ${word}: no hit fell on him in ${pick.limit} steps (${JSON.stringify(hit)})`);
      if (!(hit.hp > 0)) throw new Error(`${key} ${word}: the first hit felled him (${JSON.stringify(hit)})`);
      // then the ride anew, with the world's pictures: the step before the hit and the step of it
      const loaded = await page.evaluate((f) => window.riderLevel.load(f), file);
      const world = await page.evaluate((b) => window.riderLevel.world(b), packBase);
      if (!world.ready || !world.stood || !world.rider) throw new Error(`the world did not stand with a painter for the rider: ${JSON.stringify(world)}`);
      const by = await page.evaluate(() => window.riderLevel.flashingBy());
      for (const [name, step] of [['still', hit.step - 1], ['hit', hit.step]]) {
        const now = await page.evaluate((s) => window.riderLevel.stepTo(s), step);
        const got = await page.evaluate((box) => window.riderLevel.cut(0, box), pick.boxL);
        const png = `${key}-${word}-${name}.png`;
        writeFileSync(at(`${OUT}/${png}`), pngBytes(got.url));
        shots.push({ window: key, name: w.name, width: w.width, height: w.height, flashing: word, flashingBy: by, what: name, step, tick: now.tick, hits: now.hits, file: png, w: got.w, h: got.h, pxPerL: got.pxPerL, state: got.state, sha256: createHash('sha256').update(pngBytes(got.url)).digest('hex'), hz: loaded.hz, field: loaded.field, sameData: loaded.sameData, treeData: loaded.treeData });
      }
      if (errors.length) throw new Error(`${key} ${word}: the page said: ${errors.join(' | ')}`);
      await context.close();
    }
  }
  writeFileSync(at(`${OUT}/ride.json`), `${JSON.stringify({ note: 'MADE BY assets-src/rider/hit-colour.mjs: scratch, never committed.', tag: a.tag, set, painterSha256: painter, browser: version, drawing, replay, base: packBase, boxL: pick.boxL, shots }, null, 1)}\n`);
  console.log(`${a.tag}: ${shots.length} cuts; ` + shots.filter((s) => s.what === 'hit').map((s) => `${s.window} ${s.flashing} step ${s.step} (${s.flashingBy})`).join('; '));
} catch (e) {
  console.error(String(e?.stack ?? e));
  failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
