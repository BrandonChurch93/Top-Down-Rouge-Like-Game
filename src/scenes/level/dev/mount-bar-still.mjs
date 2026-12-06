// THE HEALTH BAR UNDER THE MOUNT: THE SHEET, NOTHING WIRED (the lead's ruling of Dec 5, 2026, 3:17 PM MT:
// "A SHEET FIRST, nothing wired: the bar both ways (over and under a pack that presses him), at full, half
// and a tenth of health, on the palest and the darkest floor of land 1, in the four windows at 100 percent
// and wide at 300; with the setting off as one cell. Then I rule").
//
// A ride of the real rules on the dev page (the knight kept alive: the contract's switch of a test), read at
// every tick of a stretch for the tick at which the most living bodies' rounds meet the bar's box (the pack
// that presses him). At that tick the page lays its hand on the state for one picture at a time (dev.ts,
// mountBarOf): the knight, every body and the view moved together onto another place of the level's ground,
// the knight's health set, the bar listed under the bodies or over them (model.ts, mountBarDev) or not at
// all. The two floors are MEASURED from the drawn ground, the bodies not listed: of a grid of places about
// the ride's own, the one whose ground about the bar is palest and the one whose is darkest.
//
// A sheet for each window: two rows (the palest floor, then the darkest; the row's own mean colour as a
// block at its left), seven cells a row: the setting off, then UNDER at full, half and a tenth, then OVER at
// full, half and a tenth. Over each cell, in bars (no letter is drawn): a sign of the cell (a body's block
// alone: off; the bar's line crossed by the block: under; the line across the block: over), the health
// asked in hundredths (pale), the fill's length READ BACK FROM THE DRAWN PICTURE in hundredths of the full
// cell's (red; an over cell), and how much of the bar's pixels is seen (amber; an under cell, of the over
// cell's of the same health). Every cell is PROVED to differ from the one before it; the script fails and
// writes no sheet where two are one.
//
//   node src/scenes/level/dev/mount-bar-still.mjs --main <sha> [--windows wide,ipad,phoneUpright,phoneSideways] [--seed 1] [--from 600] [--ticks 4800] [--stop <tick>]
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { ROOT, args, at, config } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';

const KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`mount bar still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const main = typeof a.main === 'string' ? a.main.slice(0, 8) : 'unnamed';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
// The script's own framing (no number of the game): the stretch searched, the grid of places tried for the
// floors (steps of so many L each way, the ride's own neighbourhood left out), the part's size in pixels,
// the larger sheet's times, the shares of health the order names.
const FROM_S = typeof a.from === 'string' ? Number(a.from) : 600;
const TICKS = typeof a.ticks === 'string' ? Number(a.ticks) : 4800;
const GRID = { step: 2.5, each: 6, leftOut: 2, clearL: 4 };
const PART = { w: 378, h: 318 };
const TIMES = 3;
const SHARES = [1, 1 / 2, 1 / 10];
const ROW_OF = { wide: 'computer', ipad: 'ipad', phoneSideways: 'phone', phoneUpright: 'phone' };
const LETTER_OF = { wide: 'A', ipad: 'B', phoneSideways: 'C', phoneUpright: 'D' };
const OUT = 'out/work/scene/mount-bar';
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
const fail = (why) => { failed = true; console.error(`mount bar still: FAILED: ${why}`); };
const facts = { level, main, seed, browser: version, drawing, windows: [] };
const keep = (file, dataUrl) => {
  const bytes = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
  writeFileSync(at(file), bytes);
  console.log(`mount bar still: ${file}: ${bytes.length} B`);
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
    // The numbers as the game shows them where no one chose (the setting's start is read by the page's door).
    const begin = () => page.evaluate(([r, s]) => {
      window.sceneDev.numbersOf('big_hits', false);
      window.sceneDev.startRun(r, s, window.sceneDev.composedHudShare(), true);
    }, [ROW_OF[name], seed]);
    const row = { window: name, width, height, capRow: ROW_OF[name], keptAlive: true };

    // The tick: the one of the stretch at which the most living bodies' rounds meet the bar's box.
    let stop = typeof a.stop === 'string' ? Number(a.stop) : null;
    if (stop === null) {
      await begin();
      const found = await page.evaluate(([from, ticks]) => {
        let r = window.sceneDev.rideTo('clock', from);
        let best = null;
        let read = 0;
        while ((r.end === 'reached' || r.end === 'stepCap') && read < ticks) {
          r = window.sceneDev.rideSteps(1);
          read++;
          const m = window.sceneDev.mountBarOf(null, null);
          window.sceneDev.mountBarBack();
          if (m.overlay === 'none' && m.bar && (!best || m.pressing > best.pressing)) best = { tick: m.tick, clockS: m.clockS, pressing: m.pressing, live: m.live };
        }
        return { end: r.end, read, best };
      }, [FROM_S, TICKS]);
      row.search = found;
      console.log(`mount bar still: ${name}: ${found.read} ticks read from ${FROM_S} s (the ride's end: ${found.end}); the pick ${JSON.stringify(found.best)}`);
      if (!found.best) { fail(`${name}: no tick of the stretch has the bar and no panel up`); await context.close(); continue; }
      stop = found.best.tick;
    }
    await begin();
    const hz = await page.evaluate(() => { const r = window.sceneDev.rideTo('clock', 0); void r; const m = window.sceneDev.mountBarOf(null, null); window.sceneDev.mountBarBack(); return m.tick / m.clockS; }).catch(() => 0);
    // The ride's own count of ticks in a second, read from the page (a tick and its clock); 0 at the first tick.
    const at0 = await page.evaluate(([tick]) => {
      let r = window.sceneDev.rideSteps(1);
      const m0 = window.sceneDev.mountBarOf(null, null);
      window.sceneDev.mountBarBack();
      const perS = m0.tick / m0.clockS;
      r = window.sceneDev.rideTo('clock', (tick - 0.5) / perS);
      const m = window.sceneDev.mountBarOf(null, null);
      window.sceneDev.mountBarBack();
      return { end: r.end, ...m };
    }, [stop]);
    void hz;
    if (at0.tick !== stop) fail(`${name}: stopped at the tick ${at0.tick}, the pick is ${stop}`);
    if (at0.overlay !== 'none') fail(`${name}: a panel of the rules stands over the field (${at0.overlay})`);
    if (!at0.bar) { fail(`${name}: the pack held has no health mark: no bar is laid`); await context.close(); continue; }
    row.tick = at0.tick; row.clockS = at0.clockS; row.pressing = at0.pressing; row.live = at0.live; row.pxPerL = at0.pxPerL; row.radiusL = at0.radiusL; row.barPx = at0.bar;
    console.log(`mount bar still: ${name}: tick ${at0.tick} (${at0.clockS.toFixed(2)} s), ${at0.pressing} bodies' rounds meet the bar's box, ${at0.live} alive; the bar's painter is called with the radius ${at0.radiusL.toFixed(4)} L; its box ${(at0.bar[2] - at0.bar[0]).toFixed(1)} by ${(at0.bar[3] - at0.bar[1]).toFixed(1)} px at ${at0.pxPerL.toFixed(2)} px a L`);

    // The floors and the cells, all on the page: the pictures stay there, the facts come back.
    const made = await page.evaluate(([GRID, SHARES, PART, TIMES, kind]) => {
      const stage = document.querySelector('canvas');
      const W = stage.width, H = stage.height;
      const cut = () => {
        window.sceneDev.show(1, 'none');
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        c.getContext('2d', { willReadFrequently: true }).drawImage(stage, 0, 0);
        return c;
      };
      // The floors: the drawn ground about the bar, the bodies not listed and no bar, at each place of the grid.
      const places = [];
      for (let i = -GRID.each; i <= GRID.each; i++) for (let j = -GRID.each; j <= GRID.each; j++) {
        if (Math.abs(i) < GRID.leftOut && Math.abs(j) < GRID.leftOut) continue;
        const dx = i * GRID.step, dy = j * GRID.step;
        const m = window.sceneDev.mountBarOf(null, null, dx, dy, false);
        if (!m.inside || !m.bar || m.nearL < GRID.clearL) continue;
        const [x0, y0, x1, y1] = m.bar.map(Math.round);
        const tall = y1 - y0;
        const bx = Math.max(0, x0 - tall), by = Math.max(0, y0 - tall), bw = Math.min(W, x1 + tall) - bx, bh = Math.min(H, y1 + tall) - by;
        const d = cut().getContext('2d').getImageData(bx, by, bw, bh).data;
        let r = 0, g = 0, b = 0;
        for (let k = 0; k < d.length; k += 4) { r += d[k]; g += d[k + 1]; b += d[k + 2]; }
        const n = d.length / 4;
        r /= n; g /= n; b /= n;
        places.push({ dx, dy, r, g, b, light: 0.2126 * r + 0.7152 * g + 0.0722 * b });
      }
      if (places.length < 2) return { error: `only ${places.length} places of the grid lie on the map's legal ground` };
      const palest = places.reduce((p, q) => (q.light > p.light ? q : p));
      const darkest = places.reduce((p, q) => (q.light < p.light ? q : p));
      const rows = [];
      for (const floor of [palest, darkest]) {
        const cells = [];
        const lay = (way, share) => {
          const m = window.sceneDev.mountBarOf(way, share, floor.dx, floor.dy, true);
          cells.push({ way, share, m, cut: cut() });
        };
        lay(null, 1);
        for (const way of ['under', 'over']) for (const share of SHARES) lay(way, share);
        rows.push({ floor, cells });
      }
      window.sceneDev.mountBarBack();
      // The part: about the knight's place.
      const m0 = rows[0].cells[0].m;
      const partBox = (w, h) => {
        const x0 = Math.round(Math.min(Math.max(0, m0.x - w / 2), W - w));
        const y0 = Math.round(Math.min(Math.max(0, m0.y - h / 2), H - h));
        return [x0, y0, w, h];
      };
      const data = (c, box) => c.cut.getContext('2d').getImageData(box[0], box[1], box[2], box[3]).data;
      const whole = [0, 0, W, H];
      const readings = rows.map((row) => {
        const off = data(row.cells[0], whole);
        const out = [];
        let fullRun = 0;
        const overOf = {};
        for (const c of row.cells) if (c.way === 'over') overOf[c.share] = data(c, whole);
        row.cells.forEach((c, i) => {
          const d = data(c, whole);
          // Against the cell before it, in the whole window.
          let differ = -1;
          if (i > 0) {
            const p = data(row.cells[i - 1], whole);
            differ = 0;
            for (let k = 0; k < d.length; k += 4) if (p[k] !== d[k] || p[k + 1] !== d[k + 1] || p[k + 2] !== d[k + 2]) differ++;
          }
          // The bar as DRAWN: the pixels that are not the off cell's, and the box about them.
          let n = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
          for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const k = (y * W + x) * 4;
            if (off[k] === d[k] && off[k + 1] === d[k + 1] && off[k + 2] === d[k + 2]) continue;
            n++;
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
          const r = { way: c.way, share: c.share, differ, drawnPx: n, drawnBox: n ? [x0, y0, x1 + 1, y1 + 1] : null, factsBox: c.m.bar, pressing: c.m.pressing };
          if (c.way === 'over' && n) {
            // The fill: the longest run of the fill's red on the row through the middle of the drawn box.
            const y = Math.floor((y0 + y1) / 2);
            let run = 0, best = 0, from = -1, bestFrom = -1;
            for (let x = x0; x <= x1 + 1; x++) {
              const k = (y * W + x) * 4;
              const red = x <= x1 && d[k] > 120 && d[k] >= 2 * d[k + 1] && d[k] >= 2 * d[k + 2];
              if (red) { if (run === 0) from = x; run++; if (run > best) { best = run; bestFrom = from; } } else run = 0;
            }
            r.fillPx = best; r.fillFrom = bestFrom;
            if (c.share === 1) fullRun = best;
            r.fillOfFull = fullRun > 0 ? best / fullRun : 0;
          }
          if (c.way === 'under') {
            // How much of the bar is seen: of the pixels the over cell of the same health draws, the ones this cell shows alike.
            const o = overOf[c.share];
            let of = 0, seen = 0;
            for (let k = 0; k < d.length; k += 4) {
              if (off[k] === o[k] && off[k + 1] === o[k + 1] && off[k + 2] === o[k + 2]) continue;
              of++;
              if (d[k] === o[k] && d[k + 1] === o[k + 1] && d[k + 2] === o[k + 2]) seen++;
            }
            r.cleanOfOver = of > 0 ? seen / of : 0;
            // SHOWN: this cell's pixels that are not the off cell's, of the over cell's count (a body's shadow over the bar dims it and still shows it).
            r.seenOfOver = of > 0 ? Math.min(1, n / of) : 0;
          }
          out.push(r);
        });
        // The under cells' reading needs the over cells', laid after them: both are in hand here.
        return out;
      });
      // The two rows against each other: the off cells.
      let floorsDiffer = 0;
      {
        const p = data(rows[0].cells[0], whole), q = data(rows[1].cells[0], whole);
        for (let k = 0; k < p.length; k += 4) if (p[k] !== q[k] || p[k + 1] !== q[k + 1] || p[k + 2] !== q[k + 2]) floorsDiffer++;
      }
      const SEG = [[1, 1, 1, 0, 1, 1, 1], [0, 0, 1, 0, 0, 1, 0], [1, 0, 1, 1, 1, 0, 1], [1, 0, 1, 1, 0, 1, 1], [0, 1, 1, 1, 0, 1, 0], [1, 1, 0, 1, 0, 1, 1], [1, 1, 0, 1, 1, 1, 1], [1, 0, 1, 0, 0, 1, 0], [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 0, 1, 1]];
      const sheet = (times) => {
        const pw = PART.w / times, ph = PART.h / times;
        const box = partBox(pw, ph);
        const BAND = 40, GAP = 14, LEFT = 40;
        const cols = rows[0].cells.length;
        const out = document.createElement('canvas');
        out.width = LEFT + cols * (PART.w + GAP); out.height = rows.length * (PART.h + BAND + GAP);
        const s = out.getContext('2d');
        s.imageSmoothingEnabled = false;
        s.fillStyle = '#101014'; s.fillRect(0, 0, out.width, out.height);
        const count = (n, x, y, tall, colour) => {
          const t = Math.max(2, Math.round(tall / 8));
          const wd = Math.round(tall / 2);
          s.fillStyle = colour;
          for (const ch of String(n)) {
            const on = SEG[Number(ch)];
            const half = Math.round(tall / 2);
            if (on[0]) s.fillRect(x, y, wd, t);
            if (on[1]) s.fillRect(x, y, t, half);
            if (on[2]) s.fillRect(x + wd - t, y, t, half);
            if (on[3]) s.fillRect(x, y + half - Math.round(t / 2), wd, t);
            if (on[4]) s.fillRect(x, y + half, t, tall - half);
            if (on[5]) s.fillRect(x + wd - t, y + half, t, tall - half);
            if (on[6]) s.fillRect(x, y + tall - t, wd, t);
            x += wd + t * 2;
          }
          return x;
        };
        rows.forEach((row, ri) => {
          const top = ri * (PART.h + BAND + GAP);
          const f = row.floor;
          s.fillStyle = `rgb(${Math.round(f.r)}, ${Math.round(f.g)}, ${Math.round(f.b)})`;
          s.fillRect(6, top + BAND, LEFT - 12, PART.h);
          row.cells.forEach((c, ci) => {
            const x = LEFT + ci * (PART.w + GAP);
            s.drawImage(c.cut, box[0], box[1], pw, ph, x, top + BAND, PART.w, PART.h);
            // The sign: a body's block; the bar's line behind it (under) or across it (over).
            const line = () => { s.fillStyle = '#e04040'; s.fillRect(x, top + 18, 44, 6); };
            const block = () => { s.fillStyle = '#8a8a96'; s.fillRect(x + 12, top + 8, 20, 26); };
            if (c.way === 'under') { line(); block(); } else if (c.way === 'over') { block(); line(); } else block();
            let cx = x + 60;
            if (c.way !== null) cx = count(Math.round(c.share * 100), cx, top + 8, 24, '#f0e6c8') + 20;
            const r = readings[ri][ci];
            if (c.way === 'over') count(Math.round(r.fillOfFull * 100), cx, top + 8, 24, '#e04040');
            if (c.way === 'under') count(Math.round(r.seenOfOver * 100), cx, top + 8, 24, '#e8a020');
          });
        });
        return { box, size: [out.width, out.height], url: out.toDataURL(`image/${kind}`) };
      };
      return {
        places: places.length, palest, darkest, floorsDiffer, readings,
        one: sheet(1), three: sheet(TIMES),
      };
    }, [GRID, SHARES, PART, TIMES, KIND]);
    if (made.error) { fail(`${name}: ${made.error}`); await context.close(); continue; }
    row.places = made.places; row.palest = made.palest; row.darkest = made.darkest; row.floorsDiffer = made.floorsDiffer; row.readings = made.readings;
    console.log(`mount bar still: ${name}: ${made.places} places of the ground read; the palest (${made.palest.dx}, ${made.palest.dy}) L from the ride's place, light ${made.palest.light.toFixed(1)} of 255; the darkest (${made.darkest.dx}, ${made.darkest.dy}), light ${made.darkest.light.toFixed(1)}; their off cells differ in ${made.floorsDiffer} px`);
    let same = made.floorsDiffer === 0;
    if (same) fail(`${name}: the two floors' pictures are one`);
    made.readings.forEach((cells, ri) => {
      const which = ri === 0 ? 'palest' : 'darkest';
      for (const r of cells) {
        if (r.differ === 0) { same = true; fail(`${name}, ${which}: the cell ${r.way} at ${r.share} is the cell before it, pixel for pixel`); }
        if (r.way !== null && r.drawnPx === 0) { same = true; fail(`${name}, ${which}: the cell ${r.way} at ${r.share} draws nothing the off cell does not`); }
      }
      console.log(`mount bar still: ${name}, ${which}: PROVED to differ, each cell from the one before it, in the whole window: ${cells.slice(1).map((r) => r.differ).join(', ')} px; ${cells[0].pressing} bodies' rounds meet the bar's box`);
      console.log(`mount bar still: ${name}, ${which}: read back from the drawn picture: over: ${cells.filter((r) => r.way === 'over').map((r) => `at ${r.share}: ${r.drawnPx} px drawn in the box ${r.drawnBox ? `${r.drawnBox[2] - r.drawnBox[0]} by ${r.drawnBox[3] - r.drawnBox[1]}` : 'none'} px, the fill ${r.fillPx} px from x ${r.fillFrom} (${(r.fillOfFull * 100).toFixed(1)} of 100 of the full cell's)`).join('; ')}; under: ${cells.filter((r) => r.way === 'under').map((r) => `at ${r.share}: ${(r.seenOfOver * 100).toFixed(1)} of 100 of the bar's pixels shown (${r.drawnPx} px that are not the off cell's), ${(r.cleanOfOver * 100).toFixed(1)} of 100 as the over cell paints them`).join('; ')}`);
    });
    if (!same || a['keep-refused']) {
      // A sheet the proof refused is kept only where it is asked for, for the builder's own eye, and its name says so.
      const stem = `${OUT}/${same ? 'REFUSED-' : ''}${LETTER_OF[name]}-mountbar-main${main}-${name}-tick${row.tick}`;
      row.sheets = [{ times: 1, box: made.one.box, size: made.one.size, ...keep(`${stem}-at100.${KIND}`, made.one.url) }];
      if (name === 'wide') row.sheets.push({ times: TIMES, box: made.three.box, size: made.three.size, ...keep(`${stem}-at${TIMES * 100}.${KIND}`, made.three.url) });
    }
    if (outside.length) fail(`${name}: the page asked for an outside address: ${outside.join(', ')}`);
    if (errors.length) fail(`${name}: the page gave errors: ${errors.join(' | ')}`);
    facts.windows.push(row);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS-${names.join('-')}.json`), JSON.stringify(facts, null, 1));
} catch (e) {
  fail(String(e && e.stack ? e.stack : e));
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
