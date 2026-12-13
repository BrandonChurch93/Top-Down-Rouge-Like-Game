// The sheets of the numbers' stack (the lead's ruling of Dec 5, 2026, 2:55 PM MT: "THE SHEET: as built beside
// the cure at the same tick of the same ride, in a crowd of 100 or more in view, once with the setting all and
// once with big_hits ..., iPad and upright phone at 100 percent; say on it how many numbers stood in view and
// how many the cap let go"; and of 3:13 PM MT: "and off as one cell so that the eye sees a field with none"),
// from the dev page (dev/index.html):
//   node src/scenes/level/dev/number-stack-still.mjs [--windows ipad,phoneUpright] [--level LA1.1] [--seed 1] [--from 240] [--crowd 100] [--stop-all <seconds>] [--stop-big <seconds>] [--row] [--main <sha of the main it holds>]
// A ride of the real rules on the first level of the first land (the dev rider rides, ride.ts; the knight is
// kept alive by the contract's switch of a test). The rules read nothing of the scene, so every ride of one
// seed is the same ride: the script rides it once per cell and stops each at the SAME TICK (it fails where the
// ticks differ). A sheet's tick is found by a ride of its own, unstacked, under the sheet's word, read at every
// tick from --from on: the tick at which the most pairs of numbers meet in the view while as many bodies as
// --crowd stand in it (--stop-all and --stop-big name the second outright).
// The cells: `all` as built (dev.ts, numbersOf: the page's RED CONTROL, every number at its own place) and
// stacked; `big_hits` as built and stacked; `off`. Per window two sheets of whole windows at 100 percent of the
// device's pixels (all: as built, the cure; big_hits: as built, the cure, off) and two of a part of the window
// where the most numbers met, at 100 percent too. The script PROVES the cells of a sheet differ, pixel for
// pixel, before it writes the sheet, and fails where they do not.
// No word is drawn (the scene's folder holds no typeface: tests/scenes/level/standins.test.ts). Over each cell
// three counts stand in digits made of bars: pale, the numbers in the view; amber, the pairs of them that
// meet; red, the numbers the cap let go since the ride's start. The top strip is not drawn on this page: its
// lower edge is the game's (src/ui/hud-top.ts) and is shown by a tick in the gap at each cell's left.
// The pictures go to out/work/scene/number-stack/ (git ignores it) with FACTS-<windows>.json.
// --row (the lead's ruling of Dec 12, 2026, 8:04 PM MT: "ONE pair of stills of the sideways phone at true
// size, before and after, the same moment of the same ride"): a sheet's tick is found on the STACKED ride
// instead: the first tick at which the most numbers of the view stand by ONE body (Effect.anchor). That
// ride differs from head to head, so the pair is made by two runs: the head before with --row alone, the
// head after with --row and the stop the first run wrote (FACTS, stops). The count stands in the FACTS of
// each cell (byOneBody) and in the file's name (-row-main<sha>), so that neither run writes over the other.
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
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['ipad', 'phoneUpright'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`number stack still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const main = typeof a.main === 'string' ? a.main.slice(0, 8) : 'unnamed';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
// The script's own framing (no number of the game): the first second searched, the crowd the order asks for,
// the most steps searched, the quality of the whole sheets' packing, the part's size in pixels.
const FROM_S = typeof a.from === 'string' ? Number(a.from) : 240;
// --evolve <seconds>: THE PAGE'S HAND, said on the sheet's name: at that second of every ride of this script
// the knight's first base weapon is given the form `evolved` (dev.ts, evolveHeld; the lead's ruling of Dec
// 5, 2026, 4:26 PM MT: the proof under big_hits "with an evolved weapon in the hand"). --only <sheet>: one
// sheet alone.
const EVOLVE_S = typeof a.evolve === 'string' ? Number(a.evolve) : null;
const ONLY = typeof a.only === 'string' ? a.only : null;
const ROW = Boolean(a.row);
// The most numbers of a list that stand by one body (dev.ts, numbersNow: list, anchor; -1 stands by none).
const byOneBody = (list) => {
  const by = new Map();
  let most = 0;
  for (const n of list) {
    if (n.anchor < 0) continue;
    const c = (by.get(n.anchor) ?? 0) + 1;
    by.set(n.anchor, c);
    if (c > most) most = c;
  }
  return most;
};
const CROWD = typeof a.crowd === 'string' ? Number(a.crowd) : 100;
const MOST_STEPS = 60000;
const QUALITY = 0.92;
const PART = { w: 760, h: 620 };
const ROW_OF = { wide: 'computer', ipad: 'ipad', phoneSideways: 'phone', phoneUpright: 'phone' };
const LETTER_OF = { wide: 'A', ipad: 'B', phoneSideways: 'C', phoneUpright: 'D' };
// The words of the setting (game-plan/GAME-PLAN-settings.md l.38) and the cells in their order on the sheets.
const CELLS = [
  { key: 'all-asbuilt', word: 'all', unstacked: true }, { key: 'all-cure', word: 'all', unstacked: false },
  { key: 'big-asbuilt', word: 'big_hits', unstacked: true }, { key: 'big-cure', word: 'big_hits', unstacked: false },
  { key: 'off', word: 'off', unstacked: false },
];
// A sheet's tick may be named outright, in seconds of the ride's clock (--stop-all, --stop-big).
const SHEETS = [{ name: 'all', arg: 'stop-all', cells: ['all-asbuilt', 'all-cure'] }, { name: 'big_hits-and-off', arg: 'stop-big', cells: ['big-asbuilt', 'big-cure', 'off'] }].filter((s) => ONLY === null || s.name === ONLY);
const OUT = 'out/work/scene/number-stack';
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
const fail = (why) => { failed = true; console.error(`number stack still: FAILED: ${why}`); };
const facts = { level, main, seed, crowd: CROWD, browser: version, drawing, windows: [] };
const keep = (file, dataUrl) => {
  const bytes = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
  writeFileSync(at(file), bytes);
  console.log(`number stack still: ${file}: ${bytes.length} B`);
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
    const begin = async (cell) => {
      const told = await page.evaluate(([r, s, word, unstacked, evolveS]) => {
        const told = window.sceneDev.numbersOf(word, unstacked);
        window.sceneDev.startRun(r, s, window.sceneDev.composedHudShare(), true);
        if (evolveS === null) return { told, evolved: null };
        window.sceneDev.rideTo('clock', evolveS);
        return { told, evolved: window.sceneDev.evolveHeld() };
      }, [ROW_OF[name], seed, cell.word, cell.unstacked, EVOLVE_S]);
      if (EVOLVE_S !== null) {
        if (!told.evolved) fail(`${name}, ${cell.key}: no base weapon is held at ${EVOLVE_S} s: nothing was evolved`);
        else if (!evolvedTold) { evolvedTold = true; console.log(`number stack still: ${name}: THE PAGE'S HAND: at the tick ${told.evolved.tick} the weapon ${told.evolved.item} (rank ${told.evolved.rank}) was given the form evolved, in every ride of this window`); }
        row.evolved = told.evolved;
      }
      return told.told;
    };
    let evolvedTold = false;
    const row = { window: name, width, height, capRow: ROW_OF[name], search: null, cells: {}, sheets: [] };

    // The ticks: found by two rides of their own, unstacked, one under each word, read at EVERY tick from
    // --from on: the tick at which the most pairs of numbers meet in the view while the crowd stands in it
    // (where no pair meets at any such tick: the tick with the most numbers in the view).
    const search = async (cell) => {
      await begin(cell);
      return page.evaluate(([from, most, crowd, rowAsked]) => {
        let best = null;
        let fullest = null;
        let ticks = 0;
        let crowded = 0;
        let withNumbers = 0;
        let withMeeting = 0;
        let r = window.sceneDev.rideTo('clock', from);
        for (let k = 0; k < most && r.end !== 'runOver'; k++) {
          const n = window.sceneDev.numbersNow();
          ticks++;
          const one = { tick: n.tick, clockS: n.clockS, inView: n.inView, numbersInView: n.numbersInView, meeting: n.meeting, byOneBody: 0 };
          if (rowAsked) {
            const by = new Map();
            for (const m of n.list) {
              if (m.anchor < 0) continue;
              const c = (by.get(m.anchor) ?? 0) + 1;
              by.set(m.anchor, c);
              if (c > one.byOneBody) one.byOneBody = c;
            }
          }
          if (n.overlay === 'none') {
            if (!fullest || n.inView > fullest.inView) fullest = one;
            if (n.inView >= crowd) {
              crowded++;
              if (n.numbersInView > 0) withNumbers++;
              if (n.meeting > 0) withMeeting++;
              if (rowAsked) { if (!best || one.byOneBody > best.byOneBody) best = one; }
              else if (!best || n.meeting > best.meeting || (n.meeting === best.meeting && n.numbersInView > best.numbersInView)) best = one;
            }
          }
          r = window.sceneDev.rideSteps(1);
        }
        return { best, fullest, ticks, crowded, withNumbers, withMeeting };
      }, [FROM_S, MOST_STEPS, CROWD, ROW]);
    };
    const stops = {};
    row.search = {};
    for (const sheet of SHEETS) {
      if (typeof a[sheet.arg] === 'string') { stops[sheet.name] = Number(a[sheet.arg]); continue; }
      const found = await search(CELLS.find((c) => c.key === sheet.cells[ROW ? 1 : 0]));
      row.search[sheet.name] = found;
      console.log(`number stack still: ${name}, ${sheet.name}: ${found.ticks} steps read from ${FROM_S} s; ${found.crowded} ticks with ${CROWD} bodies or more in the view and no panel up, ${found.withNumbers} of them with a number in the view, ${found.withMeeting} with two numbers that meet; the fullest view ${JSON.stringify(found.fullest)}; the pick ${JSON.stringify(found.best)}`);
      if (!found.best) { fail(`${name}, ${sheet.name}: no tick of the ride from ${FROM_S} s holds ${CROWD} bodies in the view with no panel up (the fullest: ${JSON.stringify(found.fullest)})`); continue; }
      // A stop is asked in seconds and reached at the first tick at or after it: half a tick before the tick meant.
      stops[sheet.name] = ((found.best.tick - 0.5) * found.best.clockS) / found.best.tick;
      stops[`${sheet.name}:tick`] = found.best.tick;
    }

    // The cells: the same ride once each, stopped at its sheet's tick; each read back from the canvas.
    await page.evaluate(() => { window.cells = {}; });
    for (const sheet of SHEETS) {
      if (stops[sheet.name] === undefined) continue;
      let tick = stops[`${sheet.name}:tick`] ?? null;
      for (const key of sheet.cells) {
        const cell = CELLS.find((c) => c.key === key);
        row.told = await begin(cell);
        const got = await page.evaluate(([s, key]) => {
          const ride = window.sceneDev.rideTo('clock', s);
          const now = window.sceneDev.numbersNow();
          window.sceneDev.show(1, 'none');
          const stage = document.querySelector('canvas');
          const cut = document.createElement('canvas');
          cut.width = stage.width; cut.height = stage.height;
          cut.getContext('2d').drawImage(stage, 0, 0);
          window.cells[key] = { cut, now };
          return { end: ride.end, hp: ride.hp, ...now };
        }, [stops[sheet.name], key]);
        if (tick === null) tick = got.tick;
        else if (got.tick !== tick) fail(`${name}, ${key}: stopped at the tick ${got.tick}, its sheet's tick is ${tick}: not the same tick of the same ride`);
        if (got.overlay !== 'none') fail(`${name}, ${key}: a panel of the rules stands over the field (${got.overlay})`);
        if (got.inView < CROWD) fail(`${name}, ${key}: ${got.inView} bodies in the view, under the ${CROWD} asked`);
        const { boxes, ...counts } = got;
        void boxes;
        row.cells[key] = { word: cell.word, unstacked: cell.unstacked, ...counts, byOneBody: byOneBody(got.list) };
        if (ROW) console.log(`number stack still: ${name}, ${key}: the most numbers of the view that stand by one body: ${row.cells[key].byOneBody}; the stop ${stops[sheet.name]} s`);
        console.log(`number stack still: ${name}, ${key}: tick ${got.tick} (${got.clockS.toFixed(2)} s), ${got.inView} bodies in the view of ${got.live} alive; ${got.numbersInView} numbers in the view (${got.numbers} listed), ${got.meeting} pairs of them meet${cell.unstacked ? '' : ` (${got.meetingFaded} with one half faded or more, ${got.meetingWalked} of two at their own places whose bodies walked them together, ${got.meetingStack} with one the stack laid)`}; the cap let go ${got.letGo} since the ride's start; ${got.onMark} numbers in the view lie on a health mark`);
        if (cell.unstacked && got.letGo !== 0) fail(`${name}, ${key}: the control let a number go: it is not the picture before the ruling`);
        if (cell.word === 'off' && got.numbers !== 0) fail(`${name}: the word off lists ${got.numbers} numbers`);
      }
      stops[`${sheet.name}:tick`] = tick;
    }

    // The sheets. Each cell of a sheet is proved to differ from the one before it, pixel for pixel, before the sheet is made.
    for (const sheet of SHEETS) {
      if (stops[sheet.name] === undefined) continue;
      for (const part of [false, true]) {
        const made = await page.evaluate(([keys, part, PART, kind, quality]) => {
          const cells = keys.map((k) => window.cells[k]);
          const W = cells[0].cut.width;
          const H = cells[0].cut.height;
          // The part: about the place where the most numbers of the first cell stand near one another.
          let box = [0, 0, W, H];
          if (part) {
            const boxes = cells[0].now.boxes;
            let best = -1;
            let bx = W / 2, by = H / 2;
            for (const b of boxes) {
              const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
              let n = 0;
              for (const o of boxes) if (Math.abs((o[0] + o[2]) / 2 - cx) < PART.w / 2 && Math.abs((o[1] + o[3]) / 2 - cy) < PART.h / 2) n++;
              if (n > best) { best = n; bx = cx; by = cy; }
            }
            const w = Math.min(W, PART.w), h = Math.min(H, PART.h);
            const x0 = Math.round(Math.min(Math.max(0, bx - w / 2), W - w));
            const y0 = Math.round(Math.min(Math.max(0, by - h / 2), H - h));
            box = [x0, y0, x0 + w, y0 + h];
          }
          const [x0, y0, x1, y1] = box;
          const w = x1 - x0, h = y1 - y0;
          const data = cells.map((c) => c.cut.getContext('2d').getImageData(x0, y0, w, h).data);
          const differ = [];
          for (let i = 1; i < data.length; i++) {
            let n = 0;
            const p = data[i - 1], q = data[i];
            for (let k = 0; k < p.length; k += 4) if (p[k] !== q[k] || p[k + 1] !== q[k + 1] || p[k + 2] !== q[k + 2]) n++;
            differ.push(n);
          }
          // How many numbers of each cell stand in the box, and how many pairs of those meet.
          const inBox = cells.map((c) => {
            const bs = c.now.boxes.filter((b) => b[2] > x0 && b[0] < x1 && b[3] > y0 && b[1] < y1);
            let meet = 0;
            for (let i = 0; i < bs.length; i++) for (let k = i + 1; k < bs.length; k++) if (bs[i][0] < bs[k][2] && bs[k][0] < bs[i][2] && bs[i][1] < bs[k][3] && bs[k][1] < bs[i][3]) meet++;
            return { numbers: bs.length, meeting: meet };
          });
          const BAND = 44;
          const GAP = 18;
          const out = document.createElement('canvas');
          out.width = cells.length * w + (cells.length + 1) * GAP; out.height = h + BAND;
          const s = out.getContext('2d');
          s.fillStyle = '#101014'; s.fillRect(0, 0, out.width, out.height);
          // A count in digits made of bars (seven to a digit), `tall` high, from the left edge `x`.
          const SEG = [[1, 1, 1, 0, 1, 1, 1], [0, 0, 1, 0, 0, 1, 0], [1, 0, 1, 1, 1, 0, 1], [1, 0, 1, 1, 0, 1, 1], [0, 1, 1, 1, 0, 1, 0], [1, 1, 0, 1, 0, 1, 1], [1, 1, 0, 1, 1, 1, 1], [1, 0, 1, 0, 0, 1, 0], [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 0, 1, 1]];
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
          cells.forEach((c, i) => {
            const x = GAP + i * (w + GAP);
            s.drawImage(c.cut, x0, y0, w, h, x, BAND, w, h);
            const numbers = part ? inBox[i].numbers : c.now.numbersInView;
            const meeting = part ? inBox[i].meeting : c.now.meeting;
            let cx = count(numbers, x, 8, 28, '#f0e6c8');
            cx = count(meeting, cx + 28, 8, 28, '#e8a020');
            count(c.now.letGo, cx + 28, 8, 28, '#e04040');
            // The strip's lower edge: a tick in the gap at the cell's left.
            const edge = c.now.edgePx - y0;
            if (edge >= 0 && edge < h) { s.fillStyle = '#ffffff'; s.fillRect(x - GAP + 2, BAND + Math.round(edge) - 1, GAP - 4, 2); }
          });
          return { box, differ, inBox, px: w * h, size: [out.width, out.height], sheet: out.toDataURL(`image/${kind}`, quality) };
        }, [sheet.cells, part, PART, part ? CROP_KIND : WHOLE_KIND, QUALITY]);
        const what = `${name}, ${sheet.name}${part ? ', the part' : ', the whole window'}`;
        let same = false;
        made.differ.forEach((n, k) => { if (n === 0) { same = true; fail(`${what}: the cell ${sheet.cells[k + 1]} is the cell ${sheet.cells[k]}, pixel for pixel: no sheet is written`); } });
        if (same) { row.sheets.push({ sheet: sheet.name, part, cells: sheet.cells, box: made.box, differ: made.differ, written: false }); continue; }
        console.log(`number stack still: ${what}: PROVED to differ, each cell from the one before it: ${made.differ.join(', ')} of ${made.px} px; the numbers in it, cell by cell: ${made.inBox.map((b) => `${b.numbers} (${b.meeting} pairs meet)`).join(', ')}`);
        const file = `${OUT}/${LETTER_OF[name]}${part ? 'p' : 'w'}-stack-main${main}-${name}${seed === 1 ? "" : `-seed${seed}`}-tick${stops[`${sheet.name}:tick`]}-${sheet.name}${EVOLVE_S === null ? '' : `-evolvedAt${EVOLVE_S}s-byThePagesHand`}-${part ? 'PART' : 'WHOLE'}.${part ? CROP_KIND : WHOLE_KIND}`;
        row.sheets.push({ sheet: sheet.name, tick: stops[`${sheet.name}:tick`], part, cells: sheet.cells, box: made.box, differ: made.differ, inBox: made.inBox, size: made.size, written: true, ...keep(file, made.sheet) });
      }
    }
    row.stops = stops;
    if (outside.length) fail(`${name}: the page asked for an outside address: ${outside.join(', ')}`);
    if (errors.length) fail(`${name}: the page gave errors: ${errors.join(' | ')}`);
    facts.windows.push(row);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS-${names.join('-')}${seed === 1 ? "" : `-seed${seed}`}${EVOLVE_S === null ? '' : `-evolvedAt${EVOLVE_S}s`}${ONLY === null ? '' : `-${ONLY}`}${ROW ? `-row-main${main}` : ''}.json`), JSON.stringify(facts, null, 1));
} catch (e) {
  fail(String(e && e.stack ? e.stack : e));
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
