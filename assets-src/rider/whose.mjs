// WHOSE PICTURE STANDS OVER THE KNIGHT (the mapper's row O2552; the lead's KP14 of Dec 10, 2026, 1:08 AM MT: `name
// by a still with the layers turned off whose picture it is, then hand the row to that owner through the keeper`).
// A SCRATCH DRIVER, the sibling of hit-colour.mjs: it opens the rider's own proof page (src/world/rider/dev/level.html)
// in the picks' window, PLAYS THE STORED RIDE AS IT IS STORED to his first hit BY THE RULES, and on the step before
// that hit and on the step of it asks the page what the scene laid inside the cut round him (`laid`: the names the
// packs give their frames), who stands near him by the rules (`near`) and which danger marks (`marks`). Then it cuts
// him out of the game's own picture whole, and once more for each of the picks' `off`: the pictures of those names
// left out of the render (`without`), or, with `blade`, the scene's item of the way he rides handed to its painter
// far off the picture (`way`); nothing else touched. whose.py sets the cuts side by side and proves each
// differs from the whole.
//   node assets-src/rider/whose.mjs [--base /public/assets/]
// Into out/work/rider/whose/ (scratch, never committed): the cuts and laid.json.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/public/assets/';
const pick = JSON.parse(readFileSync(at('assets-src/rider/whose.json'), 'utf8'));
const OUT = 'out/work/rider/whose';
const file = JSON.parse(readFileSync(at(pick.replay), 'utf8'));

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
  const w = config().windows[pick.window];
  if (!w) throw new Error(`no window ${pick.window} in config/showcase.json`);
  const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => (/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}/src/world/rider/dev/level.html`);
  await page.waitForFunction(() => Boolean(window.riderLevel), null, { timeout: 120000 });
  // once without a picture: the step of his first hit in this window's ride
  await page.evaluate((f) => window.riderLevel.load(f), file);
  const hit = await page.evaluate((n) => window.riderLevel.until('hit', n), pick.limit);
  if (!hit.found) throw new Error(`no hit fell on him in ${pick.limit} steps (${JSON.stringify(hit)})`);
  // then the ride anew, with the world's pictures
  const loaded = await page.evaluate((f) => window.riderLevel.load(f), file);
  const world = await page.evaluate((b) => window.riderLevel.world(b), packBase);
  if (!world.ready || !world.stood || !world.rider) throw new Error(`the world did not stand with a painter for the rider: ${JSON.stringify(world)}`);
  const steps = [];
  for (const [name, step] of [['still', hit.step - 1], ['hit', hit.step]]) {
    const now = await page.evaluate((s) => window.riderLevel.stepTo(s), step);
    await page.evaluate(() => window.riderLevel.without([]));
    const laid = await page.evaluate((box) => window.riderLevel.laid(0, box), pick.boxL);
    const near = await page.evaluate((r) => window.riderLevel.near(r), pick.reachL);
    const marks = await page.evaluate((r) => window.riderLevel.marks(r), pick.reachL);
    const cuts = [];
    for (const [tag, off, blade] of [['whole', [], false], ...pick.off.map((o) => [o.tag, o.names ?? [], Boolean(o.blade)])]) {
      await page.evaluate((names) => window.riderLevel.without(names), off);
      // `blade`: the scene's item of the way he rides (kind warning, look facing) handed to its own painter at a place
      // far off the picture, by the page's hand (`way`); everything else as it is
      const held = await page.evaluate(([on, far]) => (on ? window.riderLevel.way(0, far, 0) : window.riderLevel.way(null)), [blade, pick.farL]);
      if (blade && !held) throw new Error('no painter of the look `facing` answers in this tree: the blade is not in the page\'s hand');
      // what the scene laid in the cut for this still: a layer turned off by the render is still listed, the blade laid far
      // off is not.
      const here = await page.evaluate((box) => window.riderLevel.laid(0, box), pick.boxL);
      const got = await page.evaluate((box) => window.riderLevel.cut(0, box), pick.boxL);
      const png = `${name}-${tag}.png`;
      writeFileSync(at(`${OUT}/${png}`), pngBytes(got.url));
      cuts.push({ tag, off, blade, laid: here.length, shapes: here.filter((l) => l.name === null || l.name === 'Graphics').map((l) => [l.x - got.x, l.y - got.y, l.w, l.h, Math.round(l.alpha * 100) / 100]), file: png, w: got.w, h: got.h, x: got.x, y: got.y, pxPerL: got.pxPerL, state: got.state, sha256: createHash('sha256').update(pngBytes(got.url)).digest('hex') });
    }
    await page.evaluate(() => { window.riderLevel.without([]); window.riderLevel.way(null); });
    steps.push({ what: name, step, tick: now.tick, laid, near: near.foes, marks: marks.marks, cuts });
  }
  if (errors.length) throw new Error(`the page said: ${errors.join(' | ')}`);
  await context.close();
  writeFileSync(at(`${OUT}/laid.json`), `${JSON.stringify({ note: 'MADE BY assets-src/rider/whose.mjs: scratch, never committed.', browser: version, drawing, replay: pick.replay, base: packBase, window: pick.window, name: w.name, width: w.width, height: w.height, boxL: pick.boxL, field: loaded.field, sameData: loaded.sameData, steps }, null, 1)}\n`);
  for (const s of steps) {
    const names = new Map();
    for (const l of s.laid) names.set(l.name, (names.get(l.name) ?? 0) + 1);
    console.log(`step ${s.step} (${s.what}): ${s.laid.length} laid in the cut: ` + [...names].map(([n, c]) => (c > 1 ? `${n} x${c}` : n)).join(', '));
    console.log(`  near by the rules: ${s.near.map((f) => `${f.body}#${f.id} (${f.dx.toFixed(2)}, ${f.dy.toFixed(2)})`).join(', ')}; marks: ${s.marks.map((m) => `${m.attack} ${m.phase} ${m.shape}`).join(', ')}`);
  }
} catch (e) {
  console.error(String(e?.stack ?? e));
  failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
