// The stills of the frost breath laid from the mount's muzzle, and of the frost on the horse (kit/REQUESTS.md
// R112, R122 and R120), from the dev page (dev/index.html):
//   node src/scenes/level/dev/breath-still.mjs [--windows wide] [--level LA1.1] [--ages 1,2,3] [--stages 1,3] [--main <sha of the main it holds>]
// The demo state with no hazard and, by hand (dev.ts, loadBreath), the breath's sector at the knight as the
// rules lay it, then some ticks on; the game's packs entered on the page, so the painters of src/world/
// answer. It is no ride of the rules. (At 0 ticks on the door lists no breath: the rules' list is emptied by hand and the scene keeps a shape from the tick after.)
// Per window, stage, facing and age, two pictures of the same state: the RED CONTROL (on the page alone the
// breath names no muzzle and the knight's item says no line: the picture before R112 and R120) and the
// picture as the scene lists it now. Each is read back from the canvas, about the knight; the script counts
// the pixels that differ and says the box they lie in. It FAILS where the two do not differ: a sheet of two
// states that are the same picture is not written.
// The stills and the sheets go to out/work/scene/breath/ (git ignores it) with FACTS.json.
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
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`breath still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const main = typeof a.main === 'string' ? a.main.slice(0, 8) : 'unnamed';
// The script's own framing: the ages in ticks, the stages of the line, how many times larger a cut is, the room about the knight in the breath's reach.
const AGES = typeof a.ages === 'string' ? a.ages.split(',').map(Number) : [1, 2, 3];
const STAGES = typeof a.stages === 'string' ? a.stages.split(',').map(Number) : [1, 3];
const FACINGS = [1, -1];
const TIMES = 2;
const ROOM = 1.25;
const ROW = 'computer';
const OUT = 'out/work/scene/breath';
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
const fail = (why) => { failed = true; console.error(`breath still: FAILED: ${why}`); };
const facts = { level, main, browser: version, drawing, windows: [] };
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
    const row = { window: name, width, height, cases: [] };
    for (const stage of STAGES) for (const facing of FACINGS) {
      let best = null;
      for (const age of AGES) {
        const shot = await page.evaluate(([r, n, st, f, times, room]) => {
          const stage = document.querySelector('canvas');
          const out = { got: {}, box: null, cuts: {}, data: {} };
          for (const [mode, muzzle] of [['control', false], ['now', true]]) {
            const got = window.sceneDev.loadBreath(r, n, st, f, muzzle);
            window.sceneDev.show(0, 'none');
            const pad = got.breathPx * room;
            const bx0 = Math.max(0, Math.floor(got.x - pad)), bx1 = Math.min(stage.width, Math.ceil(got.x + pad));
            const by0 = Math.max(0, Math.floor(got.y - pad * 0.6)), by1 = Math.min(stage.height, Math.ceil(got.y + pad * 0.6));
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
            out.got[mode] = got; out.box = [bx0, by0, bx1, by1];
          }
          const w = out.box[2] - out.box[0];
          const p = out.data.control, q = out.data.now;
          let count = 0, most = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          for (let i = 0; i < p.length; i += 4) {
            const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
            if (d === 0) continue;
            count++;
            if (d > most) most = d;
            const x = (i / 4) % w, y = Math.floor(i / 4 / w);
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
          const differ = { count, most, box: count ? [out.box[0] + x0, out.box[1] + y0, out.box[0] + x1 + 1, out.box[1] + y1 + 1] : null };
          // The sheet: the control over the picture of now. No word is laid on it (the page names no typeface): the report says the order.
          const GAP = 6;
          const one = out.cuts.control;
          const sheet = document.createElement('canvas');
          sheet.width = one.width; sheet.height = one.height * 2 + GAP;
          const s = sheet.getContext('2d');
          s.fillStyle = '#101014'; s.fillRect(0, 0, sheet.width, sheet.height);
          s.drawImage(out.cuts.control, 0, 0); s.drawImage(out.cuts.now, 0, one.height + GAP);
          return { got: out.got, box: out.box, differ, sheet: sheet.toDataURL('image/png') };
        }, [ROW, age, stage, facing, TIMES, ROOM]);
        const now = shot.got.now;
        if (!now.breathPainted || !now.knightPainted) fail(`${name}, stage ${stage}, facing ${facing}, age ${age}: no painter of the world answers (breath ${now.breathPainted}, knight ${now.knightPainted})`);
        const entry = { stage, facing, age, control: shot.got.control, now, cutBox: shot.box, percent: TIMES * 100, differ: shot.differ };
        row.cases.push(entry);
        console.log(`breath still: ${name}, stage ${stage}, facing ${facing}, ${age} ticks on: listed ${now.listed}; look "${now.look}" (control "${shot.got.control.look}"); the muzzle from the breath's point ${now.dx.toFixed(4)}, ${now.dy.toFixed(4)} L (control ${shot.got.control.dx}, ${shot.got.control.dy}); control against now ${shot.differ.count} px differ, most ${shot.differ.most}, box ${JSON.stringify(shot.differ.box)}`);
        if (now.listed && (!best || shot.differ.count > best.entry.differ.count)) best = { entry, sheet: shot.sheet };
      }
      // The proof before the sheet: the age shown is the one where control and now differ most, and they do differ.
      if (!best || best.entry.differ.count === 0) fail(`${name}, stage ${stage}, facing ${facing}: the control and the picture of now differ in no pixel at any age: no sheet is written`);
      else {
        const bytes = pngBytes(best.sheet);
        const file = `${OUT}/breath-main${main}-${name}-stage${stage}-${facing > 0 ? 'right' : 'left'}-PAIR.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        best.entry.sheet = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
        console.log(`breath still: ${file}: ${best.entry.age} ticks on, ${bytes.length} B`);
      }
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
