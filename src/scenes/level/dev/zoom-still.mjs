// The sheets of the field's zoom (Brandon's words of Dec 5, 2026, 11:53 AM MT: "we're too far zoomed out ...
// I'd like for the game to start more zoomed in and then slowly zoom out"; the lead's order of 12:39 PM MT),
// from the dev page (dev/index.html):
//   node src/scenes/level/dev/zoom-still.mjs [--windows wide,ipad,phoneSideways,phoneUpright] [--stops 5,120] [--zooms 0.67,0.75,0.83,1] [--seed 1] [--main <sha of the main it holds>]
// A ride of the real rules on the first level of the first land (the dev rider rides, ride.ts; the knight is
// kept alive by the contract's switch of a test), stopped at the clock's seconds asked. At each stop the SAME
// state is drawn with the view at each zoom (dev.ts, viewAt: the page's hand on the state's view for one
// picture, put back before the ride goes on, so no rule reads it): NOTHING OF THE GAME IS BUILT HERE. The
// crowd is the one the rules made at 1.00; a closer view shows a part of it. The dev page draws the field
// alone: no HUD stands on these pictures.
// Per window and stop: one sheet, the window whole at each zoom, made smaller (the script's own share), each
// under two bars that say its zoom and its scale (no word is drawn: the scene's folder holds no typeface). The
// pictures stand closest first, today's 1.00 last. And from the windows of --crops (the iPad and the upright
// phone): one sheet of the knight with the two regulars nearest him and the floor about them, at 0.75 beside
// 1.00, each at 100 percent of the device's pixels, from the first tick at or after the last stop at which
// two regulars stand near him.
// The pictures go to out/work/scene/zoom/ (git ignores it) with FACTS.json; each name leads with its letter.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';

// The kinds of the pictures, kept as words of their own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const WHOLE_KIND = 'jpeg';
const CROP_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneSideways', 'phoneUpright'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`zoom still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const main = typeof a.main === 'string' ? a.main.slice(0, 8) : 'unnamed';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
// The script's own framing (no number of the game but the zooms asked, which are the order's).
const STOPS = typeof a.stops === 'string' ? a.stops.split(',').map(Number) : [5, 120];
const ZOOMS = typeof a.zooms === 'string' ? a.zooms.split(',').map(Number) : [0.67, 0.75, 0.83, 1];
const CROPS = typeof a.crops === 'string' ? a.crops.split(',') : ['ipad', 'phoneUpright'];
const CROP_ZOOMS = [0.75, 1];
// The cap row a window's run is started with, the letter its files lead with.
const ROW_OF = { wide: 'computer', ipad: 'ipad', phoneSideways: 'phone', phoneUpright: 'phone' };
const LETTER_OF = { wide: 'A', ipad: 'B', phoneSideways: 'C', phoneUpright: 'D' };
const CROP_LETTER_OF = { wide: 'E', ipad: 'F', phoneSideways: 'G', phoneUpright: 'H' };
// A whole window on a sheet is made this share of its size; the quality of the whole sheets' packing.
const SMALLER = 0.5;
const QUALITY = 0.9;
// The crop: how near the second regular must stand (in L), the most steps ridden on to find it, the room about the three (in L).
const NEAR_L = 2.6;
const MOST_STEPS = 1800;
const ROOM_L = { side: 1.5, over: 1.9, under: 0.8 };
// The least the crop's box is across and down, in L (the knight, the two and a piece of floor about them).
const LEAST_L = { w: 5.2, h: 4.2 };
const OUT = 'out/work/scene/zoom';
const PAGE = '/src/scenes/level/dev/index.html';
const clockWord = (s) => `${Math.floor(s / 60)}m${String(Math.round(s % 60)).padStart(2, '0')}`;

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
const fail = (why) => { failed = true; console.error(`zoom still: FAILED: ${why}`); };
const facts = { level, main, seed, browser: version, drawing, zooms: ZOOMS, windows: [] };
const bytesOf = (dataUrl) => Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
const keep = (file, dataUrl) => {
  const bytes = bytesOf(dataUrl);
  writeFileSync(at(file), bytes);
  console.log(`zoom still: ${file}: ${bytes.length} B`);
  return { file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
};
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
    await page.evaluate(([r, s]) => window.sceneDev.startRun(r, s, window.sceneDev.composedHudShare(), true), [ROW_OF[name], seed]);
    const row = { window: name, width, height, capRow: ROW_OF[name], stops: [], crop: null };
    for (let i = 0; i < STOPS.length; i++) {
      const stop = STOPS[i];
      await page.evaluate((s) => window.sceneDev.rideTo('clock', s), stop);
      // A stop under a panel of the rules (a level-up, a chest) is ridden on to the first tick the field is clear.
      for (let n = 0; n < MOST_STEPS; n++) {
        const over = await page.evaluate(() => window.sceneDev.viewAt(1).overlay);
        await page.evaluate(() => window.sceneDev.viewBack());
        if (over === 'none') break;
        await page.evaluate(() => window.sceneDev.rideSteps(1));
      }
      const shot = await page.evaluate(([zooms, smaller, quality, kind, upright]) => {
        const stage = document.querySelector('canvas');
        const BAND = 40;
        const GAP = 8;
        const RULER_L = 4;
        const pw = Math.round(stage.width * smaller);
        const ph = Math.round(stage.height * smaller);
        const cols = upright ? zooms.length : Math.ceil(zooms.length / 2);
        const rows = Math.ceil(zooms.length / cols);
        const sheet = document.createElement('canvas');
        sheet.width = cols * pw + (cols - 1) * GAP; sheet.height = rows * (ph + BAND) + (rows - 1) * GAP;
        const s = sheet.getContext('2d');
        s.fillStyle = '#101014'; s.fillRect(0, 0, sheet.width, sheet.height);
        s.imageSmoothingQuality = 'high';
        const got = [];
        // The proof that the pictures differ: each picture's own pixels as it stands on the sheet, counted against the one before it.
        let before = null;
        const differ = [];
        zooms.forEach((z, i) => {
          const f = window.sceneDev.viewAt(z);
          window.sceneDev.show(1, 'none');
          const x = (i % cols) * (pw + GAP);
          const y = Math.floor(i / cols) * (ph + BAND + GAP);
          s.drawImage(stage, 0, 0, stage.width, stage.height, x, y + BAND, pw, ph);
          // No word on a sheet (the scene's folder holds no typeface: tests/scenes/level/standins.test.ts). The band
          // over each picture says it by two bars: the upper one is the zoom's share of the picture's width (the
          // whole width is today's 1.00), the lower one is a ruler of pieces 1 L long at the picture's own scale.
          s.fillStyle = '#f0e6c8';
          s.fillRect(x, y + 6, Math.round(pw * z), 10);
          const l = f.pxPerL * smaller;
          for (let k = 0; k < RULER_L; k++) { s.fillStyle = k % 2 ? '#6c6a78' : '#f0e6c8'; s.fillRect(Math.round(x + k * l), y + 24, Math.round(l), 10); }
          const now = s.getImageData(x, y + BAND, pw, ph).data;
          if (before) { let n = 0; for (let k = 0; k < now.length; k += 4) if (now[k] !== before[k] || now[k + 1] !== before[k + 1] || now[k + 2] !== before[k + 2]) n++; differ.push(n); }
          before = now;
          got.push({ zoom: z, pxPerL: f.pxPerL, viewW: f.viewW, viewH: f.viewH, live: f.live, shown: f.shown, tick: f.tick, clockS: f.clockS, zoomOfRules: f.zoomOfRules, overlay: f.overlay });
          window.sceneDev.viewBack();
        });
        return { got, differ, tile: pw * ph, sheet: sheet.toDataURL(`image/${kind}`, quality), size: [sheet.width, sheet.height] };
      }, [ZOOMS, SMALLER, QUALITY, WHOLE_KIND, height > width]);
      const first = shot.got[0];
      if (first.overlay !== 'none') fail(`${name}, stop ${stop} s: a panel of the rules still stands over the field (${first.overlay})`);
      if (first.zoomOfRules !== 1) console.log(`zoom still: ${name}, stop ${stop} s: the rules' own zoom is ${first.zoomOfRules} here (a ring): each picture is that times the zoom asked`);
      shot.differ.forEach((n, k) => { if (n === 0) fail(`${name}, stop ${stop} s: the picture at ${ZOOMS[k + 1]} is the picture at ${ZOOMS[k]}, pixel for pixel: the zoom was not drawn`); });
      console.log(`zoom still: ${name}, stop ${stop} s: PROVED to differ, each picture from the one before it: ${shot.differ.join(', ')} of ${shot.tile} px`);
      const file = `${OUT}/${LETTER_OF[name]}${i + 1}-zoom-${name}-${clockWord(first.clockS)}-main${main}.${WHOLE_KIND === 'jpeg' ? 'jpg' : WHOLE_KIND}`;
      const kept = keep(file, shot.sheet);
      console.log(`zoom still: ${name}, ${first.clockS.toFixed(2)} s (tick ${first.tick}): ${shot.got.map((g) => `${g.zoom.toFixed(2)}: ${g.pxPerL.toFixed(2)} px a L, ${g.shown} of ${g.live} bodies in view`).join('; ')}; the sheet ${shot.size.join(' by ')} px`);
      row.stops.push({ asked: stop, ...kept, size: shot.size, zooms: shot.got, differ: shot.differ, tilePx: shot.tile });
    }
    if (CROPS.includes(name)) {
      // On from the last stop to the first tick with two regulars near the knight and no panel up.
      let found = null;
      for (let n = 0; n < MOST_STEPS && !found; n++) {
        const f = await page.evaluate((z) => { const f = window.sceneDev.viewAt(z); window.sceneDev.viewBack(); return f; }, CROP_ZOOMS[0]);
        const two = f.near.slice(0, 2);
        // Both inside the closest view's picture with the room about them (the knight stands near its middle).
        const inView = (p) => Math.abs(p.dx) < f.viewW / 2 - ROOM_L.side - 1 && Math.abs(p.dy) < f.viewH / 2 - ROOM_L.over - 1;
        if (f.overlay === 'none' && two.length === 2 && Math.hypot(two[1].dx, two[1].dy) <= NEAR_L && two.every(inView)) found = { f, two };
        else await page.evaluate(() => window.sceneDev.rideSteps(1));
      }
      if (!found) fail(`${name}: no tick within ${MOST_STEPS} steps of the last stop had two regulars within ${NEAR_L} L of the knight: no crop`);
      else {
        // The box about the knight and the two, in L from the knight.
        const xs = [0, ...found.two.map((p) => p.dx)];
        const ys = [0, ...found.two.map((p) => p.dy)];
        const box = { x0: Math.min(...xs) - ROOM_L.side, x1: Math.max(...xs) + ROOM_L.side, y0: Math.min(...ys) - ROOM_L.over, y1: Math.max(...ys) + ROOM_L.under };
        const lackW = LEAST_L.w - (box.x1 - box.x0);
        const lackH = LEAST_L.h - (box.y1 - box.y0);
        if (lackW > 0) { box.x0 -= lackW / 2; box.x1 += lackW / 2; }
        if (lackH > 0) { box.y0 -= lackH / 2; box.y1 += lackH / 2; }
        const shot = await page.evaluate(([zooms, box, kind]) => {
          const stage = document.querySelector('canvas');
          const BAND = 40;
          const GAP = 12;
          const RULER_L = 3;
          const cuts = [];
          // The proof that the two differ: the whole picture at each zoom (the cuts are of two sizes), counted pixel by pixel.
          const whole = document.createElement('canvas');
          whole.width = stage.width; whole.height = stage.height;
          const w2 = whole.getContext('2d', { willReadFrequently: true });
          let before = null;
          const differ = [];
          for (const z of zooms) {
            const f = window.sceneDev.viewAt(z);
            window.sceneDev.show(1, 'none');
            w2.clearRect(0, 0, whole.width, whole.height);
            w2.drawImage(stage, 0, 0);
            const now = w2.getImageData(0, 0, whole.width, whole.height).data;
            if (before) { let n = 0; for (let k = 0; k < now.length; k += 4) if (now[k] !== before[k] || now[k + 1] !== before[k + 1] || now[k + 2] !== before[k + 2]) n++; differ.push(n); }
            before = now;
            const x0 = Math.max(0, Math.round(f.x + box.x0 * f.pxPerL)), x1 = Math.min(stage.width, Math.round(f.x + box.x1 * f.pxPerL));
            const y0 = Math.max(0, Math.round(f.y + box.y0 * f.pxPerL)), y1 = Math.min(stage.height, Math.round(f.y + box.y1 * f.pxPerL));
            const cut = document.createElement('canvas');
            cut.width = x1 - x0; cut.height = y1 - y0;
            cut.getContext('2d').drawImage(stage, x0, y0, cut.width, cut.height, 0, 0, cut.width, cut.height);
            cuts.push({ cut, zoom: z, pxPerL: f.pxPerL, box: [x0, y0, x1, y1], tick: f.tick, clockS: f.clockS });
            window.sceneDev.viewBack();
          }
          const sheet = document.createElement('canvas');
          sheet.width = cuts.reduce((w, c) => w + c.cut.width, 0) + GAP * (cuts.length - 1);
          sheet.height = Math.max(...cuts.map((c) => c.cut.height)) + BAND;
          const s = sheet.getContext('2d');
          s.fillStyle = '#101014'; s.fillRect(0, 0, sheet.width, sheet.height);
          let x = 0;
          for (const c of cuts) {
            s.drawImage(c.cut, x, BAND);
            // The same two bars as on a whole sheet: the zoom's share of the cut's width, and a ruler of pieces 1 L long.
            s.fillStyle = '#f0e6c8';
            s.fillRect(x, 6, Math.round(c.cut.width * c.zoom), 10);
            for (let k = 0; k < RULER_L; k++) { s.fillStyle = k % 2 ? '#6c6a78' : '#f0e6c8'; s.fillRect(Math.round(x + k * c.pxPerL), 24, Math.round(c.pxPerL), 10); }
            x += c.cut.width + GAP;
          }
          return { differ, wholePx: whole.width * whole.height, cuts: cuts.map(({ cut, ...rest }) => ({ ...rest, size: [cut.width, cut.height] })), sheet: sheet.toDataURL(`image/${kind}`), size: [sheet.width, sheet.height] };
        }, [CROP_ZOOMS, box, CROP_KIND]);
        shot.differ.forEach((n, k) => { if (n === 0) fail(`${name}, the crop: the picture at ${CROP_ZOOMS[k + 1]} is the picture at ${CROP_ZOOMS[k]}, pixel for pixel: the zoom was not drawn`); });
        console.log(`zoom still: ${name}, the crop: PROVED to differ, the whole picture at each zoom from the one before it: ${shot.differ.join(', ')} of ${shot.wholePx} px`);
        const file = `${OUT}/${CROP_LETTER_OF[name]}-zoom-crop-${name}-${CROP_ZOOMS.map((z) => z.toFixed(2).replace('.', '')).join('-beside-')}-${clockWord(shot.cuts[0].clockS)}-main${main}.${CROP_KIND}`;
        const kept = keep(file, shot.sheet);
        console.log(`zoom still: ${name}, the crop at ${shot.cuts[0].clockS.toFixed(2)} s (tick ${shot.cuts[0].tick}): ${shot.cuts.map((c) => `${c.zoom.toFixed(2)}: ${c.size.join(' by ')} px at ${c.pxPerL.toFixed(2)} px a L`).join('; ')}; the two regulars: ${found.two.map((p) => `${p.body} ${Math.hypot(p.dx, p.dy).toFixed(2)} L off`).join(', ')}`);
        row.crop = { ...kept, size: shot.size, boxL: box, cuts: shot.cuts, regulars: found.two, differ: shot.differ, wholePx: shot.wholePx };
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
