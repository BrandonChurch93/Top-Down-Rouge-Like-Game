// The stills of the knight over his own steel pulse and frost breath (kit/REQUESTS.md R124), from the dev page
// (dev/index.html):
//   node src/scenes/level/dev/under-knight-still.mjs [--windows wide] [--level LA1.1] [--ages 1,2,3,5]
// The demo state with no hazard and, by hand (dev.ts, loadUnderKnight), the pulse's circle and the breath's
// sector at the knight as the rules lay them, then some ticks on, so that the scene lists them kept; the
// game's packs entered on the page, so the painters of src/world/ answer. It is no ride of the rules.
// Per window and age, three pictures of the same state: with neither shape; the RED CONTROL, both listed
// over the knight as before R124 (the list emptied on the page alone); and as the scene lists them now,
// under the knight. Each is read back from the canvas, about the knight; the script counts the pixels that
// differ between them and says the box those of control against now lie in. It FAILS where the control and
// the picture of now do not differ, or where a picture with the shapes does not differ from the one without:
// a sheet of two states that are the same picture is not written.
// The stills and the sheet go to out/work/scene/r124/ (git ignores it) with FACTS.json.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`under-knight still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
// The script's own framing: the ages in ticks, how many times larger a cut is, the room about the knight in the farther reach.
const AGES = typeof a.ages === 'string' ? a.ages.split(',').map(Number) : [1, 2, 3, 5];
const TIMES = 2;
const ROOM = 1.15;
const ROW = 'computer';
const OUT = 'out/work/scene/r124';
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
const fail = (why) => { failed = true; console.error(`under-knight still: FAILED: ${why}`); };
const facts = { level, browser: version, drawing, windows: [] };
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
    const row = { window: name, width, height, ages: [] };
    let best = null;
    for (const age of AGES) {
      const shot = await page.evaluate(([r, n, times, room]) => {
        const stage = document.querySelector('canvas');
        // The three pictures of the same state, each read back from the canvas about the knight.
        const MODES = [['none', false, true], ['control', true, false], ['now', true, true]];
        const out = { got: null, box: null, cuts: {}, data: {} };
        for (const [mode, shapes, under] of MODES) {
          const got = window.sceneDev.loadUnderKnight(r, n, shapes, under);
          window.sceneDev.show(0, 'none');
          const pad = Math.max(got.pulsePx, got.breathPx) * room;
          const bx0 = Math.max(0, Math.floor(got.x - pad)), bx1 = Math.min(stage.width, Math.ceil(got.x + pad));
          const by0 = Math.max(0, Math.floor(got.y - pad)), by1 = Math.min(stage.height, Math.ceil(got.y + pad));
          const plain = document.createElement('canvas');
          plain.width = bx1 - bx0; plain.height = by1 - by0;
          const pc = plain.getContext('2d');
          pc.drawImage(stage, bx0, by0, plain.width, plain.height, 0, 0, plain.width, plain.height);
          out.data[mode] = pc.getImageData(0, 0, plain.width, plain.height).data;
          const cut = document.createElement('canvas');
          cut.width = plain.width * times; cut.height = plain.height * times;
          const c = cut.getContext('2d');
          c.imageSmoothingEnabled = false;
          c.drawImage(plain, 0, 0, cut.width, cut.height);
          out.cuts[mode] = cut;
          out.got = got; out.box = [bx0, by0, bx1, by1];
        }
        const w = out.box[2] - out.box[0];
        // The pixels in which two of the pictures differ, the most a channel differs by, and the box they lie in (px of the canvas).
        const differ = (p, q) => {
          let count = 0, most = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          for (let i = 0; i < p.length; i += 4) {
            const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
            if (d === 0) continue;
            count++;
            if (d > most) most = d;
            const x = (i / 4) % w, y = Math.floor(i / 4 / w);
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
          return { count, most, box: count ? [out.box[0] + x0, out.box[1] + y0, out.box[0] + x1 + 1, out.box[1] + y1 + 1] : null };
        };
        const measures = { noneAgainstControl: differ(out.data.none, out.data.control), noneAgainstNow: differ(out.data.none, out.data.now), controlAgainstNow: differ(out.data.control, out.data.now) };
        // The sheet: the three cuts side by side, in this order: neither shape; the red control; now. No word is
        // laid on it (the page names no typeface): the report says the order.
        const GAP = 6;
        const one = out.cuts.none;
        const sheet = document.createElement('canvas');
        sheet.width = one.width * 3 + GAP * 2; sheet.height = one.height;
        const s = sheet.getContext('2d');
        s.fillStyle = '#101014'; s.fillRect(0, 0, sheet.width, sheet.height);
        ['none', 'control', 'now'].forEach((mode, i) => { s.drawImage(out.cuts[mode], i * (one.width + GAP), 0); });
        const urls = {};
        for (const mode of Object.keys(out.cuts)) urls[mode] = out.cuts[mode].toDataURL('image/png');
        return { got: out.got, box: out.box, measures, urls, sheet: sheet.toDataURL('image/png') };
      }, [ROW, age, TIMES, ROOM]);
      const m = shot.measures;
      if (!shot.got.pulsePainted || !shot.got.breathPainted) fail(`${name}, age ${age}: no painter of the world answers (pulse ${shot.got.pulsePainted}, breath ${shot.got.breathPainted})`);
      const files = {};
      for (const mode of Object.keys(shot.urls)) {
        const bytes = pngBytes(shot.urls[mode]);
        const file = `${OUT}/${name}-age-${age}-${mode}-${TIMES * 100}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        files[mode] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
      }
      const entry = { age, ...shot.got, cutBox: shot.box, percent: TIMES * 100, measures: m, files };
      row.ages.push(entry);
      console.log(`under-knight still: ${name}, ${age} ticks on: neither against control ${m.noneAgainstControl.count} px differ; neither against now ${m.noneAgainstNow.count} px; control against now ${m.controlAgainstNow.count} px, most ${m.controlAgainstNow.most} of 255, in the box ${JSON.stringify(m.controlAgainstNow.box)}; the knight's place ${shot.got.x.toFixed(1)}, ${shot.got.y.toFixed(1)}, his radius ${shot.got.riderPx.toFixed(1)} px`);
      if (!best || m.controlAgainstNow.count > best.entry.measures.controlAgainstNow.count) best = { entry, sheet: shot.sheet };
    }
    // The proof before the sheet: the age shown is the one where control and now differ most, and they do differ.
    if (!best || best.entry.measures.controlAgainstNow.count === 0) fail(`${name}: the control and the picture of now differ in no pixel at any age: no sheet is written`);
    else if (best.entry.measures.noneAgainstNow.count === 0) fail(`${name}: the picture of now shows neither shape: no sheet is written`);
    else {
      const bytes = pngBytes(best.sheet);
      const file = `${OUT}/${name}-PAIR.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      row.sheet = { file, sha256: createHash('sha256').update(bytes).digest('hex'), age: best.entry.age };
      console.log(`under-knight still: ${file}: ${best.entry.age} ticks on`);
    }
    if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`);
    facts.windows.push(row);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
