// A BODY'S CARD IN A STORED RIDE, STEP BY STEP, IN THE REAL LEVEL (the lead's finding of Dec 6, 2026, 4:46 PM MT: "THE
// SHIELD SHOVE CANNOT BE READ ... the Ogre Knight who helps the Warchief; shoves at world ticks 18700 to 18751 and
// 19438 to 19489"; his order of 4:55 PM MT: the three wind-up keys painted anew, a sheet first, "as three Ogre-Knights
// of a boss escort in a crowd, with the 0.85 s played step by step").
//
//   node src/world/bodies/dev/shove-still.mjs --tape <file> --id 743 --steps 18940,19678 [--count 52] [--out out/work/bodies/shove]
//
// The page of the bodies plays a stored ride step for step in the game's own level (its painted floor, marks,
// effects, knight and great bodies, the real rules, the scene of the build; the game's own lines: dev.ts, load and
// gameOn). --steps: the steps of the tape at which a tell of the body --id begins (the capture builder's, STATED);
// the probe STOPS where the rules do not say `tell` for him at such a step, or say it already a step before. From
// each, --count steps are played, and at each a box round him is cut at 100 percent with what the rules say he does
// (dev.ts, actOf) and the bodies of his own look in that box. The window is the ride's own (the field of view is a
// rule: dev.ts, startReplay). No file of the game is written; stills and SHOVE.json to --out.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
if (typeof a.tape !== 'string' || a.id === undefined || typeof a.steps !== 'string') { console.error('bodies shove: --tape <file> --id <enemy id> --steps <step,step> are needed'); process.exit(1); }
const TAPE = isAbsolute(a.tape) ? a.tape : at(a.tape);
const ID = Number(a.id);
const STEPS = a.steps.split(',').map(Number);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/shove';
const WINDOW = typeof a.window === 'string' ? a.window : 'wide';
/** How many steps are played from each tell's first; and the box round the body, in L to each side and up and down. The page's own, no number of the game. */
const COUNT = typeof a.count === 'string' ? Number(a.count) : 52;
const BOX_L = { side: 3, up: 2.5, down: 1.5 };

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const { width, height } = cfg.windows[WINDOW];
const bytesOfTape = readFileSync(TAPE);
const file = JSON.parse(bytesOfTape.toString('utf8'));
const facts = {
  tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`,
  browser: version, drawing, page: 'Vite\'s dev server, not the built site', window: WINDOW, width, height,
  tape: { sha256: createHash('sha256').update(bytesOfTape).digest('hex'), bytes: bytesOfTape.length, steps: file.steps, seed: file.seed, capRow: file.capRow, level: file.start.level, buildCommit: file.buildCommit ?? null },
  id: ID, count: COUNT, boxL: BOX_L, shoves: [],
};
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}/src/world/bodies/dev/index.html`);
  await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
  await page.evaluate(() => window.bodiesDev.load());
  facts.marks = await page.evaluate(() => { window.bodiesDev.floorOn(); return window.bodiesDev.marksOn(); });
  facts.game = await page.evaluate(() => window.bodiesDev.gameOn());
  await page.evaluate((f) => window.bodiesDev.startReplay(f), file);
  for (const [n, first] of STEPS.entries()) {
    await page.evaluate((s) => window.bodiesDev.replayTo(s), first - 1);
    const before = await page.evaluate((id) => window.bodiesDev.actOf(id), ID);
    const stills = [];
    for (let k = 0; k < COUNT; k++) {
      const played = await page.evaluate((s) => window.bodiesDev.replayTo(s), first + k);
      const act = await page.evaluate((id) => window.bodiesDev.actOf(id), ID);
      if (k === 0 && (!act || act.state !== 'tell' || (before && before.state === 'tell'))) throw new Error(`at step ${first} of the tape the rules do not begin a tell of the body ${ID}: before ${JSON.stringify(before)}, at it ${JSON.stringify(act)}`);
      const crowd = await page.evaluate(() => window.bodiesDev.crowdNow());
      const body = crowd.bodies.find((b) => b.id === ID);
      if (!body) throw new Error(`step ${first + k}: the body ${ID} is not living in the view`);
      const k1 = crowd.pxPerL, w = Math.round(2 * BOX_L.side * k1), h = Math.round((BOX_L.up + BOX_L.down) * k1);
      const x = Math.min(width - w, Math.max(0, Math.round(body.px - BOX_L.side * k1))), y = Math.min(height - h, Math.max(0, Math.round(body.py - BOX_L.up * k1)));
      const bytes = pngBytes(await page.evaluate(([bx, by, bw, bh]) => window.bodiesDev.cut(0, bx, by, bw, bh), [x, y, w, h]));
      const name = `${OUT}/shove-${n + 1}-${String(k).padStart(2, '0')}.png`;
      writeFileSync(at(name), bytes);
      const inBox = crowd.bodies.filter((b) => b.px >= x && b.px < x + w && b.py >= y && b.py < y + h);
      stills.push({ k, step: played.steps, tick: played.tick, file: name, sha256: createHash('sha256').update(bytes).digest('hex'), x, y, w, h, pxPerL: k1, bodyPx: [body.px - x, body.py - y], look: body.look, form: body.form,
        act, bodiesInBox: inBox.length, ofHisLookInBox: inBox.filter((b) => b.look === body.look).length, helpersOfHisLookInBox: inBox.filter((b) => b.look === body.look && b.form === body.form).length });
    }
    const states = stills.map((s) => (s.act ? s.act.state[0] : '-')).join('');
    facts.shoves.push({ first, before, states, stills });
    console.log(`bodies shove: shove ${n + 1} from step ${first} (tick ${stills[0].tick}): ${stills[0].look}, form ${stills[0].form}, card ${stills[0].act.card}; the rules' word step by step (t tell, s strike, r recover, - none): ${states}; of his look in the box ${Math.min(...stills.map((s) => s.ofHisLookInBox))} to ${Math.max(...stills.map((s) => s.ofHisLookInBox))}, bodies in the box ${Math.min(...stills.map((s) => s.bodiesInBox))} to ${Math.max(...stills.map((s) => s.bodiesInBox))}`);
  }
  if (errors.length) { failed = true; console.error(`bodies shove: the page said: ${errors.join(' | ')}`); }
  await context.close();
  writeFileSync(at(`${OUT}/SHOVE.json`), JSON.stringify(facts, null, 1) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
