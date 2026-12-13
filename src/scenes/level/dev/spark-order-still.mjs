// The sheet of where a foe's spark and the burst of its death lie (the lead's sc173 of Dec 10, 2026, 8:47 AM
// MT: "ONE SHEET for my look: before and after, a cut of the sword over the spark of its own blow, and a
// death burst among a crowd, computer and upright phone at true size"), from the dev page (dev/index.html):
//   node src/scenes/level/dev/spark-order-still.mjs [--windows wide,phoneUpright] [--level LA1.1] [--seed 1] [--most 40000]
// A RIDE OF THE RULES on the page (dev.ts, startRun, the dev rider; the knight kept alive, said here), the
// game's packs entered, so the painters of src/world/ answer. Per window, two moments of that one ride
// (dev.ts, sparkMoment): `cut`, a foe hit by the weapon of the first slot inside that weapon's live shape,
// its spark listed under the shape's item; then `crowd`, a death among bodies, one of them listed over its
// burst. At each moment and on some steps after it, two pictures of the SAME state: BEFORE, the sparks and
// the bursts over everything (SceneModel.sparksLie = onTop); AFTER, with their bodies (withBody). Each is
// read back from the canvas about the place, at the window's own pixels (no scaling). The script counts the
// pixels that differ and keeps the step where they differ most. It FAILS where a moment is not found or
// the two pictures of a crowd differ in no pixel. Where no step of the ride lists the weapon's shape over
// the spark of its blow, it says so, begins the ride anew and shows the first step that lists both
// (`cutAny`), same pictures or not: the sheet then shows what the list does with the cut.
// The stills and the sheet go to out/work/scene/sparks/ (git ignores it) with FACTS.json. On the sheet a row
// is a window's moment (in the order of --windows: cut, crowd), left BEFORE, right AFTER; no word is laid on it.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`spark-order still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
// The script's own framing: the most steps a moment is ridden for, the steps after it that are looked at,
// the half side of a cut in pixels, how many bodies make a crowd and within how many L.
const MOST = typeof a.most === 'string' ? Number(a.most) : 40000;
const AFTER = 6;
const MID = 2;
const HALF = 200;
const CROWD = 4;
const NEAR_L = 2;
const ROW_OF = { wide: 'computer', ipad: 'ipad', phoneUpright: 'phone', phoneSideways: 'phone' };
const MOMENTS = ['cut', 'crowd'];
const OUT = 'out/work/scene/sparks';
const PAGE = '/src/scenes/level/dev/index.html';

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
const fail = (why) => { failed = true; console.error(`spark-order still: FAILED: ${why}`); };
const facts = { level, seed, keptAlive: true, browser: version, drawing, half: HALF, crowd: CROWD, nearL: NEAR_L, windows: [] };
const pairs = [];
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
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
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || world.faults.length) fail(`${name}: the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
    const row = { window: name, width, height, capRow: ROW_OF[name] ?? 'computer', moments: [] };
    await page.evaluate(([r, s]) => window.sceneDev.startRun(r, s, window.sceneDev.composedHudShare(), true), [row.capRow, seed]);
    for (const want of MOMENTS) {
      let moment = await page.evaluate(([w, most, crowd, near]) => window.sceneDev.sparkMoment(w, most, crowd, near), [want, MOST, CROWD, NEAR_L]);
      if (!moment.found && want === 'cut') {
        // No step of the ride lists the shape over the spark of its blow: said, and the ride begun anew to the
        // first step that lists both, in the order the list has them.
        row.cutOverSpark = moment;
        console.log(`spark-order still: ${name}: no step of ${moment.steps} lists the first weapon's shape over the spark of its blow (${JSON.stringify(moment)})`);
        await page.evaluate(([r, s]) => window.sceneDev.startRun(r, s, window.sceneDev.composedHudShare(), true), [row.capRow, seed]);
        moment = await page.evaluate(([most, crowd, near]) => window.sceneDev.sparkMoment('cutAny', most, crowd, near), [MOST, CROWD, NEAR_L]);
      }
      if (!moment.found) { fail(`${name}, ${want}: not found (${JSON.stringify(moment)})`); row.moments.push(moment); continue; }
      let best = null;
      for (let age = 0; age <= AFTER; age++) {
        if (age > 0) await page.evaluate(() => window.sceneDev.rideSteps(1));
        const shot = await page.evaluate(([x, y, half]) => {
          const stage = document.querySelector('canvas');
          const out = { urls: {}, data: {}, box: null, at: null };
          for (const mode of ['onTop', 'withBody']) {
            window.sceneDev.sparksLieAs(mode);
            window.sceneDev.show(0, 'none');
            const p = window.sceneDev.placePx(x, y);
            // The cut about the place, held inside the window.
            const bx0 = Math.round(Math.max(0, Math.min(stage.width - 2 * half, p.x - half)));
            const by0 = Math.round(Math.max(0, Math.min(stage.height - 2 * half, p.y - half)));
            const cut = document.createElement('canvas');
            cut.width = Math.min(2 * half, stage.width); cut.height = Math.min(2 * half, stage.height);
            const c = cut.getContext('2d');
            c.drawImage(stage, bx0, by0, cut.width, cut.height, 0, 0, cut.width, cut.height);
            out.data[mode] = c.getImageData(0, 0, cut.width, cut.height).data;
            out.urls[mode] = cut.toDataURL('image/png');
            out.box = [bx0, by0, bx0 + cut.width, by0 + cut.height];
            out.at = [p.x, p.y];
          }
          window.sceneDev.sparksLieAs('withBody');
          const p = out.data.onTop, q = out.data.withBody;
          let count = 0, most = 0;
          for (let i = 0; i < p.length; i += 4) {
            const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
            if (d === 0) continue;
            count++;
            if (d > most) most = d;
          }
          return { urls: out.urls, box: out.box, at: out.at, differ: count, most };
        }, [moment.x, moment.y, HALF]);
        // The step where they differ most; where they differ on none, the step of MID, the spark part way through its life.
        if (!best || shot.differ > best.shot.differ || (best.shot.differ === 0 && age === MID)) best = { age, shot };
      }
      const entry = { ...moment, stepsAfter: best.age, cutBox: best.shot.box, placePx: best.shot.at, differPx: best.shot.differ, mostAChannel: best.shot.most, files: {} };
      if (best.shot.differ === 0 && moment.want !== 'cutAny') fail(`${name}, ${want}: before and after differ in no pixel on any of the ${AFTER + 1} steps looked at`);
      for (const mode of ['onTop', 'withBody']) {
        const bytes = pngBytes(best.shot.urls[mode]);
        const file = `${OUT}/${name}-${want}-${mode === 'onTop' ? 'before' : 'after'}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        entry.files[mode] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
      }
      pairs.push([best.shot.urls.onTop, best.shot.urls.withBody]);
      row.moments.push(entry);
      console.log(`spark-order still: ${name}, ${want}: tick ${moment.tick}, ${best.age} steps after; ${best.shot.differ} px differ (most ${best.shot.most} a channel)`);
    }
    if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`);
    facts.windows.push(row);
    await context.close();
  }
  if (!failed && pairs.length) {
    // The sheet: a row a moment, BEFORE left and AFTER right, every cut at its own pixels.
    const context = await browser.newContext({ viewport: { width: 4 * HALF + 40, height: 400 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const url = await page.evaluate(async ([list, half]) => {
      const GAP = 8;
      const load = (u) => new Promise((done, bad) => { const i = new Image(); i.onload = () => done(i); i.onerror = bad; i.src = u; });
      const rows = [];
      for (const [b, c] of list) rows.push([await load(b), await load(c)]);
      const sheet = document.createElement('canvas');
      sheet.width = 4 * half + GAP;
      sheet.height = rows.reduce((sum, r) => sum + r[0].height, 0) + GAP * (rows.length - 1);
      const s = sheet.getContext('2d');
      s.fillStyle = '#101014'; s.fillRect(0, 0, sheet.width, sheet.height);
      let y = 0;
      for (const [b, c] of rows) { s.drawImage(b, 0, y); s.drawImage(c, 2 * half + GAP, y); y += b.height + GAP; }
      return sheet.toDataURL('image/png');
    }, [pairs, HALF]);
    const bytes = pngBytes(url);
    const file = `${OUT}/SHEET-sparks.${STILL_KIND}`;
    writeFileSync(at(file), bytes);
    facts.sheet = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    console.log(`spark-order still: ${file}`);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
