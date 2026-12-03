// The still of a regular's wind-up (the manager's BUILD-24 point 1), from the dev page (dev/index.html):
//   node src/scenes/level/dev/wind-still.mjs                  a run of the real rules ridden by the dev rider from 0:20 of the
//                                                             clock to the first tick a regular stands wound up in a tell with
//                                                             another of its body walking near it; the whole window at 100
//                                                             percent, and the two bodies cut out of it at 400 percent
//   --windows wide,ipad   only the windows named (wide where none is given)     --seed 2     --from 20
//   --unhurt              the body stilled has not been hurt since its tell began (the marks of a blow lie over a body and
//                         hide it for their few ticks): wind-<window>-unhurt-..., FACTS-unhurt.json
//   --later 4             the same still that many ticks on in the same tell (wind-<window>-later4-..., FACTS-later4.json)
//   --body enemy_la1_gargoyle_hound   another body than the Boar Raider (any: the first that winds up)
//   --strip [--tells]      the strip of one whole tell and strike in the first window named, tick by tick: the ride stops
//                          on a tell's first tick and every tick from there to four past the strike's end is a cell, cut
//                          about the body's place (the rules' place: the cell does not follow the drawn-back body) at
//                          200 percent, with a bar under it (yellow through the tell, red through the strike, as long as the share run). One file, wind-strip-<window>. The
//                          tell kept is the ride's first that lasts through its strike with its body not hurt in it
//                          (a hit's white flash hides the wind-up); --tells prints every tell tried.
// Who wrote the tell is in FACTS.json (`actBy`): `rules` where the rules write Enemy.act, `dev` where the page
// wrote it from the body's own machine because the main it is built from writes none (dev.ts, standInActs).
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The stills go to out/work/scene/wind/ (git ignores it), with FACTS.json: each file's sha256 and what it holds.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture). Kept as a word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`wind still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 20;
// --later 4: the still is taken that many ticks after the ride stopped, in the same tell (a file name of its own).
const later = typeof a.later === 'string' ? Number(a.later) : 0;
// The body whose wind-up is stilled, by its data id (--body any: the first regular or elite that winds up).
const body = typeof a.body === 'string' ? (a.body === 'any' ? '' : a.body) : 'enemy_la1_boar_raider';
// The cut-out: how many times larger, and how much room it keeps about the two bodies, in the body's radii. The script's own framing.
const TIMES = 4;
const ROOM = 5;
const OUT = 'out/work/scene/wind';
// The strip: how many times larger a cell is, the room it keeps about the body in its radii, cells a row, ticks kept past the strike, the most cells, the bar's band in px, the most tells tried.
const STRIP = { times: 2, room: 4.5, columns: 10, after: 4, most: 90, band: 30, tries: 60 };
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
const facts = [];

try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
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
    await page.evaluate(([s]) => window.sceneDev.startRun('computer', s), [seed]);
    if (a.strip) {
      // A body the knight fells or hurts in its tell gives no clean strip: the ride goes on to the next tell, up to STRIP.tries of them.
      let got = null;
      let strip = null;
      let tries = 0;
      while (tries < STRIP.tries) {
        tries++;
        got = await page.evaluate(([sec, b]) => { window.sceneDev.windUpOf(b, true); return window.sceneDev.rideTo('windUp', sec); }, [from, body]);
        if (got.end !== 'reached') break;
        strip = await page.evaluate(([g, o]) => {
        const stage = document.getElementById('stage');
        const half = Math.ceil(o.room * g.radiusL * g.pxPerL);
        const side = 2 * half * o.times;
        const cells = [];
        let now = window.sceneDev.windNow();
        let past = 0;
        let attacked = false;
        while (cells.length < o.most && !now.gone) {
          window.sceneDev.show(0, 'none');
          const cell = document.createElement('canvas');
          cell.width = side;
          cell.height = side;
          const c = cell.getContext('2d');
          c.imageSmoothingEnabled = false;
          c.drawImage(stage, Math.round(now.x) - half, Math.round(now.y) - half, 2 * half, 2 * half, 0, 0, side, side);
          cells.push({ cell, ...now });
          if (now.state === 'tell' || now.state === 'strike') attacked = true;
          else if (attacked && ++past >= o.after) break;
          now = window.sceneDev.windStep();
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
          // No type is laid (the scene's folder holds no typeface): under each cell a bar, yellow through a tell and red
          // through a strike, as long as the share of it that has run; a grey stub on a tick of neither.
          const of = k.until - k.since;
          const attack = k.state === 'tell' || k.state === 'strike';
          c.fillStyle = k.state === 'tell' ? '#f0d060' : k.state === 'strike' ? '#ff5040' : '#909090';
          c.fillRect(x + 2, y + side + 4, attack ? Math.round((side - 4) * (k.tick - k.since + 1) / of) : o.band - 8, o.band - 8);
        });
        return { url: sheet.toDataURL('image/png'), cells: cells.map(({ cell, ...rest }) => rest), side, half, whole: !now.gone && past >= o.after && cells.some((k) => k.state === 'strike') };
        }, [got, STRIP]);
        const near = Math.min(...strip.cells.map((k) => Math.hypot(k.riderDx, k.riderDy)));
        const hurt = strip.cells[0].hp - strip.cells[strip.cells.length - 1].hp;
        if (a.tells) console.log(`wind strip: tell ${tries}: ${Number(got.clockS).toFixed(2)} s, ${strip.cells.length} cells, whole ${strip.whole}, the knight no nearer than ${near.toFixed(2)} L, the body hurt by ${hurt}`);
        if (strip.whole && hurt === 0) break;
        strip = null;
      }
      if (!got || got.end !== 'reached' || !strip) { failed = true; console.error(`wind strip: ${name}: no whole tell and strike of a body not hurt was reached in ${tries} tells (${got ? got.end : 'no ride'}, ${got ? got.clockS : 0} s, acts by ${got ? got.actBy : 'none'})`); await context.close(); break; }
      const bytes = pngBytes(strip.url);
      const file = `${OUT}/wind-strip-${name}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      const count = (st) => strip.cells.filter((k) => k.state === st).length;
      const hazardAt = strip.cells.find((k) => k.hazardsOfIt > 0);
      const stripFacts = { file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width, height, seed, percent: STRIP.times * 100, cellPx: strip.side, columns: STRIP.columns, tells: tries, cells: strip.cells.length, tellCells: count('tell'), strikeCells: count('strike'), firstHazardOfIt: hazardAt ? `${hazardAt.state} ${hazardAt.tick - hazardAt.since + 1}` : 'none', ...got, ticks: strip.cells, drawing, browser: version, errors, outside };
      writeFileSync(at(`${OUT}/STRIP-FACTS.json`), JSON.stringify(stripFacts, null, 2) + '\n');
      console.log(`wind strip: ${file}  ${name} at ${STRIP.times * 100} percent, tell ${tries} of the ride, ${strip.cells.length} cells of ${strip.side} px, ${STRIP.columns} a row; acts by ${got.actBy}; ${got.body} (${got.form}) from ${Number(got.clockS).toFixed(2)} s; tell ${count('tell')} cells, strike ${count('strike')} cells; first hazard of the body at: ${stripFacts.firstHazardOfIt}; sha256 ${stripFacts.sha256.slice(0, 16)}`);
      if (errors.length || outside.length) { failed = true; console.error(`wind strip: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
      await context.close();
      break;
    }
    const got = await page.evaluate(([sec, b, u]) => { window.sceneDev.windUpOf(b, false, u); return window.sceneDev.rideTo('windUp', sec); }, [from, body, Boolean(a.unhurt)]);
    if (got.end === 'reached' && later > 0) {
      // The same tell some ticks on: the body's place and the ticks run are read again (the walking one's place is not).
      const on = await page.evaluate(([n]) => { let now = window.sceneDev.windNow(); for (let i = 0; i < n; i++) now = window.sceneDev.windStep(); return now; }, [later]);
      if (on.gone || on.state !== 'tell') { failed = true; console.error(`wind still: ${name}: ${later} ticks on the body is no longer in its tell (${on.state})`); await context.close(); continue; }
      Object.assign(got, { tellX: on.x, tellY: on.y, tellRun: on.tick - on.since, tick: on.tick, clockS: got.clockS + later * (got.clockS / got.tick), later });
    }
    if (got.end !== 'reached') { failed = true; console.error(`wind still: ${name}: no wound-up regular beside a walking one was reached (${got.end}, ${got.clockS} s, acts by ${got.actBy})`); await context.close(); continue; }
    const shot = await page.evaluate(([g, times, room]) => {
      const whole = window.sceneDev.png(0, 'none');
      const stage = document.getElementById('stage');
      const r = g.radiusL * g.pxPerL;
      const x0 = Math.max(0, Math.floor(Math.min(g.tellX, g.walkX) - room * r));
      const y0 = Math.max(0, Math.floor(Math.min(g.tellY, g.walkY) - room * r));
      const x1 = Math.min(stage.width, Math.ceil(Math.max(g.tellX, g.walkX) + room * r));
      const y1 = Math.min(stage.height, Math.ceil(Math.max(g.tellY, g.walkY) + room * r));
      const cut = document.createElement('canvas');
      cut.width = (x1 - x0) * times;
      cut.height = (y1 - y0) * times;
      const c = cut.getContext('2d');
      c.imageSmoothingEnabled = false;
      window.sceneDev.show(0, 'none');
      c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
      return { whole, cut: cut.toDataURL('image/png'), box: [x0, y0, x1, y1] };
    }, [got, TIMES, ROOM]);
    for (const [label, url, percent] of [['100', shot.whole, 100], [`${TIMES * 100}`, shot.cut, TIMES * 100]]) {
      const bytes = pngBytes(url);
      const file = `${OUT}/wind-${name}${a.unhurt ? '-unhurt' : ''}${later > 0 ? `-later${later}` : ''}-${label}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width, height, seed, unhurt: Boolean(a.unhurt), percent, cutBox: percent === 100 ? null : shot.box, ...got, drawing, browser: version, errors, outside });
      console.log(`wind still: ${file}  ${width}x${height} at ${percent} percent  ${Number(got.clockS).toFixed(2)} s of the clock; acts by ${got.actBy}; ${got.body} (${got.form}) ${got.tellRun} of ${got.tellTicks} ticks into its tell at (${Number(got.tellX).toFixed(0)}, ${Number(got.tellY).toFixed(0)}) px, aim (${Number(got.dirX).toFixed(2)}, ${Number(got.dirY).toFixed(2)}); one walking at (${Number(got.walkX).toFixed(0)}, ${Number(got.walkY).toFixed(0)}) px; hazards of the winding body ${got.hazardsOfIt}; ${Number(got.pxPerL).toFixed(1)} px a L, radius ${(got.radiusL * got.pxPerL).toFixed(1)} px`);
    }
    if (errors.length || outside.length) { failed = true; console.error(`wind still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
    await context.close();
  }
  if (!a.strip) writeFileSync(at(`${OUT}/FACTS${a.unhurt ? '-unhurt' : ''}${later > 0 ? `-later${later}` : ''}.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
