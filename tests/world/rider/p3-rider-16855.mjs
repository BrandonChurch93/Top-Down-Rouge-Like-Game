// Run from the repo root: node tests/world/rider/p3-rider-16855.mjs
// Real LA1.1 inputs and renderer. Use the production door directly, NOT riderLevel.world:
// the proof page's optional painter must not rescue a missing production registration.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { launch } from '../../../tools/browser.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const config = json('config/showcase.json');
const sample = config.units.sample.views.still2;
const replay = json(sample.replay);
const { width, height } = config.windows.wide;
const settings = json('src/data/settings.json');
assert.equal(settings.edge_ivory_strength.value, 0);
const dark = Buffer.from(settings.edge_dark_rgb.value.slice(1), 'hex');
function checkEdge(name) {
  const path = 'assets-src/' + name.replace('/edge-', '/edge/') + '.png';
  const { data } = decodePng(readFileSync(path), path);
  let ink = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    ink++;
    assert.ok(dark.every((c, j) => c === data[i + j]), path);
  }
  assert.ok(ink > 0, path);
}
assert.equal(sample.window, 'wide');
assert.equal(replay.start.level, 'LA1.1');
assert.equal(replay.start.loadout.mount, 'mount_destrier');
const out = 'out/work/p3-rider-16855';
mkdirSync(out, { recursive: true });
const entry = 'src/world/rider/dev/level.html';
const server = await createServer({
  configFile: false, logLevel: 'error', cacheDir: out + '/.vite',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  optimizeDeps: { entries: [entry] },
});
const errors = [];
let browser;
try {
  await server.listen();
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  const started = await launch();
  browser = started.browser;
  console.log(started.version, started.drawing, sample.replay);
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', r => errors.push(r.url() + ': ' + r.failure()?.errorText));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin || ['data:', 'blob:'].includes(url.protocol)) return route.continue();
    errors.push('external: ' + url.origin);
    return route.abort();
  });
  await page.goto(origin + '/' + entry);
  await page.waitForFunction(() => !!window.riderLevel);
  const boot = await page.evaluate(async file => {
    const p = window.riderLevel;
    const run = p.load(file);
    const before = p.show(0).standIns.includes('level.rider');
    const { install } = await import('/src/world/index.ts');
    // The page lives under src/, unlike the app at /. Resolve its pack root explicitly.
    const door = install('/assets/');
    const ready = await door.ready;
    const entered = await door.enter(run.level);
    return { run, before, ready, entered, faults: door.faults() };
  }, replay);
  console.log(boot);
  assert.ok(boot.before && boot.ready && boot.entered);
  assert.deepEqual(boot.faults, []);
  assert.ok(boot.run.sameData);
  assert.equal(boot.run.field, "the replay's");
  // After the first turn (70), then between turns 115 and 136; no fabricated facing.
  for (const [step, side] of [[96, 'left'], [131, 'right']]) {
    const result = await page.evaluate(n => {
      const p = window.riderLevel;
      const state = p.stepTo(n);
      const box = [-2, -2, 2, 1];
      const fallback = p.show(0).standIns.includes('level.rider');
      const layers = p.laid(0, box).filter(l => /^(mount-destrier|rider)\//.test(l.name) && l.alpha > 0)
        .map(l => [l.name, p.toLaid(l.name, 0, 0).at?.mirrored]);
      const cut = names => {
        p.without(names);
        return p.cut(0, box).url.split(',')[1];
      };
      const intact = cut([]);
      const noHorse = cut(layers.filter(([name]) => name.startsWith('mount-destrier/horse-')).map(([name]) => name));
      const noKnight = cut(['rider/knight']);
      const restored = cut([]);
      return { state, fallback, layers, intact, noHorse, noKnight, restored };
    }, step);
    const { state, fallback, layers, intact, noHorse, noKnight, restored } = result;
    console.log(side, state, layers);
    assert.equal(state.step, step);
    assert.equal(fallback, false);
    assert.equal(restored, intact);
    const names = layers.map(([name]) => name);
    for (const stem of ['mount-destrier/tail-', 'mount-destrier/horse-gallop-', 'mount-destrier/mane-', 'rider/cape-', 'rider/knight']) {
      const key = names.find(name => name.startsWith(stem));
      assert.ok(key, stem);
      const edge = key.replace('/', '/edge-');
      assert.ok(names.includes(edge), key);
      checkEdge(edge);
    }
    for (const [name, mirrored] of layers) assert.equal(mirrored, side === 'left', name);
    const bytes = Buffer.from(intact, 'base64');
    const pic = decodePng(bytes, side);
    for (const [part, omitted] of [['horse', noHorse], ['knight', noKnight]]) {
      const other = decodePng(Buffer.from(omitted, 'base64'), part);
      assert.equal(other.width, pic.width);
      assert.equal(other.height, pic.height);
      let changed = 0;
      for (let i = 0; i < pic.data.length; i += 4) {
        if ([0, 1, 2].some(c => pic.data[i + c] !== other.data[i + c])) changed++;
      }
      console.log(side, part, changed, 'changed RGB pixels');
      assert.ok(changed > 0);
    }
    writeFileSync(out + '/' + side + '.png', bytes);
  }
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error(errors);
  await browser?.close();
  await server.close();
}
