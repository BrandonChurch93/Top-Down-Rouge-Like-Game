// THE SEAM PROOF OF THE BORDER (the lead's ruling of Dec 5, 2026, 1:50 PM MT, bound (c); PACK.md, The border).
// The test part (pipeline/art/test-part, pictures made by code) is packed four times: with the border the
// packer lays (`PAD` of pipeline/art/pack.mjs), with twice that border (2 while PAD is 1, the border laid until Dec 8, 2026), with
// four times it (the planning's 4), and with NO border, the red control. Each is entered in the REAL level (level.html: the scene
// of the build on a run of the real rules) and the same tick is drawn at the closest view and at the widest
// ring, in the four windows of config/showcase.json. The pictures are compared pixel by pixel:
//   twice against four times the border       THE FLOOR: neither can show a neighbour, so what differs is the
//                                             rounding of a frame lying at another place of another sheet;
//   the laid border against twice the border  no pixel may differ by more than the floor: no neighbour shows
//                                             at the border laid;
//   no border against the laid border         pixels MUST differ by more than the floor, or this proof could
//                                             not see a seam.
//   node src/world/sheets/dev/border.mjs [--windows wide,ipad] [--seed 20261202] [--at 30] [--out out/work/sheets/proof]
// The facts go to <out>/border.json; the stills stay in out/work/border/ and are not kept. border.py lays the
// one sheet a reader looks at. The page is served by the pinned Vite from the source, with no build.
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { FILTER_REACH, PAD, buildAll, writeAll } from '../../../../pipeline/art/pack.mjs';
import { decodePng } from '../../../../pipeline/art/lib/png.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`border: there is no window "${n}" in config/showcase.json`); process.exit(1); }
// no folder typed: under out/work/ (git leaves it out); the committed proofs are made again only by a typed `--out pipeline/art/proof`
const OUT = typeof a.out === 'string' ? a.out : 'out/work/sheets/proof';
const WORK = 'out/work/border';
const LEVEL = '/src/world/sheets/dev/level.html';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
/** The draw's alpha between two ticks: any one, the same for every picture. */
const ALPHA = 0.5;
/**
 * The closest view a level starts at, as a zoom of the rules' camera. PICK, to be read by name once src/data
 * holds it: the closest of the three choices the field zoom's proposal names for the start (0.67, 0.75 or 0.83;
 * "field-zoom-proposal-from-the-reference-chat.md" l.33, the lead's mail of Dec 5, 2026; Brandon has picked
 * none yet, and the closest is the one that draws a frame largest). `--closest` names another.
 */
const CLOSEST = typeof a.closest === 'string' ? Number(a.closest) : 0.67;
/** The four packs: the border laid, twice it, four times it (the floor's other side), and none (the red control). */
const LAID = PAD, TWICE = PAD + PAD, FAR = TWICE + TWICE, NONE = 0;
const packs = [{ id: 'laid', pad: LAID }, { id: 'twice', pad: TWICE }, { id: 'far', pad: FAR }, { id: 'none', pad: NONE }];

rmSync(at(WORK), { recursive: true, force: true });
mkdirSync(at(WORK), { recursive: true });
for (const p of packs) {
  const built = buildAll({ src: at('pipeline/art/test-part'), format: 'webp', pad: p.pad });
  writeAll(at(WORK, `pad-${p.pad}`), built.packs);
  const json = built.packs.get('test').json;
  p.base = `/${WORK}/pad-${p.pad}/`;
  p.sheets = json.sheets.map((s) => `${s.width}x${s.height}`);
  p.frames = Object.keys(json.frames).length;
  console.log(`border: the test part with ${p.pad} px of border: ${p.frames} frames on ${p.sheets.join(', ')}`);
}

/** Two pictures of one size compared: how many pixels differ, by how much at most (of 255, any channel), and where the most is. */
function compare(x, y) {
  if (x.width !== y.width || x.height !== y.height) throw new Error('two pictures of one window differ in size');
  let differ = 0, most = 0, at0 = null;
  let x0 = x.width, y0 = x.height, x1 = -1, y1 = -1;
  for (let i = 0, p = 0; i < x.data.length; i += 4, p++) {
    const d = Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2]), Math.abs(x.data[i + 3] - y.data[i + 3]));
    if (!d) continue;
    differ++;
    const px = p % x.width, py = (p - px) / x.width;
    if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    if (d > most) { most = d; at0 = [px, py]; }
  }
  return { differ, most, at: at0, box: differ ? [x0, y0, x1, y1] : null };
}

const server = await createServer({
  // appType 'mpa': a path that is not there is answered 404, as a plain host of files answers it (still.mjs)
  configFile: false, root: ROOT, logLevel: 'error', appType: 'mpa',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/sheets/dev/level.html'] },
  cacheDir: at('out/work/sheets/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = {
  made: 'node src/world/sheets/dev/border.mjs', browser: version, drawing, seed, second,
  filterReach: FILTER_REACH, border: { laid: LAID, twice: TWICE, far: FAR, none: NONE }, closest: CLOSEST, widest: null,
  packs: packs.map((p) => ({ border: p.pad, frames: p.frames, sheets: p.sheets })), views: [],
};
const stills = [];
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [], errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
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
    if (got.end !== 'reached') throw new Error(`${name}: the run ended (${got.end}) before ${second} s`);
    // the widest ring by its name in src/data, as the page reads it; the view is set after the ride and nothing is ridden after
    const widest = await page.evaluate(([z]) => window.sheetsLevel.zoomTo(z), [CLOSEST]);
    facts.widest = widest;
    for (const [view, zoom] of [['closest', CLOSEST], ['widest', widest]]) {
      await page.evaluate(([z]) => window.sheetsLevel.zoomTo(z), [zoom]);
      const shot = {};
      for (const p of packs) {
        const stood = await page.evaluate(([b]) => window.sheetsLevel.enter(b), [p.base]);
        if (!stood) throw new Error(`${name}: the test pack with ${p.pad} px of border did not enter`);
        const got1 = await page.evaluate(([al]) => { const counts = window.sheetsLevel.show(al); return { url: window.sheetsLevel.png(al), counts }; }, [ALPHA]);
        await page.evaluate(() => window.sheetsLevel.leave());
        const bytes = pngBytes(got1.url);
        const file = `${WORK}/${name}-${view}-pad-${p.pad}.png`;
        writeFileSync(at(file), bytes);
        shot[p.id] = { file, counts: got1.counts, img: decodePng(bytes, file) };
      }
      const floor = compare(shot.twice.img, shot.far.img);
      const same = compare(shot.laid.img, shot.twice.img);
      const control = compare(shot.none.img, shot.laid.img);
      const pictures = shot.laid.counts.pictures;
      const alike = packs.every((p) => shot[p.id].counts.pictures === pictures && shot[p.id].counts.standIns === shot.laid.counts.standIns);
      const ok = same.most <= floor.most && control.most > floor.most && pictures > 0 && alike;
      if (!ok) failed = true;
      facts.views.push({ window: name, width, height, view, zoom, tick: got.tick, bodies: got.enemies, pictures, standIns: shot.laid.counts.standIns, floorTwiceAgainstFar: floor, laidAgainstTwice: same, noneAgainstLaid: control, ok });
      stills.push({ window: name, width, height, view, zoom, laid: shot.laid.file, twice: shot.twice.file, none: shot.none.file, control });
      console.log(`border: ${name} ${width}x${height} ${view} view (zoom ${zoom}), tick ${got.tick}, ${pictures} pictures: the floor, ${TWICE} px against ${FAR} px: ${floor.differ} pixels differ (most ${floor.most} of 255); ${LAID} px against ${TWICE} px: ${same.differ} pixels differ (most ${same.most} of 255); the red control, no border against ${LAID} px: ${control.differ} pixels differ (most ${control.most} of 255)${ok ? '' : '  FAULT'}`);
    }
    if (errors.length || outside.length) { failed = true; console.error(`border: ${name}: FAULT ${[...errors, ...outside].join(' | ')}`); }
    await context.close();
  }
  facts.whole = !failed;
  writeFileSync(at(`${OUT}/border.json`), JSON.stringify(facts, null, 2) + '\n');
  const job = `${WORK}/job.json`;
  writeFileSync(at(job), JSON.stringify({ out: OUT, laid: LAID, twice: TWICE, stills }, null, 2));
  const run = spawnSync('python3', [at('src/world/sheets/dev/border.py'), at(job), ROOT], { encoding: 'utf8' });
  process.stdout.write(run.stdout);
  if (run.status !== 0) { failed = true; process.stderr.write(run.stderr); }
} catch (e) {
  failed = true;
  console.error(`border: ${e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
