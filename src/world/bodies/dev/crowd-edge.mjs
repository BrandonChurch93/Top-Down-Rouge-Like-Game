// THE CROWD AT THE SIZE OF THE UPRIGHT PHONE, AS BUILT AND WITH THE DARK EDGE ONE STEP THINNER (the lead's row of
// Dec 6, 2026, 2:14 PM MT: "THE CROWD READS AS ONE DARK MASS AT THE SIZE OF THE UPRIGHT PHONE: one sheet, as built
// beside the outline one step thinner at the scale of the phone alone. The dark outline is the choice of Brandon and
// stays."). A SHEET'S STILLS AND NOTHING BUILT: no file of the game is written.
//
//   node src/world/bodies/dev/crowd-edge.mjs [--ride judged/la1-5-none-seed-20261202-phone-upright.json] [--window phoneUpright] [--out out/work/bodies/crowd-edge] [--keep]
//
// The page of the bodies plays a stored ride of the repo step for step in the game's own level (its painted floor,
// marks, effects, knight and great bodies, the real rules, the scene of the build).
//  1. THE STEP IS FOUND, not picked: of every step of the ride, the first at which the most living bodies stand with
//     their ground point in the view (dev.ts, fullestThrough).
//  2. AS BUILT: the ride is played anew to that step with the packs of assets-src/ and the whole window kept; and
//     once more, and the two stills must be one picture byte for byte (so that what differs below is the edge's alone).
//  3. THINNER: the same with the packs of the trial's sources (assets-src/body-common/edge-thin-trial.py: of every
//     body's dark edge the part inside its contour alone, the plan's `edge_dark_inside_L`), packed by the sheets' own
//     packer into out/.
// Facts to <out>/CROWD-EDGE.json. The page is served by Vite's dev server (not the built site).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/crowd-edge';
const RIDE = typeof a.ride === 'string' ? a.ride : 'judged/la1-5-none-seed-20261202-phone-upright.json';
const WINDOW = typeof a.window === 'string' ? a.window : 'phoneUpright';
const THIN_SRC = 'out/work/bodies/thin-src';
const PACKS = { built: 'out/work/bodies/pack', thin: 'out/work/bodies/pack-thin' };
const run = (cmd, argv) => {
  const r = spawnSync(cmd, argv, { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) { process.stderr.write(`${r.stdout}${r.stderr}`); process.exit(1); }
  return r.stdout;
};
const settings = JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'));

// the trial's sources and the two packs. `--keep`: what an earlier run made is kept where it stands (the trial's
// sources only where the script that made them is this tree's, byte for byte), and the facts say what was kept
const SCRIPT = 'assets-src/body-common/edge-thin-trial.py';
const scriptSha = createHash('sha256').update(readFileSync(at(SCRIPT))).digest('hex');
const kept = [];
const keep = (what, there) => { if (a.keep && there()) { kept.push(what); return true; } return false; };
if (!keep(THIN_SRC, () => existsSync(at(`${THIN_SRC}.json`)) && JSON.parse(readFileSync(at(`${THIN_SRC}.json`), 'utf8')).sha256 === scriptSha)) {
  process.stdout.write(run('python3', [at(SCRIPT), '--out', THIN_SRC]).split('\n').slice(-2).join('\n'));
}
if (!keep(PACKS.built, () => existsSync(at(`${PACKS.built}/la1/pack.json`)))) run(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', PACKS.built, '--format', 'png']);
if (!keep(PACKS.thin, () => !kept.includes(THIN_SRC) ? false : existsSync(at(`${PACKS.thin}/la1/pack.json`)))) run(process.execPath, [at('pipeline/art/pack.mjs'), '--src', THIN_SRC, '--out', PACKS.thin, '--format', 'png']);
const thin = JSON.parse(readFileSync(at(`${THIN_SRC}.json`), 'utf8'));

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const facts = {
  tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`,
  browser: version, drawing, page: 'Vite\'s dev server, not the built site', ride: RIDE, window: WINDOW,
  edge: { darkL: settings.edge_dark_L.value, insideL: settings.edge_dark_inside_L.value, darkRgb: settings.edge_dark_rgb.value },
  thin: { parts: Object.keys(thin.parts).length, files: Object.values(thin.parts).reduce((n, p) => n + p.files, 0), coverageKept: thin.share, script: thin.made_by, sha256: thin.sha256 },
  kept, stills: {},
};
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const { width, height } = cfg.windows[WINDOW];
  const file = JSON.parse(readFileSync(at(RIDE), 'utf8'));
  const errors = [];
  /** A page of the bodies with the packs of `pack`, the ride started. */
  const open = async (pack) => {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/bodies/dev/index.html`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate((b) => window.bodiesDev.load(b), `/${pack}/`);
    await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); window.bodiesDev.gameOn(); });
    const ride = await page.evaluate((f) => window.bodiesDev.startReplay(f), file);
    return { context, page, ride };
  };
  /** The whole window at `step`, kept under `name`. */
  const still = async (page, step, name) => {
    const at_ = await page.evaluate((n) => window.bodiesDev.replayTo(n), step);
    const crowd = await page.evaluate(() => window.bodiesDev.crowdNow());
    const bytes = pngBytes(await page.evaluate(() => window.bodiesDev.png(0)));
    writeFileSync(at(`${OUT}/${name}.png`), bytes);
    return { file: `${OUT}/${name}.png`, sha256: createHash('sha256').update(bytes).digest('hex'), step: at_.steps, tick: at_.tick, hash: at_.hash, crowd };
  };

  // 1. the step, found
  let one = await open(PACKS.built);
  const found = await one.page.evaluate((n) => window.bodiesDev.fullestThrough(n), one.ride.steps);
  console.log(`bodies crowd edge: FOUND in ${RIDE} (${one.ride.steps} steps): the most living bodies in the view, ${found.inView}, first at step ${found.step}`);
  await one.context.close();
  Object.assign(facts, { width, height, steps: one.ride.steps, seed: one.ride.seed, found });

  // 2. as built, twice
  for (const name of ['built', 'built-again']) {
    one = await open(PACKS.built);
    facts.stills[name] = await still(one.page, found.step, `crowd-${name}`);
    await one.context.close();
  }
  // 3. thinner
  one = await open(PACKS.thin);
  facts.stills.thin = await still(one.page, found.step, 'crowd-thin');
  await one.context.close();

  const s = facts.stills;
  facts.pxPerL = s.built.crowd.pxPerL;
  facts.edge.darkPx = facts.edge.darkL * facts.pxPerL;
  facts.edge.insidePx = facts.edge.insideL * facts.pxPerL;
  if (s.built.sha256 !== s['built-again'].sha256) { failed = true; console.error('bodies crowd edge: the still as built is not one picture twice: nothing can be said of the edge'); }
  if (s.built.hash !== s.thin.hash || s.built.crowd.bodies.length !== found.inView) { failed = true; console.error('bodies crowd edge: the two stills are not of one state of the rules'); }
  if (s.built.sha256 === s.thin.sha256) { failed = true; console.error('bodies crowd edge: the thinner edge drew the same picture'); }
  console.log(`bodies crowd edge: step ${found.step}, ${s.built.crowd.bodies.length} living bodies in the view at ${facts.pxPerL.toFixed(2)} px a L: the dark edge ${facts.edge.darkPx.toFixed(2)} px as built, ${facts.edge.insidePx.toFixed(2)} px in the trial; as built twice ${s.built.sha256 === s['built-again'].sha256 ? 'one picture' : 'TWO PICTURES'}; the trial ${s.built.sha256 === s.thin.sha256 ? 'THE SAME PICTURE' : 'another picture'}, of one state of the rules: ${s.built.hash === s.thin.hash}`);
  if (errors.length) { failed = true; console.error(`bodies crowd edge: the page said: ${errors.join(' | ')}`); }
  writeFileSync(at(`${OUT}/CROWD-EDGE.json`), JSON.stringify(facts, null, 1) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
