// node tests/app/title-line-measure.mjs dist=<folder of a built site> [rate=<bytes a second>] [runs=<n>] [tag=<word>] [ride=1] [rtt=<ms>] [store=1] [read=<ms>] [shot=<folder>]
// A MEASURE, not a test (the lead's order of Dec 6, 2026, 5:09 AM MT): the Title's seconds on a HELD LINE, for a
// built site given by its folder (so two builds are read by one command), in the four windows as their
// devices have them (the family's reference window in pt at its px a pt, touch where the family is touch:
// src/data/ui/rules.json, as tests/page/boot-mark-check.mjs opens them), a cold context each time.
// THE LINE is the same as that check's: one bucket of bytes a second for every answer, no added latency
// unless `rtt=<ms>` names one: each answer then waits that long before its first byte (a round trip a file).
// `store=1`: the answers may be kept by the browser (`cache-control: max-age`), as a host of built files
// says; without it every answer says `no-store`, and a file asked twice comes twice.
// Per window it says: the seconds from the address to `window.showcase.ready` (the Title stands); the files and
// bytes that had COME by then; the files ASKED before the step it stood in and not yet come; and the files asked
// in the step it stood in (ASK_STEP_MS before it or later): what the page begins when its first screen stands.
// It judges nothing: it prints lines that begin `title-line:` and, last, one line of JSON.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { launch } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const arg = (name, fallback = null) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? fallback;
const dir = resolve(arg('dist', at('dist')));
/** The measure's own: the line, how often, its patience and how near the stand a file's asking counts as the stand's own. No number of the game. */
const RATE = Number(arg('rate', '1500000'));
const RUNS = Number(arg('runs', '3'));
const TAG = arg('tag', dir);
/** `ride=1`: RIDE is pressed by the pointer when the Title stands, and the wait to the first step is measured. */
const RIDE = arg('ride') === '1';
/** The round trip added to each answer, in ms, and whether the browser may keep the answers: the measure's own. */
const RTT_MS = Number(arg('rtt', '0'));
const KEPT = arg('store') === '1' ? 'public, max-age=600' : 'no-store';
/** `read=<ms>`: with `ride=1`, the Title is read that long before RIDE is pressed (a player reads a title). */
const READ_MS = Number(arg('read', '0'));
/** `shot=<folder>`: with `ride=1`, the page as it is seen SHOT_MS after the press is written there, one a window of run 1. */
const SHOT = arg('shot');
const SHOT_MS = 3000;
/** `back=<ms>`: with `ride=1`, that long after the press the wait's way back is taken (Escape; on a touch window a tap where the cog stood), and RIDE is pressed again BACK_HOLD_MS later. */
const BACK_MS = arg('back') === null ? null : Number(arg('back'));
const BACK_HOLD_MS = 3000;
/** How long the ride is watched after its first step for a Pause no press laid. The measure's own. */
const PAUSE_WATCH_MS = 10000;
/** `window=<name>[,<name>]`: those windows alone. */
const ONLY = arg('window');
/**
 * The names of the carried layouts (src/ui/layouts/<screen>/<name>.json): the build makes one .js file for each
 * by the lazy glob of src/ui/layouts.ts, named `<name>-<hash>.js`. Read to tell such a file from the code's own.
 */
const LAYOUT_NAMES = new Set(readdirSync(at('src', 'ui', 'layouts'), { withFileTypes: true }).filter((e) => e.isDirectory())
  .flatMap((e) => readdirSync(at('src', 'ui', 'layouts', e.name)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -'.json'.length))));
const layoutOf = (path) => { const m = /\/([^/]+)-[A-Za-z0-9_-]+\.js$/.exec(path); return m !== null && LAYOUT_NAMES.has(m[1]) ? m[1] : null; };
const STAND_MS = 600000;
const ASK_STEP_MS = 100;
if (!existsSync(join(dir, 'index.html'))) { console.log(`title-line: no built site at ${dir}`); process.exit(1); }
const rules = JSON.parse(readFileSync(at('src', 'data', 'ui', 'rules.json'), 'utf8'));
const SAID = Number(/<div id="boot"[^>]* data-files="(\d+)"/.exec(readFileSync(join(dir, 'index.html'), 'utf8'))?.[1] ?? Number.NaN);

// The line (tests/page/boot-mark-check.mjs, the same bucket): each 5 ms it gains RATE * dt bytes and hands them out in slices, one answer after another.
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const active = []; let budget = 0; let last = Date.now(); let turn = 0;
/** Every answer of this server: when it was asked, when its last byte went, its bytes. */
let log = [];
const pump = () => {
  const now = Date.now(); budget = Math.min(budget + (RATE * (now - last)) / 1000, RATE * 0.05); last = now;
  while (budget >= 1 && active.length > 0) {
    turn %= active.length; const a = active[turn];
    const n = Math.min(8192, a.buf.length - a.off, Math.floor(budget));
    a.res.write(a.buf.subarray(a.off, a.off + n)); a.off += n; budget -= n;
    if (a.off >= a.buf.length) { a.res.end(); a.row.done = Date.now(); active.splice(turn, 1); } else turn += 1;
  }
};
const pumping = setInterval(pump, 5);
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = normalize(join(dir, path));
  if (!file.startsWith(dir + sep) && file !== dir) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
  const buf = readFileSync(file);
  const row = { path, bytes: buf.length, asked: Date.now(), done: null };
  log.push(row);
  res.on('close', () => { const i = active.findIndex((a) => a.res === res); if (i >= 0) active.splice(i, 1); });
  let shut = false;
  res.on('close', () => { shut = true; });
  const begin = () => {
    if (shut) return;
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': KEPT, 'content-length': buf.length });
    active.push({ res, buf, off: 0, row });
  };
  if (RTT_MS > 0) setTimeout(begin, RTT_MS); else begin();
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`;

const { browser, version, drawing } = await launch({});
console.log(`title-line: ${TAG}: Chromium ${version}, ${drawing}; the line ${RATE} bytes a second, ${RTT_MS} ms before each answer, ${KEPT}; ${RUNS} runs; index.html says ${SAID} files`);
const windows = config().windows;
const table = [];
const sum = (rows) => rows.reduce((n, r) => n + r.bytes, 0);
const folderOf = (path) => { const m = /assets\/([^/]+)\//.exec(path); return m ? m[1] : extname(path).slice(1) || 'page'; };
try {
  for (let run = 1; run <= RUNS; run++) {
    for (const name of ['wide', 'ipad', 'phoneUpright', 'phoneSideways'].filter((w) => ONLY === null || ONLY.split(',').includes(w))) {
      const win = windows[name];
      const family = Object.keys(rules.shapes).find((f) => rules.shapes[f].pt[0] * rules.shapes[f].px_per_pt === win.width && rules.shapes[f].pt[1] * rules.shapes[f].px_per_pt === win.height);
      if (!family) { console.log(`title-line: ${name}: no family of rules.json has a reference window of ${win.width} by ${win.height} px`); continue; }
      const shape = rules.shapes[family];
      const context = await browser.newContext({ viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch });
      const page = await context.newPage();
      const faults = []; page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 160)));
      log = [];
      const from = Date.now();
      await page.goto(url, { waitUntil: 'commit' });
      const stood = await page.evaluate(async (patience) => {
        const until = Date.now() + patience;
        while (!(window.game && window.game.controls) && Date.now() < until) await new Promise((d) => setTimeout(d, 10));
        if (!(window.game && window.game.controls)) return { fault: 'no window.game' };
        try { await window.showcase?.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
        return { at: Date.now(), screen: window.game.screen().id, ride: window.game.controls().some((k) => k.id === 'menu.title.ride' && k.enabled) };
      }, STAND_MS).catch((e) => ({ fault: String(e.message ?? e).slice(0, 200) }));
      if (stood.fault) { console.log(`title-line: ${TAG}: run ${run}: ${name}: the Title did not stand: ${stood.fault}; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
      const rows = log.slice();
      const come = rows.filter((r) => r.done !== null && r.done <= stood.at);
      const before = rows.filter((r) => r.asked < stood.at - ASK_STEP_MS && !(r.done !== null && r.done <= stood.at));
      const atStand = rows.filter((r) => r.asked >= stood.at - ASK_STEP_MS);
      const by = {};
      for (const r of come) { const f = folderOf(r.path); by[f] ??= [0, 0]; by[f][0] += 1; by[f][1] += r.bytes; }
      const line = { tag: TAG, rate: RATE, run, window: name, seconds: Math.round((stood.at - from) / 100) / 10, screen: stood.screen, ride: stood.ride, come: come.length, comeBytes: sum(come), onTheWay: before.length, onTheWayBytes: sum(before), askedAtStand: atStand.length, askedAtStandBytes: sum(atStand), faults: faults.length };
      table.push(line);
      console.log(`title-line: ${TAG}: run ${run}: ${name}: the Title stood after ${line.seconds} s; come ${line.come} files, ${line.comeBytes} B ${JSON.stringify(by)}; asked before and not come ${line.onTheWay} files, ${line.onTheWayBytes} B${before.length ? ' (' + [...new Set(before.map((r) => folderOf(r.path)))].join(', ') + ')' : ''}; asked in the step it stood ${line.askedAtStand} files, ${line.askedAtStandBytes} B; faults ${faults.length}`);
      // THE FIRST RIDE, pressed as a player presses it (the pointer on RIDE's box, in the step the Title stood):
      // from the press to the rules' first step, what came on the line in that time, and what of the kit's
      // folder was asked after the ride's state stood (the lead's order of Dec 6, 2026, 5:32 AM MT).
      if (RIDE) {
        const at = await page.evaluate(() => {
          const c = document.getElementById('stage');
          const k = window.game.controls().find((b) => b.id === 'menu.title.ride');
          if (!k || !c) return null;
          const r = c.getBoundingClientRect();
          const g = window.game.controls().find((b) => b.id === 'settings');
          const mid = (b) => ({ x: r.left + r.width * (b.x + b.width / 2) / c.width, y: r.top + r.height * (b.y + b.height / 2) / c.height });
          return { ...mid(k), cog: g ? mid(g) : null };
        });
        if (at === null) console.log(`title-line: ${TAG}: run ${run}: ${name}: RIDE is not on the Title`);
        else {
          if (READ_MS > 0) await page.waitForTimeout(READ_MS);
          const pressed = Date.now();
          await page.mouse.click(at.x, at.y);
          if (SHOT !== null && run === 1) {
            await page.waitForTimeout(SHOT_MS);
            mkdirSync(SHOT, { recursive: true });
            await page.screenshot({ path: join(SHOT, `${TAG}--${RATE}--${name}--${SHOT_MS}ms-after-press.png`) }).catch(() => undefined);
          }
          // THE WAY BACK (the lead's order of Dec 6, 2026, 8:56 AM MT: "whether a press goes back"): taken BACK_MS
          // after the press, read, and RIDE pressed again; the wait is then counted from the first press and the second.
          let back = null;
          if (BACK_MS !== null) {
            await page.waitForTimeout(BACK_MS);
            const stand = () => page.evaluate(() => ({ asking: window.game.core.asking(), taken: window.game.taken() !== null, screen: window.game.screen().id, live: window.game.controls().filter((k) => k.enabled).length, tick: window.game.state()?.clock.tick ?? null }));
            const waited = await stand();
            const comeAtBack = log.filter((r) => r.done !== null).length;
            const by = shape.touch && at.cog !== null ? 'a tap where the cog stood' : 'Escape';
            if (by === 'Escape') await page.keyboard.press('Escape'); else await page.touchscreen.tap(at.cog.x, at.cog.y);
            await page.waitForFunction(() => window.game.core.asking() === false, null, { timeout: 5000 }).catch(() => undefined);
            const backed = await stand();
            await page.waitForTimeout(BACK_HOLD_MS);
            const comeBehind = log.filter((r) => r.done !== null).length - comeAtBack;
            const again = Date.now();
            await page.mouse.click(at.x, at.y);
            back = { by, afterMs: BACK_MS, waited, backed, comeBehind, holdMs: BACK_HOLD_MS, againMs: again - pressed };
          }
          const rode = await page.evaluate(async ([patience, watch]) => {
            const until = Date.now() + patience;
            const from = Date.now();
            let state = null;
            // What the bar reads through the wait: each change of its share, with its ms since this began.
            const bar = [];
            const read = () => { const t = window.game.taken(); const s = t === null ? null : Math.round(t.share * 1000) / 1000; if (bar.length === 0 || bar.at(-1)[1] !== s) bar.push([Date.now() - from, s]); };
            while (Date.now() < until) {
              read();
              const s = window.game.state();
              if (s !== null && state === null) state = Date.now();
              if (s !== null && s.clock.tick > 0) {
                // THE RIDE'S FIRST SECONDS: whether a Pause stands that no press laid, when, and the longest picture.
                const step = Date.now();
                let paused = null; let longest = 0; let last = null; let pictures = 0;
                await new Promise((done) => {
                  const tick = (t) => {
                    pictures += 1;
                    if (last !== null && t - last > longest) longest = t - last;
                    last = t;
                    const now = window.game.state();
                    if (paused === null && now !== null && now.run.pause !== null) paused = { afterMs: Date.now() - step, tick: now.clock.tick, screen: window.game.screen().id, cause: window.game.core.ui().selfPause ?? null };
                    if (Date.now() - step < watch) requestAnimationFrame(tick); else done(null);
                  };
                  requestAnimationFrame(tick);
                });
                const end = window.game.state();
                return { state, step, bar, kit: window.game.kitParts(), watch: { ms: watch, paused, longestPictureMs: Math.round(longest), pictures, tickAtEnd: end?.clock.tick ?? null, screenAtEnd: window.game.screen().id } };
              }
              await new Promise((d) => setTimeout(d, 10));
            }
            return { state, step: null, bar, laid: window.game.laid?.() ?? null, kit: window.game.kitParts() };
          }, [STAND_MS, PAUSE_WATCH_MS]).catch((e) => ({ state: null, step: null, fault: String(e.message ?? e).slice(0, 200) }));
          await page.waitForTimeout(1000);
          const all = log.slice();
          const end = rode.step ?? Date.now();
          const inWait = all.filter((r) => r.done !== null && r.done > pressed && r.done <= end);
          const late = rode.state === null ? [] : all.filter((r) => r.asked > rode.state && folderOf(r.path) === 'ui');
          const twice = all.filter((r, i) => all.findIndex((o) => o.path === r.path) !== i);
          // Each folder's files against the Title's stand: when its first was asked, when its last came (ms), how many twice.
          const folders = {};
          for (const r of all) { const f = folderOf(r.path); const o = (folders[f] ??= { files: 0, bytes: 0, firstAsked: null, lastCome: null, open: 0 }); o.files += 1; o.bytes += r.bytes; o.firstAsked = Math.min(o.firstAsked ?? Infinity, r.asked - stood.at); if (r.done === null) o.open += 1; else o.lastCome = Math.max(o.lastCome ?? -Infinity, r.done - stood.at); }
          const byPress = all.filter((r) => r.done !== null && r.done <= pressed);
          console.log(`title-line: ${TAG}: run ${run}: ${name}: read ${READ_MS} ms: the press came ${pressed - stood.at} ms after the Title stood; come by the press ${byPress.length} files, ${sum(byPress)} B; by folder against the stand ${JSON.stringify(folders)}`);
          const rideLine = { tag: TAG, rate: RATE, run, window: name, ride: true, stateMs: rode.state === null ? null : rode.state - pressed, stepMs: rode.step === null ? null : rode.step - pressed, come: inWait.length, comeBytes: sum(inWait), uiAfterState: late.length, twice: twice.length, twiceBytes: sum(twice), kit: rode.kit ?? null, readMs: READ_MS, pressAfterStandMs: pressed - stood.at, folders };
          // THE JS FILES (the lead's row of Dec 6, 2026, 8:30 AM MT: "what the lazy glob of src/ui/layouts.ts costs
          // after RIDE in requests and seconds on the slow line"): the .js answers by when they were asked (before
          // the Title stood, while it was read, after the press), the layouts' files apart from the code's, and
          // when the last of each came after the press. The seconds of a class are its bytes on this line alone.
          const js = all.filter((r) => extname(r.path) === '.js');
          const when = (r) => (r.asked <= stood.at ? 'beforeStand' : r.asked <= pressed ? 'whileRead' : r.asked <= end ? 'afterPress' : 'afterStep');
          const jsBy = {};
          for (const r of js) {
            const o = ((jsBy[when(r)] ??= {})[layoutOf(r.path) === null ? 'code' : 'layouts'] ??= { files: 0, bytes: 0, lineS: 0, lastComeMs: null });
            o.files += 1; o.bytes += r.bytes; o.lineS = Math.round((o.bytes / RATE) * 10) / 10;
            if (r.done !== null) o.lastComeMs = Math.max(o.lastComeMs ?? -Infinity, r.done - pressed);
          }
          const screensAfter = [...new Set(js.filter((r) => r.asked > pressed && layoutOf(r.path) !== null).map((r) => layoutOf(r.path).replace(/_(computer|ipad|sideways_phone|upright_phone)(_t\d+)?$/, '')))].sort();
          rideLine.js = jsBy; rideLine.layoutsAfterPress = screensAfter;
          // What the bar read: its first and last share, its share at parts of the wait, the steps backward, and how
          // long before the first step it read whole.
          const barRead = rode.bar ?? [];
          const shares = barRead.filter((b) => b[1] !== null);
          const t0 = barRead.length ? barRead[0][0] : 0;
          const waitMs = rode.step === null ? null : rode.step - (BACK_MS === null ? pressed : pressed + (back?.againMs ?? 0));
          const atPart = (part) => { if (waitMs === null) return null; const at = t0 + waitMs * part; let v = null; for (const b of barRead) { if (b[0] <= at) v = b[1]; } return v; };
          const whole = shares.find((b) => b[1] >= 1);
          rideLine.bar = {
            first: shares[0]?.[1] ?? null, last: shares.at(-1)?.[1] ?? null, changes: shares.length,
            atParts: Object.fromEntries([0.1, 0.25, 0.5, 0.75, 0.9].map((p) => [p, atPart(p)])),
            backward: shares.filter((b, i) => i > 0 && b[1] < shares[i - 1][1]).length,
            wholeBeforeStepMs: whole === undefined || waitMs === null ? null : Math.round(waitMs - (whole[0] - t0)),
          };
          rideLine.back = back; rideLine.watch = rode.watch ?? null;
          console.log(`title-line: ${TAG}: run ${run}: ${name}: the bar through the wait ${JSON.stringify(rideLine.bar)}; the way back ${JSON.stringify(back)}; the ride's first ${PAUSE_WATCH_MS} ms ${JSON.stringify(rode.watch ?? null)}`);
          console.log(`title-line: ${TAG}: run ${run}: ${name}: the .js answers ${JSON.stringify(jsBy)}; the layouts asked after the press: ${screensAfter.length} moments: ${screensAfter.join(' ')}`);
          table.push(rideLine);
          console.log(`title-line: ${TAG}: run ${run}: ${name}: RIDE pressed by the pointer: the ride's state stood after ${rideLine.stateMs} ms, its first step after ${rideLine.stepMs} ms${rode.step === null ? ` (NOT REACHED; laid ${rode.laid}${rode.fault ? `; ${rode.fault}` : ''})` : ''}; come in that wait ${rideLine.come} files, ${rideLine.comeBytes} B; files of assets/ui asked after the state stood ${late.length}${late.length ? ` (${late.slice(0, 3).map((r) => r.path.split('/').pop()).join(', ')} ...)` : ''}; files asked twice ${twice.length}, ${rideLine.twiceBytes} B${twice.length ? ` (${[...new Set(twice.map((r) => folderOf(r.path)))].join(', ')})` : ''}; the kit ${JSON.stringify(rode.kit ?? null)}; faults ${faults.length}`);
        }
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  clearInterval(pumping);
  server.close();
}
console.log(`title-line-json: ${JSON.stringify(table)}`);
