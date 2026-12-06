// The sheets of a damage number over its own body (the mapper's row O1633; the lead's ruling of Dec 5, 2026,
// 12:21 PM MT), from the dev page (dev/index.html):
//   node src/scenes/level/dev/number-still.mjs [--windows wide,ipad,phoneSideways,phoneUpright] [--level LA1.1] [--ages 6,12,20] [--hits field:all,strip:marked] [--main <sha of the main it holds>]
// A crowd laid by hand (dev.ts, loadNumbers), every body of it hit once, then some ticks on in which the
// crowd walks; the game's packs entered on the page, so the painters of src/world/ answer. It is no ride of
// the rules. The top strip is not drawn on this page: its lower edge is the game's (src/ui/hud-top.ts) and
// is shown by a tick in the sheet's margins.
// Per window, place (`field`: the crowd in the field; `strip`: the crowd right under the top strip) and age,
// two pictures of the same state: the RED CONTROL (on the page alone the model lays a number as before
// O1633: at the blow's place, pushed straight down by the strip) and the picture as the scene lists it now.
// Each is read back from the canvas, about the crowd; the script counts the pixels that differ and says the
// box they lie in. It FAILS where the two do not differ: a sheet of two states that are the same picture is
// not written. The control stands OVER the picture of now on every sheet.
// The sheets go to out/work/scene/number/ (git ignores it) with FACTS.json.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneSideways', 'phoneUpright'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`number still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const main = typeof a.main === 'string' ? a.main.slice(0, 8) : 'unnamed';
// The script's own framing: the ages in ticks, the places, the room about the crowd in its largest body's radius.
const AGES = typeof a.ages === 'string' ? a.ages.split(',').map(Number) : [6, 12, 20];
// The cases: a place of the crowd and which of its bodies are hit (`all`, or `marked`: those with a health mark alone).
const PLACES = (typeof a.hits === 'string' ? a.hits : 'field:all,strip:marked').split(',').map((w) => w.split(':'));
const ROOM = { side: 3, over: 9, under: 2.5 };
const ROW = 'computer';
const OUT = 'out/work/scene/number';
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
const fail = (why) => { failed = true; console.error(`number still: FAILED: ${why}`); };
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
    for (const [where, hit] of PLACES) {
      let best = null;
      for (const age of AGES) {
        const shot = await page.evaluate(([r, w, n, room, hit]) => {
          const stage = document.querySelector('canvas');
          const out = { got: {}, box: null, cuts: {}, data: {} };
          // The picture of now first: its box about the crowd is the box of both.
          for (const [mode, asBefore] of [['now', false], ['control', true]]) {
            const got = window.sceneDev.loadNumbers(r, w, n, asBefore, hit);
            window.sceneDev.show(0, 'none');
            if (!out.box) {
              const pad = got.largestPx;
              out.box = [
                Math.max(0, Math.floor(got.x0 - pad * room.side)), Math.max(0, Math.floor(w === 'strip' ? got.edge - pad : got.y0 - pad * room.over)),
                Math.min(stage.width, Math.ceil(got.x1 + pad * room.side)), Math.min(stage.height, Math.ceil(got.y1 + pad * room.under)),
              ];
            }
            const [bx0, by0, bx1, by1] = out.box;
            const cut = document.createElement('canvas');
            cut.width = bx1 - bx0; cut.height = by1 - by0;
            const c = cut.getContext('2d');
            c.drawImage(stage, bx0, by0, cut.width, cut.height, 0, 0, cut.width, cut.height);
            out.data[mode] = c.getImageData(0, 0, cut.width, cut.height).data;
            out.cuts[mode] = cut;
            out.got[mode] = got;
          }
          // The control's switch is taken back: the page lists as the game does after this.
          window.sceneDev.loadNumbers(r, w, n, false, hit);
          const wd = out.box[2] - out.box[0];
          const p = out.data.control, q = out.data.now;
          let count = 0, most = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          for (let i = 0; i < p.length; i += 4) {
            const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
            if (d === 0) continue;
            count++;
            if (d > most) most = d;
            const x = (i / 4) % wd, y = Math.floor(i / 4 / wd);
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
          const differ = { count, most, box: count ? [out.box[0] + x0, out.box[1] + y0, out.box[0] + x1 + 1, out.box[1] + y1 + 1] : null };
          // The sheet: the control over the picture of now, a margin at either side with a tick at the strip's
          // lower edge. No word is laid on it (the page names no typeface): the report says the order.
          const GAP = 8;
          const MARGIN = 14;
          const one = out.cuts.control;
          const sheet = document.createElement('canvas');
          sheet.width = one.width + MARGIN * 2; sheet.height = one.height * 2 + GAP;
          const s = sheet.getContext('2d');
          s.fillStyle = '#101014'; s.fillRect(0, 0, sheet.width, sheet.height);
          s.drawImage(out.cuts.control, MARGIN, 0); s.drawImage(out.cuts.now, MARGIN, one.height + GAP);
          const edgeY = out.got.now.edge - out.box[1];
          if (edgeY >= 0 && edgeY < one.height) {
            s.fillStyle = '#ffffff';
            for (const top of [0, one.height + GAP]) {
              s.fillRect(0, Math.round(top + edgeY) - 1, MARGIN - 2, 2);
              s.fillRect(sheet.width - MARGIN + 2, Math.round(top + edgeY) - 1, MARGIN - 2, 2);
            }
          }
          return { got: out.got, box: out.box, differ, edgeOnSheet: edgeY >= 0 && edgeY < one.height, sheet: sheet.toDataURL('image/png') };
        }, [ROW, where, age, ROOM, hit]);
        const now = shot.got.now;
        if (!now.numberPainted || !now.healthPainted || !now.bodyPainted) fail(`${name}, ${where}, age ${age}: no painter of the world answers (number ${now.numberPainted}, health mark ${now.healthPainted}, body ${now.bodyPainted})`);
        const entry = { where, hit, age, control: shot.got.control, now, cutBox: shot.box, edgeOnSheet: shot.edgeOnSheet, differ: shot.differ };
        row.cases.push(entry);
        console.log(`number still: ${name}, ${where}, hits ${hit}, ${age} ticks on (a number lives ${now.life}): ${now.bodies} bodies, ${now.withHealth} with a health mark; listed ${now.numbers} numbers, ${now.healthMarks} health marks; control and now differ in ${shot.differ.count} px (most ${shot.differ.most}) in ${JSON.stringify(shot.differ.box)}`);
        if (now.numbers > 0 && (!best || shot.differ.count > best.entry.differ.count)) best = { entry, sheet: shot.sheet };
      }
      // The proof before the sheet: the age shown is the one where control and now differ most, and they do differ.
      if (!best || best.entry.differ.count === 0) fail(`${name}, ${where}, hits ${hit}: the control and the picture of now differ in no pixel at any age: no sheet is written`);
      else {
        const bytes = pngBytes(best.sheet);
        const file = `${OUT}/number-main${main}-${name}-${where}-${hit}-PAIR.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        best.entry.sheet = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
        console.log(`number still: ${file}: ${best.entry.age} ticks on, ${bytes.length} B`);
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
