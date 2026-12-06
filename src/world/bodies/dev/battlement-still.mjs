// The stills of A BOSS THAT FLIES IN ITS OWN LEVEL, from the bodies' dev page (dev/index.html): the real rules of
// the level named, the seed, the game's own painted floor and marks, the page's meeting rider kept alive (dev.ts,
// ride 'meet'), and the boss as its painter lays it (../battlement.ts) from the pack the page makes of
// assets-src/. The page rides to the fight of the card named (dev.ts, rideToPose) and then takes a still of the
// game's window every few ticks for the seconds asked, cut to a strip about the body: so far to each side of its
// ground point, so far up (the room it climbs into) and down, as far as the window reaches. Beside each still the
// rules' own words of that tick (dev.ts, fightBody: the fight's pose, the attack, the body's word of where it is,
// its act). Nothing of the rules is touched.
//   node src/world/bodies/dev/battlement-still.mjs --seed <seed> --level LA1.4 --card "Battlement Gargoyle"
//        [--windows wide,phoneUpright] [--every 6] [--seconds 20] [--side 3.5] [--up 12] [--down 2]
//        [--within 1500] [--out out/work/bodies/battlement] [--nopack] [--whole swoop|all] [--skip 0]
// Writes <out>/fly-<window>-<nnn>.png and <out>/FLY.json. The lengths of the strip are L of the page's own, no
// numbers of the game.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/battlement';
const seed = num(a.seed, 1);
const level = typeof a.level === 'string' ? a.level : 'LA1.4';
const CARD = typeof a.card === 'string' ? a.card : 'Battlement Gargoyle';
const within = num(a.within, 1500), EVERY = num(a.every, 6), SECONDS = num(a.seconds, 20);
const SIDE = num(a.side, 3.5), UP = num(a.up, 12), DOWN = num(a.down, 2);
/** --whole swoop: the attacks (the rules' own words) whose first dive is stilled as the whole window; AFTER: stills past its landing. The page's own. */
const WHOLE = typeof a.whole === 'string' ? a.whole.split(',') : ['swoop'];
const AFTER = 3;
/** --skip: seconds of the fight passed over before the first still (the stills keep the beat of --every from the fight's first tick). */
const SKIP = num(a.skip, 0);
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
for (const n of WINDOWS) if (!cfg.windows[n]) { console.error(`bodies battlement still: there is no window "${n}" in config/showcase.json`); process.exit(1); }

if (!a.nopack) {
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
  if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
}
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const stills = [];
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const row = pageRowOf(name);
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
    await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); });
    const hz = await page.evaluate(() => window.bodiesDev.setting('sim_step_hz'));
    await page.evaluate(([s, r, l]) => { window.bodiesDev.ride('meet'); window.bodiesDev.startRun(r, s, true, null, l); window.bodiesDev.paint('on'); }, [seed, row, level]);
    // to the first step of the fight of the card asked
    let step = null;
    for (;;) {
      step = await page.evaluate(([w]) => window.bodiesDev.rideToPose(w, 0), [within]);
      if (!step || step.card === CARD) break;
    }
    if (!step) { failed = true; console.error(`bodies battlement still: ${name}: the fight of "${CARD}" was not reached`); await context.close(); continue; }
    let n = 0;
    // THE FIRST DIVE WHOLE: from the first tick of the first tell of an attack of --whole (the rules' own word of
    // the role's bag) to AFTER stills past its landing, the still is the game's whole window and not the strip, so
    // that a sheet can lay each still at one place of the ground and show the shadow slide over it.
    let whole = 'before', after = 0;
    const end = step.since + SECONDS * hz;
    for (let tick = step.since + Math.round(SKIP * hz); tick <= end; tick += EVERY) {
      const now = await page.evaluate((sec) => window.bodiesDev.rideTo(sec), tick / hz);
      if (now.end === 'runOver') break;
      const said = await page.evaluate(() => window.bodiesDev.fightBody());
      if (WHOLE.includes('all')) whole = 'on';
      else if (said && whole === 'before' && WHOLE.includes(said.attack) && said.pose === 'tell') whole = 'on';
      if (!WHOLE.includes('all') && said && whole === 'on' && !WHOLE.includes(said.attack) && said.pose !== 'tell' && said.pose !== 'strike' && ++after > AFTER) whole = 'done';
      const shot = await page.evaluate(async ([side, up, down, all]) => {
        const body = window.bodiesDev.fightBody();
        const url = window.bodiesDev.png(0);
        if (!body) return { body: null, url: null, box: null };
        if (all) return { body, url, box: null };
        const img = new Image();
        img.src = url;
        await img.decode();
        const k = body.pxPerL;
        const x0 = Math.max(0, Math.round(body.px - side * k)), x1 = Math.min(img.width, Math.round(body.px + side * k));
        const y0 = Math.max(0, Math.round(body.py - up * k)), y1 = Math.min(img.height, Math.round(body.py + down * k));
        if (x1 <= x0 || y1 <= y0) return { body, url: null, box: [x0, y0, x1, y1] };
        const c = document.createElement('canvas');
        c.width = x1 - x0; c.height = y1 - y0;
        c.getContext('2d').drawImage(img, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
        return { body, url: c.toDataURL('image/png'), box: [x0, y0, x1, y1] };
      }, [SIDE, UP, DOWN, whole === 'on']);
      if (!shot.body) break;
      n++;
      const file = shot.url ? `${OUT}/fly-${name}-${String(n).padStart(3, '0')}.png` : null;
      if (file) writeFileSync(at(file), pngBytes(shot.url));
      stills.push({ file, window: name, width, height, capRow: row, seed, level, box: shot.box ?? [0, 0, width, height], whole: shot.box === null, ...shot.body });
    }
    console.log(`bodies battlement still: ${name}: ${n} stills from tick ${step.since}, one every ${EVERY} ticks`);
    if (n === 0) failed = true;
    if (errors.length) { failed = true; console.error(`bodies battlement still: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FLY.json`), JSON.stringify({ browser: version, drawing, seed, level, card: CARD, rider: 'meet', keptAlive: true, every: EVERY, seconds: SECONDS, skip: SKIP, strip: { sideL: SIDE, upL: UP, downL: DOWN }, windows: WINDOWS, stills }, null, 1) + '\n');
  console.log(`bodies battlement still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
