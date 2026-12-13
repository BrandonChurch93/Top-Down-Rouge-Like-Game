// The guard on the device's largest picture, through the app's door, in the real level: the loader is held to
// a side as a device that draws no more would answer (WebGL's MAX_TEXTURE_SIZE), the door is asked for the
// run's level, and the land whose sheet is over that side must be refused by name with no byte of its sheets
// asked for, the level left on its stand-ins. Then the device is asked anew and the same door stands whole.
//   node src/world/sheets/dev/side.mjs               the still of the held device into out/work/sheets/proof/
//   --side <px>     the side the loader is held to (default: half the plan's largest sheet, pipeline/art/pack.mjs
//                   MAX_SIDE: what WebGL 2 promises and no more)
//   --box x,y,x2,y2 the box of the look at 400 percent (default: where the two stills differ most)
//   --seed 20261202 --at 30 --window wide --base /assets/ --out <dir>
// The still of the game's window is a PNG; the look at 400 percent (held left, whole right) is a JPEG of
// quality 92 made by pair.py. The whole device's still is not kept (painted.mjs --door keeps that one).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { MAX_SIDE } from '../../../../pipeline/art/pack.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`side: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const { width, height } = cfg.windows[name];
// no folder typed: under out/work/ (git leaves it out); the committed proofs are made again only by a typed `--out pipeline/art/proof`
const OUT = typeof a.out === 'string' ? a.out : 'out/work/sheets/proof';
const WORK = 'out/work/sheets/side';
const LEVEL = '/src/world/sheets/dev/level.html';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
const packBase = typeof a.base === 'string' ? a.base : '/assets/';
const held = typeof a.side === 'string' ? Number(a.side) : MAX_SIDE / 2;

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
  mkdirSync(at(OUT), { recursive: true });
  mkdirSync(at(WORK), { recursive: true });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [], errors = [], asked = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base + packBase)) asked.push(url.slice(base.length));
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + LEVEL);
  await page.waitForFunction(() => Boolean(window.sheetsLevel), null, { timeout: 60000 }).catch(() => { throw new Error(`the level page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  await page.evaluate(([s]) => window.sheetsLevel.startRun('computer', s), [seed]);
  const got = await page.evaluate(([sec]) => window.sheetsLevel.rideTo(sec), [second]);
  const device = await page.evaluate(() => window.sheetsLevel.side(null));
  const bare = await page.evaluate(() => window.sheetsLevel.show(0.5));

  // the device held: the door of the run's level
  const small = await page.evaluate(async ([px, b]) => {
    const side = window.sheetsLevel.side(px);
    const door = await window.sheetsLevel.world(b);
    return { side, ...door, counts: window.sheetsLevel.show(0.5), bodies: window.sheetsLevel.bodies(), url: window.sheetsLevel.png(0.5) };
  }, [held, packBase]);
  const askedHeld = [...asked];
  const refused = small.faults.filter((f) => f.startsWith(`${small.pack}: `));
  const sheetsAsked = askedHeld.filter((u) => u.startsWith(`${packBase}${small.pack}/`) && !u.endsWith('/pack.json'));
  const paintedHeld = Object.entries(small.bodies.looks).filter(([, l]) => l.painted).map(([k]) => k);
  if (small.side !== held) throw new Error(`the loader was held to ${held} and answers ${small.side}`);
  if (small.stood || small.ground || refused.length !== 1 || !refused[0].includes('MAX_TEXTURE_SIZE') || !refused[0].includes(`over ${held} px a side`)) throw new Error(`held to ${held} px the door did not refuse the land by name: ${JSON.stringify({ ...small, url: undefined })}`);
  if (sheetsAsked.length) throw new Error(`a sheet of the refused pack was asked for: ${sheetsAsked.join(', ')}`);
  if (paintedHeld.length) throw new Error(`a body of the refused pack is painted: ${paintedHeld.join(', ')}`);
  errors.length = 0;

  // the device asked anew: the same door, whole
  const whole = await page.evaluate(async ([b]) => {
    const side = window.sheetsLevel.side(null);
    const door = await window.sheetsLevel.world(b);
    return { side, ...door, counts: window.sheetsLevel.show(0.5), bodies: window.sheetsLevel.bodies(), url: window.sheetsLevel.png(0.5) };
  }, [packBase]);
  if (whole.side !== device) throw new Error(`asked anew the device answers ${whole.side}, before ${device}`);
  if (!whole.stood || !whole.ground || whole.faults.length || whole.counts.pictures <= small.counts.pictures) throw new Error(`asked anew the door did not stand whole: ${JSON.stringify({ ...whole, url: undefined })}`);

  const what = `the level through the door on a device held to ${held} px, ${small.pack} refused`;
  const bytes = pngBytes(small.url);
  const file = `${OUT}/Dusk Knight - ${what}, seed ${seed} tick ${got.tick} - ${width}x${height}.png`;
  writeFileSync(at(file), bytes);
  const other = `${WORK}/whole.png`;
  writeFileSync(at(other), pngBytes(whole.url));
  const cut = ({ url, ...rest }) => rest;
  const facts = {
    made: `node src/world/sheets/dev/side.mjs${typeof a.side === 'string' ? ` --side ${a.side}` : ''}${typeof a.box === 'string' ? ` --box ${a.box}` : ''}`,
    browser: version, drawing, window: name, width, height, seed, tick: got.tick, clockS: got.clockS, end: got.end, base: packBase,
    device: { MAX_TEXTURE_SIZE: device }, heldTo: held,
    noDoor: bare,
    held: { ...cut(small), asked: askedHeld, sheetsOfTheRefusedPackAsked: sheetsAsked.length },
    whole: { ...cut(whole), asked: asked.slice(askedHeld.length) },
    file: { file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') },
    outside: outside.length, errors,
  };
  writeFileSync(at(`${OUT}/device-side.json`), JSON.stringify(facts, null, 2) + '\n');
  console.log(`side: ${width}x${height}, seed ${seed}, tick ${got.tick} (${Number(got.clockS).toFixed(2)} s, ${got.end}); the device's MAX_TEXTURE_SIZE ${device}; ${drawing}`);
  console.log(`side: held to ${held} px: shared pack ${small.ready}, ${small.level} (pack ${small.pack}) ${small.stood}; parts ${small.counts.parts}, pictures ${small.counts.pictures}, stand-ins ${JSON.stringify(small.counts.standIns ?? null)}`);
  console.log(`side: the fault: ${refused[0]}`);
  console.log(`side: asked of ${packBase} while held: ${askedHeld.join(' ')}`);
  console.log(`side: asked anew (${whole.side} px): ${whole.level} ${whole.stood}; parts ${whole.counts.parts}, pictures ${whole.counts.pictures}; asked then: ${asked.slice(askedHeld.length).join(' ')}`);
  console.log(`side: ${file}  ${bytes.length} bytes`);
  if (got.end !== 'reached' || errors.length || outside.length) { failed = true; console.error(`side: FAULT ${errors.join(' | ')}`); }
  await context.close();
  if (!failed) {
    const sheet = spawnSync('python3', [at('src/world/sheets/dev/pair.py'), at(file), at(other), at(OUT), `the door on a device held to ${held} px`, typeof a.box === 'string' ? a.box : '-', `(left, ${small.pack} refused) and whole (right)`], { encoding: 'utf8' });
    process.stdout.write(sheet.stdout);
    if (sheet.status !== 0) { failed = true; process.stderr.write(sheet.stderr); }
  }
} catch (e) {
  failed = true;
  console.error(`side: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
