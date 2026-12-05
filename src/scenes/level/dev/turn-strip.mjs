// A body of a STORED ride through some ticks of it, drawn by the scene as the game draws it (the lead's order of
// Dec 4, 2026, 10:49 PM MT, point 2: "one strip of a Boar Raider through a charge, step by step", and of 11:03 PM,
// point 2: "a still of the worst"). The ride is a replay file of judged/ or replays/, played on the dev page by the
// real rules with the file's own start, seed, row and inputs (dev.ts, startReplay), in the window the ride was
// recorded in (--window), with the game's packs entered (the committed painter draws the bodies).
//   node src/scenes/level/dev/turn-strip.mjs --ride judged/<file>.json --window wide --id 123 --tick 4567 --cells 60 --name boar-charge --main aad6367d
//       the strip: one cell a tick from --tick on, cut about the body's place of the rules (the cell does not follow a
//       drawn-back body) at --times (2) hundred percent; under each cell a bar: grey a tick of no act or of moving,
//       yellow a wind-up, red a strike, blue a recovery, as long as the share of the act that has run.
//   --still   one picture at --tick instead: the whole window at 100 percent and the body cut out at 400 percent.
//   --line    the pale line of a danger mark is listed on the page's view (the game's own switch stays as it is).
//   --draw-from N   every step from tick N on is drawn before the first cell: what the view keeps from picture to
//       picture (the kept box of a mark's maker) holds only what was drawn. --out DIR: another folder under out/work/.
// The names of the files end in the main the tree was made from (--main: the lead's rule of Dec 4, 10:32 PM, that a
// still which shows a body says which main). No type is laid on a picture: every cell's facts are in the FACTS file.
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture). Kept as a word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const need = (name) => { if (typeof a[name] !== 'string') { console.error(`turn strip: --${name} is needed`); process.exit(1); } return a[name]; };
const ride = need('ride');
const windowName = need('window');
const id = Number(need('id'));
const tick = Number(need('tick'));
const name = need('name');
const main = need('main');
if (!cfg.windows[windowName] || typeof cfg.windows[windowName] !== 'object') { console.error(`turn strip: there is no window "${windowName}" in config/showcase.json`); process.exit(1); }
// The script's own framing: how many times larger a cell is, the room it keeps about the body in its radii, cells a row, the bar's band in px; the still's cut-out.
const STRIP = { times: typeof a.times === 'string' ? Number(a.times) : 2, room: typeof a.room === 'string' ? Number(a.room) : 4.5, columns: typeof a.columns === 'string' ? Number(a.columns) : 10, band: 30, cells: typeof a.cells === 'string' ? Number(a.cells) : 60 };
const STILL = { times: 4, room: 6 };
const OUT = typeof a.out === 'string' ? a.out : 'out/work/scene/turn';
const PAGE = '/src/scenes/level/dev/index.html';
const file = JSON.parse(readFileSync(at(ride), 'utf8'));
const level = file.start.level;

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
const fail = (why) => { failed = true; console.error(`turn strip: FAILED: ${why}`); };

try {
  mkdirSync(at(OUT), { recursive: true });
  const { width, height } = cfg.windows[windowName];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [];
  const errors = [];
  // Nothing is asked of another site: a request that is not to this server is refused and counted.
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
  if (!world.shared || !world.land || world.faults.length) fail(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
  const started = await page.evaluate((f) => window.sceneDev.startReplay(f), file);
  // The window must be the ride's: the view of the ride's start has the window's shape.
  const SAME = 1e-6;
  if (Math.abs(started.view.w / started.view.h - width / height) > SAME) fail(`the ride's view is ${started.view.w} by ${started.view.h}, not the shape of ${windowName} (${width} by ${height})`);
  // --line: the pale line of a danger mark listed on this page's view (the game's switch stays as it is).
  const lineOn = a.line ? await page.evaluate(() => window.sceneDev.markLine(true)) : false;
  // --draw-from: every step from that tick on is drawn before the first cell (what the view keeps from picture to picture).
  const drawFrom = typeof a['draw-from'] === 'string' ? Number(a['draw-from']) : null;
  const got = await page.evaluate(([t, i, d]) => window.sceneDev.replayTo(t, i, d === null ? Infinity : d), [tick, id, drawFrom]);
  if (got.gone) fail(`body ${id} does not stand at tick ${got.tick} of ${ride}`);
  if (!failed && a.still) {
    const shot = await page.evaluate(([g, o]) => {
      const whole = window.sceneDev.png(0, 'none');
      const stage = document.getElementById('stage');
      const half = Math.ceil(o.room * g.radiusL * g.pxPerL);
      const x0 = Math.max(0, Math.round(g.x) - half), y0 = Math.max(0, Math.round(g.y) - half);
      const x1 = Math.min(stage.width, Math.round(g.x) + half), y1 = Math.min(stage.height, Math.round(g.y) + half);
      const cut = document.createElement('canvas');
      cut.width = (x1 - x0) * o.times;
      cut.height = (y1 - y0) * o.times;
      const c = cut.getContext('2d');
      c.imageSmoothingEnabled = false;
      window.sceneDev.show(0, 'none');
      c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
      return { whole, cut: cut.toDataURL('image/png'), box: [x0, y0, x1, y1] };
    }, [got, STILL]);
    const facts = [];
    for (const [label, url, percent] of [['100', shot.whole, 100], [`${STILL.times * 100}`, shot.cut, STILL.times * 100]]) {
      const bytes = pngBytes(url);
      const out = `${OUT}/${name}-${windowName}-${label}-main-${main}.${STILL_KIND}`;
      writeFileSync(at(out), bytes);
      facts.push({ file: out, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, ride, window: windowName, width, height, percent, cutBox: percent === 100 ? null : shot.box, id, ...got, main, drawing, browser: version, errors, outside });
      console.log(`turn still: ${out}  ${width}x${height} at ${percent} percent; tick ${got.tick} of ${ride}; body ${id} ${got.body} (${got.state} ${got.card}) at (${Number(got.x).toFixed(0)}, ${Number(got.y).toFixed(0)}), aim x ${Number(got.dirX).toFixed(3)}, the knight at (${Number(got.riderX).toFixed(0)}, ${Number(got.riderY).toFixed(0)})`);
    }
    writeFileSync(at(`${OUT}/${name}-FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
  } else if (!failed) {
    const strip = await page.evaluate(([g, o]) => {
      const stage = document.getElementById('stage');
      const half = Math.ceil(o.room * g.radiusL * g.pxPerL);
      const side = 2 * half * o.times;
      const cells = [];
      let now = g;
      while (cells.length < o.cells && !now.gone) {
        window.sceneDev.show(0, 'none');
        const cell = document.createElement('canvas');
        cell.width = side;
        cell.height = side;
        const c = cell.getContext('2d');
        c.imageSmoothingEnabled = false;
        c.drawImage(stage, Math.round(now.x) - half, Math.round(now.y) - half, 2 * half, 2 * half, 0, 0, side, side);
        cells.push({ cell, ...now });
        if (cells.length < o.cells) now = window.sceneDev.replayStep();
      }
      const rows = Math.ceil(cells.length / o.columns);
      const sheet = document.createElement('canvas');
      sheet.width = o.columns * side;
      sheet.height = rows * (side + o.band);
      const c = sheet.getContext('2d');
      c.fillStyle = '#101010';
      c.fillRect(0, 0, sheet.width, sheet.height);
      cells.forEach((k, i) => {
        const x = (i % o.columns) * side, y = Math.floor(i / o.columns) * (side + o.band);
        c.drawImage(k.cell, x, y);
        const of = k.until - k.since;
        const acting = k.state === 'tell' || k.state === 'strike' || k.state === 'recover';
        c.fillStyle = k.state === 'tell' ? '#f0d060' : k.state === 'strike' ? '#ff5040' : k.state === 'recover' ? '#50a0ff' : '#909090';
        c.fillRect(x + 2, y + side + 4, acting && of > 0 ? Math.max(2, Math.round((side - 4) * Math.min(1, (k.tick - k.since + 1) / of))) : o.band - 8, o.band - 8);
      });
      return { url: sheet.toDataURL('image/png'), cells: cells.map(({ cell, ...rest }) => rest), side, half };
    }, [got, STRIP]);
    const bytes = pngBytes(strip.url);
    const out = `${OUT}/${name}-${windowName}-main-${main}.${STILL_KIND}`;
    writeFileSync(at(out), bytes);
    const count = (st) => strip.cells.filter((k) => k.state === st).length;
    const facts = { file: out, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, line: lineOn, drawFrom, drawnBefore: got.drawn, ride, window: windowName, width, height, percent: STRIP.times * 100, cellPx: strip.side, columns: STRIP.columns, id, body: got.body, form: got.form, fromTick: strip.cells[0].tick, toTick: strip.cells[strip.cells.length - 1].tick, cells: strip.cells.length, moveCells: count('move') + count('none'), tellCells: count('tell'), strikeCells: count('strike'), recoverCells: count('recover'), main, drawing, browser: version, errors, outside, each: strip.cells };
    writeFileSync(at(`${OUT}/${name}-FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
    console.log(`turn strip: ${out}  ${windowName} at ${STRIP.times * 100} percent, ${strip.cells.length} cells of ${strip.side} px, ${STRIP.columns} a row, ticks ${facts.fromTick} to ${facts.toTick} of ${ride}; body ${id} ${got.body}: ${facts.moveCells} moving, ${facts.tellCells} wind-up, ${facts.strikeCells} strike, ${facts.recoverCells} recovery`);
  }
  if (errors.length || outside.length) fail(`errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`);
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
