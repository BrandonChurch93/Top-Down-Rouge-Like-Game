// What the pale line above the bodies costs (kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 10:
// "the batches and the frame's time at each window's cap with marks live, beside the same without the
// line"), from the marks' dev page of a pack (dev/pack.html), BUILT: the page is built by the pinned Vite as
// the site is (the same target, minified) into out/work/marks/cost/site (git ignores it) and served from
// there, the packs from public/assets (after the habit of the scene's flash proof). The page is built as ONE
// file: it waits at its top for the stage and the packs, and a chunk loaded later that reads the page's own
// chunk would wait on it for ever (MEASURED Dec 5, 2026: built in chunks the page never started, no error).
//   node src/world/marks/dev/line-cost.mjs [--windows wide,ipad] [--lays dense,every,pair] [--marks live|tell]
//        [--pack free|held] [--pictures 120] [--game] [--gpu] [--out <dir>]
// In each window named (all of the config where none is), for each lay (dev/pack-state.ts):
//   dense   the cap of bodies of the window (its setting, by name) over ONE mark, the land's smallest;
//   every   the cap of bodies and a mark of EVERY one, each its maker's: more lines than a state of play
//           holds, a bound from above;
//   pair    two packs of twelve, a ring through the one and a lane through the other (nobody made them:
//           each line whole).
// the same loaded state is drawn two ways, the ways taken in turns of TURN pictures:
//   WITHOUT --game (the scene lists no second item: before R123 lands)
//     none     the picture as the game draws it: no line;
//     line     the game's own painter of the line, laid by the page's STAND-IN for the scene's listing and
//              for the view's box (dev/rim-over.ts, `pale`). The stand-in's own work (a sink about each
//              maker's painter that notes its pictures' box) is in the time and is not the game's.
//   WITH --game (the scene lists the second item and the view answers `laidBox`: R123 landed, its switch on)
//     line     the picture as the game draws it: the line in it;
//     none     the same with no second item laid (dev/line-game.ts, `off`). The scene still LISTS the second
//              item in both; what the listing costs is the scene's and is in both alike.
// Said of each: the draws asked of the card for one picture and the indices they draw (the batches); the
// time of a picture, each timed from outside the page (the scene's draw, the card's, to the end), less
// what a call into the page costs by itself: the median, the 95th of 100, the worst; and the scene's draw
// alone. PROVED before a pair is said: the two ways' pictures differ (their PNGs' sha256), and the way with
// the line laid one (the page's count). A pair that is one picture is a FAULT, and the tool ends 1.
// Every number here is the measure's own; the caps are the data's, by name. Facts to <out>/COST.json.
// The browser is the machine's own Chromium through playwright-core, headless; software drawing unless --gpu.
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { build } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const WHO = 'line cost';
const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!ALL.includes(n)) { console.error(`${WHO}: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const LAYS = typeof a.lays === 'string' ? a.lays.split(',') : ['dense', 'every', 'pair'];
for (const l of LAYS) if (!['dense', 'every', 'pair', 'thin'].includes(l)) { console.error(`${WHO}: "${l}" is no lay of this measure: dense, every, pair, thin`); process.exit(1); }
const MARKS = a.marks === 'tell' ? 'tell' : 'live';
const PACK = a.pack === 'held' ? 'held' : 'free';
const PICTURES = typeof a.pictures === 'string' ? Number(a.pictures) : 120;
const GAME = a.game !== undefined;
/** The pictures of one way before the other's turn; and the pictures drawn untimed after a way is set. */
const TURN = 10;
const WARM = 2;
/** The scene's draw alone is timed over this many draws a turn. */
const DRAWS = 20;
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/cost';
const SITE = at(`${OUT}/site`);
const PAGE = '/src/world/marks/dev/pack.html';
/** The cap of a window by the name of its setting (dev/pack-still.mjs has the same). */
const capOf = (name) => (/phone/i.test(name) ? 'cap_phone' : /ipad|tablet/i.test(name) ? 'cap_ipad' : 'cap_computer');

mkdirSync(at(OUT), { recursive: true });
await build({
  configFile: false, root: ROOT, base: './', logLevel: 'error', publicDir: false,
  build: { target: 'es2022', outDir: SITE, emptyOutDir: true, assetsDir: 'js', sourcemap: false, modulePreload: { polyfill: false }, chunkSizeWarningLimit: 4000, rollupOptions: { input: at('src/world/marks/dev/pack.html'), output: { codeSplitting: false } } },
});
// What the server says a file is, by the end of its name (the packs' sheets are the one kind of picture it serves).
const TYPES = Object.fromEntries([['html', 'text/html; charset=utf-8'], ['js', 'text/javascript; charset=utf-8'], ['json', 'application/json'], ['webp', 'image/webp'], ['png', 'image/png']].map(([end, type]) => [`.${end}`, type]));
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1/').pathname);
  const dir = path.startsWith('/assets/') ? at('public') : SITE;
  const file = normalize(join(dir, path));
  if (!file.startsWith(dir + sep)) { res.writeHead(403).end(); return; }
  if (!existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const ms = (from) => Number(process.hrtime.bigint() - from) / 1e6;
const sorted = (list) => [...list].sort((x, y) => x - y);
const mid = (list) => sorted(list)[Math.floor(list.length / 2)];
// The 95th of 100: the 95th value in order (nearest rank), as tools/measure-scene.mjs counts it.
const p95 = (list) => sorted(list)[Math.max(0, Math.ceil(0.95 * list.length) - 1)];
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const round = (n) => Math.round(n * 1000) / 1000;
const WAYS = ['none', 'line'];
const facts = {
  browser: version, drawing, page: `built (vite build, target es2022, minified), served from ${OUT}/site`, picturesTimedAWay: PICTURES, turn: TURN,
  line: GAME ? 'the game\'s own: the scene lists the second item, the view answers laidBox' : 'the page\'s stand-in for the scene\'s listing and the view\'s box, the game\'s own painter',
  marks: MARKS, pack: PACK, windows: {},
};
let failed = false;
const fail = (line) => { failed = true; console.error(`${WHO}: FAULT ${line}`); };

/** Set a way of drawing the loaded state: with the line or with none. */
async function way(page, which) {
  if (GAME) await page.evaluate((w) => window.packDev.setView(w === 'none' ? 'off' : null), which);
  else await page.evaluate((w) => window.packDev.setLine(w === 'none' ? null : 'pale'), which);
}

try {
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    const outside = [];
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
    await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate(() => ({ shared: window.packDev.shared, land: window.packDev.land, faults: window.packDev.faults() }));
    if (!world.shared || !world.land) throw new Error(`the packs do not stand (shared ${world.shared}, la1 ${world.land}): ${world.faults.join(' | ')}`);
    const w = { width, height, cap: capOf(name), lays: {} };
    for (const lay of LAYS) {
      const asked = { land: 'LA1', pack: PACK, marks: MARKS, lay, cap: capOf(name) };
      const loaded = await page.evaluate((q) => window.packDev.load(q, null), asked);
      const row = { bodies: loaded.enemies, marks: loaded.hazards, marksWithAMaker: loaded.makers, pxPerL: round(loaded.pxPerL) };
      // The proof: the two ways' pictures, read back from the canvas, and what the page counted.
      const stills = {};
      for (const which of WAYS) {
        await way(page, which);
        const before = await page.evaluate(() => ({ rims: window.packDev.rimsLaid(), seen: window.packDev.linesSeen() }));
        const calls = await page.evaluate((n) => window.packDev.draw(n), WARM);
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const after = await page.evaluate(() => ({ rims: window.packDev.rimsLaid(), seen: window.packDev.linesSeen() }));
        // WARM pictures and the still's one were drawn.
        stills[which] = { sha256: sha(bytes), bytes: bytes.length, draws: calls.draws, indices: calls.indices, rimsAPicture: (after.rims - before.rims) / (WARM + 1), secondItemsSeenAPicture: (after.seen - before.seen) / (WARM + 1) };
      }
      row.drawsAPicture = { none: stills.none.draws, line: stills.line.draws, more: stills.line.draws - stills.none.draws };
      row.indicesAPicture = { none: stills.none.indices, line: stills.line.indices, more: stills.line.indices - stills.none.indices };
      row.proof = { noneSha256: stills.none.sha256, lineSha256: stills.line.sha256, differ: stills.none.sha256 !== stills.line.sha256, rimsLaidAPictureByTheStandIn: stills.line.rimsAPicture, secondItemsSeenAPictureWithNoLine: stills.none.secondItemsSeenAPicture };
      if (!row.proof.differ) fail(`${name} ${lay}: the picture with the line is the picture with none (sha256 ${stills.none.sha256.slice(0, 16)}): no line was drawn, nothing is said of its cost`);
      if (!GAME && stills.line.rimsAPicture <= 0) fail(`${name} ${lay}: the page's stand-in laid no line`);
      if (!GAME && stills.none.rimsAPicture !== 0) fail(`${name} ${lay}: the page laid ${stills.none.rimsAPicture} lines a picture where none was asked`);
      if (GAME && stills.none.secondItemsSeenAPicture <= 0) fail(`${name} ${lay}: no second item of a mark reached the page: the scene of this tree lists none (measure without --game)`);

      // The times: one picture a call, from outside; the ways in turns of TURN pictures.
      const times = Object.fromEntries(WAYS.map((m) => [m, []]));
      const draws = Object.fromEntries(WAYS.map((m) => [m, []]));
      const empty = [];
      for (let done = 0; done < PICTURES; done += TURN) {
        for (const which of WAYS) {
          await way(page, which);
          await page.evaluate((n) => window.packDev.draw(n), WARM);
          for (let i = 0; i < TURN; i++) {
            const t = process.hrtime.bigint();
            await page.evaluate(() => window.packDev.draw(1));
            times[which].push(ms(t));
          }
          const t = process.hrtime.bigint();
          await page.evaluate((n) => window.packDev.drawOnly(n), DRAWS);
          draws[which].push(ms(t) / DRAWS);
        }
        for (let i = 0; i < TURN; i++) {
          const t = process.hrtime.bigint();
          await page.evaluate(() => window.packDev.nothing());
          empty.push(ms(t));
        }
      }
      const call = mid(empty);
      row.timeMs = { aCallIntoThePage: round(call) };
      for (const which of WAYS) row.timeMs[which] = { pictures: times[which].length, median: round(mid(times[which]) - call), ninetyFifth: round(p95(times[which]) - call), worst: round(sorted(times[which]).at(-1) - call), drawAloneMedian: round(mid(draws[which])) };
      row.timeMs.lineLessNone = { median: round(row.timeMs.line.median - row.timeMs.none.median), ninetyFifth: round(row.timeMs.line.ninetyFifth - row.timeMs.none.ninetyFifth), drawAloneMedian: round(row.timeMs.line.drawAloneMedian - row.timeMs.none.drawAloneMedian) };
      await way(page, 'none');
      if (GAME) await page.evaluate(() => window.packDev.setView(null));
      w.lays[lay] = row;
      const t = row.timeMs;
      console.log(`${WHO}: ${name} ${width}x${height}, ${lay} (${row.bodies} bodies at ${w.cap}, ${row.marks} marks ${MARKS}, ${row.marksWithAMaker} with a maker, pack ${PACK}): draws a picture ${row.drawsAPicture.none} with no line, ${row.drawsAPicture.line} with it (${row.drawsAPicture.more >= 0 ? '+' : ''}${row.drawsAPicture.more}); indices ${row.indicesAPicture.none}, ${row.indicesAPicture.line} (${row.indicesAPicture.more >= 0 ? '+' : ''}${row.indicesAPicture.more}); `
        + `a picture's time over ${t.none.pictures} pictures a way: median ${t.none.median} ms with no line, ${t.line.median} ms with it (${t.lineLessNone.median >= 0 ? '+' : ''}${t.lineLessNone.median}); the 95th ${t.none.ninetyFifth}, ${t.line.ninetyFifth}; the worst ${t.none.worst}, ${t.line.worst}; the scene's draw alone ${t.none.drawAloneMedian}, ${t.line.drawAloneMedian} ms (${t.lineLessNone.drawAloneMedian >= 0 ? '+' : ''}${t.lineLessNone.drawAloneMedian}); a call into the page ${t.aCallIntoThePage} ms, taken off; PROVED: the two pictures differ`);
    }
    w.errors = errors;
    w.outside = outside;
    if (errors.length) fail(`${name}: the page said: ${errors.join(' | ')}`);
    if (outside.length) fail(`${name}: asked of another site: ${outside.join(', ')}`);
    facts.windows[name] = w;
    await context.close();
  }
} catch (e) {
  fail(String(e.message ?? e));
} finally {
  await browser.close();
  server.close();
}
facts.failed = failed;
writeFileSync(at(`${OUT}/COST${GAME ? '-game' : ''}${typeof a.windows === 'string' ? `-${names.join('-')}` : ''}.json`), JSON.stringify(facts, null, 1) + '\n');
console.log(`${WHO}: browser ${version}, drawn in ${drawing}; the line is ${facts.line}; facts in ${OUT}/COST${GAME ? '-game' : ''}${typeof a.windows === 'string' ? `-${names.join('-')}` : ''}.json${failed ? '; FAILED' : ''}`);
process.exit(failed ? 1 : 0);
