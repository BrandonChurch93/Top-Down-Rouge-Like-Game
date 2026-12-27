// THE PICTURES OF THE SHEETS `the knight's flash at a hit, two offers beside today's` (the lead's order of Dec 10,
// 2026, 11:56 PM MT: `two offers on a sheet, nothing cut in, that cure your own four faults of the flash at a hit ...
// inside the steps of the plan and the colour of the data, beside today, on the computer and the upright phone`).
// A SCRATCH DRIVER, the sibling of hit-steps.mjs beside it: it opens the rider's own proof page
// (src/world/rider/dev/level.html) in each of the picks' windows, under each of the picks' values of Flashing, PLAYS
// THE STORED RIDE AS IT IS STORED to his first hit BY THE RULES, and on EVERY STEP from the picks' `before` steps
// before the hit to the picks' `after` steps after the flash's last cuts him out of the game's own picture THREE
// TIMES: as the game lays him today, and once under each offer of the picks, handed to the painter by the page's hand
// (`riderLevel.flashOffer`; index.ts, FlashOffer). The ride is ONE: the rules are stepped once, and a picture reads
// the state and changes nothing in it. Compare whole cuts within a setting, the rider alone across settings.
// The flash's length is READ: the data's `flash_hit_pulse_s` (src/data/views.json) by the ride's own steps a second.
// It stops unless: the page said no error, a hit fell on him inside the picks' limit, he lived that hit, no second hit
// fell on him inside the steps cut, and every row of a window is cut on the same steps.
//   node assets-src/rider/flash-offers.mjs [--window <key>] [--base /public/assets/]
// Into out/work/rider/flash-offers/ (scratch, never committed): the cuts and one ride-<window>.json a window.
// --window <key>: that window alone (the others' cuts and records stay as they lie). flash-offers.py makes the sheets.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/public/assets/';
const pick = JSON.parse(readFileSync(at('assets-src/rider/flash-offers.json'), 'utf8'));
const keys = typeof a.window === 'string' ? [a.window] : pick.windows;
const OUT = 'out/work/rider/flash-offers';
/** The rows of a value of Flashing: today's (no offer), then each offer of the picks. */
const LAYS = [['today', null], ...Object.entries(pick.offers).map(([key, o]) => [key, { body: o.body, light: o.light, edge: o.edge, own: o.own, pale: o.pale, reduced: o.reduced }])];
const PULSE = 'flash_hit_pulse_s';
const replay = 'replays/la1-1-none-seed-0.json';
const file = JSON.parse(readFileSync(at(replay), 'utf8'));
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const sourceSha256 = Object.fromEntries([
  replay, 'config/showcase.json', 'src/data/settings.json', 'src/data/views.json',
  'src/world/rider/index.ts', 'src/world/rider/rig.json', 'src/world/rider/dev/level.ts',
  'public/assets/common/pack.json', 'public/assets/la1/pack.json',
  'assets-src/rider/flash-offers.json', 'assets-src/rider/flash-offers.mjs',
].map((path) => [path, sha(readFileSync(at(path)))]));
const painter = sourceSha256['src/world/rider/index.ts'];
/** The value of that name anywhere in the data's views, as hit-main.py reads it. */
const prose = (node, name) => {
  if (node === null || typeof node !== 'object') return undefined;
  if (node[name] !== null && typeof node[name] === 'object' && 'value' in node[name]) return node[name].value;
  for (const v of Object.values(node)) { const got = prose(v, name); if (got !== undefined) return got; }
  return undefined;
};
const pulse = prose(JSON.parse(readFileSync(at('src/data/views.json'), 'utf8')), PULSE);
if (typeof pulse !== 'number') throw new Error(`src/data/views.json holds no number under ${PULSE}`);

// Only the full cut goes on paper. For a second control suppress every other
// named leaf on the canvas. Unlabelled shapes stay: enumerate them, never
// call the result an isolated rider, and fail closed on any masked difference.
function sample({ box, unlit }) {
  const level = window.riderLevel;
  const got = level.cut(0, box);
  const { rider, pose, lance } = level.show(0);
  const draw = { rider, pose, lance, where: level.where(), gait: level.gait() };
  if (!pose || !draw.gait || got.state !== pose.state) throw new Error('no matching rider draw');
  if (unlit) {
    const bounds = [-rider.x, -rider.y, innerWidth - rider.x, innerHeight - rider.y].map((v) => v / rider.pxPerL);
    const leaves = level.laid(0, bounds);
    const named = ({ name }) => typeof name === 'string' && name.length > 0;
    const own = (leaf) => named(leaf) && (leaf.name.startsWith('rider/') || leaf.name.startsWith('mount-destrier/'));
    const layers = leaves.filter(own);
    if (!['rider/', 'mount-destrier/'].every((prefix) => layers.some((l) => l.name.startsWith(prefix) && l.alpha > 0))) {
      throw new Error('cannot isolate both knight and mount');
    }
    draw.layers = layers.map(({ name, x, y, w, h, alpha }) => ({ name, x, y, w, h, alpha }));
    const hide = [...new Set(leaves.filter((l) => named(l) && !own(l)).map((l) => l.name))];
    if (!hide.length || hide.some((name) => name.endsWith('*'))) throw new Error('ambiguous control layers');
    got.mask = { hiddenNames: hide.length, anonymous: leaves.filter((l) => !named(l)) };
    try {
      level.without(hide);
      draw.masked = level.cut(0, box).url;
    } finally {
      level.without([]);
      if (level.cut(0, box).url !== got.url) throw new Error('control changed the scene');
    }
    if (draw.masked === got.url) throw new Error('control hid no visible scene');
  }
  return { ...got, draw };
}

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
  mkdirSync(at(OUT), { recursive: true });
  for (const key of keys) {
    const w = config().windows[key];
    if (!w) throw new Error(`no window ${key} in config/showcase.json`);
    rmSync(at(`${OUT}/${key}`), { recursive: true, force: true });
    mkdirSync(at(`${OUT}/${key}`), { recursive: true });
    const rows = [];
    let hitStep = null, flashTicks = null;
    for (const word of pick.flashing) {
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
      if (hitStep !== null && hit.step !== hitStep) throw new Error(`${key} ${word}: his first hit is on step ${hit.step}, and on step ${hitStep} under ${pick.flashing[0]}: the rows are not one ride`);
      hitStep = hit.step;
      // then the ride anew, with the world's pictures: every step from before the hit to after the flash
      const loaded = await page.evaluate((f) => window.riderLevel.load(f), file);
      const ticks = pulse * loaded.hz;
      if (!Number.isInteger(ticks) || !(ticks > 0)) throw new Error(`${PULSE} by ${loaded.hz} steps a second is ${ticks}: no whole count of steps`);
      flashTicks = ticks;
      const world = await page.evaluate((b) => window.riderLevel.world(b), packBase);
      if (!world.ready || !world.stood || !world.rider) throw new Error(`the world did not stand with a painter for the rider: ${JSON.stringify(world)}`);
      const by = await page.evaluate(() => window.riderLevel.flashingBy());
      const cells = Object.fromEntries(LAYS.map(([lay]) => [lay, []]));
      const last = hitStep + flashTicks + pick.after - 1;
      for (let step = hitStep - pick.before; step <= last; step += 1) {
        const now = await page.evaluate((s) => window.riderLevel.stepTo(s), step);
        if (now.step !== step || now.end !== null) throw new Error(`${key} ${word}: asked for step ${step}, the ride stands at ${now.step}, end ${now.end}`);
        if (now.hits.filter((h) => h <= step).length > (step >= hitStep ? 1 : 0)) throw new Error(`${key} ${word}: more hits than his first by step ${step}: ${now.hits.join(', ')}`);
        for (const [lay, offer] of LAYS) {
          const set = await page.evaluate((o) => window.riderLevel.flashOffer(o), offer);
          if (set !== (offer !== null)) throw new Error(`${key} ${word} ${lay}: the page did not take the offer`);
          const got = await page.evaluate(sample, { box: pick.boxL, unlit: step < hitStep || step >= hitStep + flashTicks });
          if (got.draw.masked) {
            got.draw.maskedSha256 = sha(pngBytes(got.draw.masked));
            delete got.draw.masked;
          }
          const bytes = pngBytes(got.url);
          const png = `${key}/${word}-${lay}-${String(step - hitStep + pick.before).padStart(2, '0')}.png`;
          writeFileSync(at(`${OUT}/${png}`), bytes);
          cells[lay].push({ step, afterHit: step - hitStep, tick: now.tick, key: got.state, file: png, w: got.w, h: got.h, x: got.x, y: got.y, pxPerL: got.pxPerL, sha256: sha(bytes), draw: got.draw, mask: got.mask });
        }
        await page.evaluate(() => window.riderLevel.flashOffer(null));
      }
      if (errors.length) throw new Error(`${key} ${word}: the page said: ${errors.join(' | ')}`);
      for (const [lay] of LAYS) rows.push({ flashing: word, lay, flashingBy: by, hz: loaded.hz, field: loaded.field, sameData: loaded.sameData, cells: cells[lay] });
      await context.close();
    }
    writeFileSync(at(`${OUT}/ride-${key}.json`), `${JSON.stringify({ note: 'MADE BY assets-src/rider/flash-offers.mjs: scratch, never committed.', window: key, name: w.name, width: w.width, height: w.height, painterSha256: painter, sourceSha256, browser: version, drawing, replay, base: packBase, boxL: pick.boxL, before: pick.before, after: pick.after, pulseName: PULSE, pulse, flashTicks, hitStep, rows }, null, 1)}\n`);
    console.log(`${key}: his first hit on step ${hitStep}; ${rows.length} rows of ${rows[0].cells.length} steps; the flash ${flashTicks} steps`);
  }
} catch (e) {
  console.error(String(e?.stack ?? e));
  failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
