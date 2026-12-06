// node tests/app/stall-measure.mjs [--gpu] [window=<name>]
// A MEASURE, not a test (the lead's row of Dec 6, 2026, 3:48 AM MT, THE STALL RULE): on the built page, by the
// clock (mode=live), after a COLD load (a new context: nothing in the browser's store), the length of every
// picture (requestAnimationFrame to requestAnimationFrame) in the first SPAN_MS of the first ride, and in the
// SPAN_MS from the first boss warning, in the four windows. THE ONE THING SET BY HAND: the warning is called
// early by the mark the loop itself sets when a fight's time has come (state.due.bossWarning, as the page
// check's `fights` does); from there it is the real loop. It says what it drew with (software or the card).
// It judges nothing and fails on nothing: it prints lines that begin `stall-measure:`.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

/** The measure's own spans and patience, in ms: no number of the game. */
const SPAN_MS = 5000;
const [TITLE_MS, RIDE_MS, WARN_MS] = [60000, 120000, 60000];
const gpu = process.argv.includes('--gpu');
const oneWindow = process.argv.find((a) => a.startsWith('window='))?.slice('window='.length) ?? null;
const windows = Object.entries(config().windows).filter(([n, w]) => typeof w === 'object' && (oneWindow === null || n === oneWindow));
ensureBuilt();
const site = await serveDist();
const { browser, drawing, version } = await launch({ gpu });
console.log(`stall-measure: the browser ${version}, drawing with ${drawing}`);
const packsAt = at('dist', 'assets');
const packs = existsSync(packsAt) ? readdirSync(packsAt).filter((d) => existsSync(`${packsAt}/${d}/pack.json`)) : [];
/** file name -> { pack, px } of every sheet a pack.json of the built site names. */
const sheets = new Map();
for (const pack of packs) {
  const json = JSON.parse(readFileSync(`${packsAt}/${pack}/pack.json`, 'utf8'));
  for (const s of json.sheets ?? []) sheets.set(`${pack}/${s.file}`, { pack, px: s.width * s.height });
}
const RGBA = 4;

try {
  for (const [name, size] of windows) {
    const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 160)));
    const loads = [];
    let phase = 'boot';
    page.on('response', (res) => { loads.push({ phase, url: res.url().replace(site.url, '') }); });
    await page.addInitScript(() => {
      window.__f = [];
      window.__s = [];
      window.__long = [];
      window.__t0 = null;
      let last = null;
      const look = (t) => {
        window.__f.push(t);
        const g = window.game;
        if (g !== undefined && typeof g.screen === 'function') {
          try {
            const id = g.screen().id;
            const st = g.state();
            const tick = st === null || st === undefined ? null : st.clock.tick;
            if (window.__t0 === null && tick !== null && tick > 0) window.__t0 = t;
            if (id !== last) { window.__s.push([Math.round(t), id, tick]); last = id; }
          } catch { /* the page is not up yet */ }
        }
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] }); } catch { /* none */ }
    });
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
    await page.goto(`${site.url}?mode=live&window=${name}`);
    await run(async () => { await window.showcase.ready; });
    const titled = await until(() => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride' && c.enabled), TITLE_MS);
    if (!titled) { console.log(`stall-measure: ${name}: the Title did not stand with RIDE; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    phase = 'press';
    const pressed = await run(() => { const t = performance.now(); window.game.pressControl('menu.title.ride'); return t; });
    const riding = await until(() => window.__t0 !== null, RIDE_MS);
    phase = 'ride';
    if (!riding) { console.log(`stall-measure: ${name}: no ride began; screens ${JSON.stringify(await run(() => window.__s))}; faults ${JSON.stringify(faults)}`); await context.close(); continue; }
    await page.waitForTimeout(SPAN_MS + 500);
    /** The pictures between two times of the page: how many, the longest, the middle one, how many over each length. */
    const read = (from, to) => run(({ from, to }) => {
      const f = window.__f;
      const d = [];
      for (let i = 1; i < f.length; i++) if (f[i] > from && f[i] <= to) d.push({ at: f[i], ms: f[i] - f[i - 1] });
      const sorted = d.map((x) => x.ms).sort((a, b) => a - b);
      const worst = d.reduce((w, x) => (w === null || x.ms > w.ms ? x : w), null);
      const long = window.__long.filter(([s]) => s >= from - 1000 && s <= to);
      return {
        pictures: d.length,
        longestMs: worst === null ? null : Math.round(worst.ms * 10) / 10,
        longestAtMs: worst === null ? null : Math.round(worst.at - from),
        middleMs: sorted.length ? Math.round(sorted[Math.floor(sorted.length / 2)] * 10) / 10 : null,
        over250: sorted.filter((m) => m > 250).length,
        over500: sorted.filter((m) => m > 500).length,
        longestTaskMs: long.reduce((m, [, dur]) => Math.max(m, Math.round(dur)), 0),
      };
    }, { from, to });
    const t0 = await run(() => window.__t0);
    const wait = await read(pressed, t0);
    const first = await read(t0, t0 + SPAN_MS);
    // What came from the net between the press and the first step, by pack, and what it is on the card.
    const came = loads.filter((l) => l.phase === 'press');
    const byPack = {};
    let cardBytes = 0;
    for (const l of came) {
      const m = /assets\/([^/]+)\/([^/?]+)/.exec(l.url);
      if (m === null) continue;
      const sheet = sheets.get(`${m[1]}/${m[2]}`);
      byPack[m[1]] ??= { files: 0, sheets: 0, cardBytes: 0 };
      byPack[m[1]].files += 1;
      if (sheet !== undefined) { byPack[m[1]].sheets += 1; byPack[m[1]].cardBytes += sheet.px * RGBA; cardBytes += sheet.px * RGBA; }
    }
    console.log(`stall-measure: ${name} (${size.width} x ${size.height}): from the press to the first step ${Math.round(t0 - pressed)} ms; the pictures of that wait ${JSON.stringify(wait)}`);
    console.log(`stall-measure: ${name}: files that came between the press and the first step, by pack: ${JSON.stringify(byPack)}; their sheets as RGBA ${cardBytes} B`);
    console.log(`stall-measure: ${name}: THE FIRST ${SPAN_MS} ms OF THE FIRST RIDE: ${JSON.stringify(first)}`);
    // The first boss warning, called early by the loop's own mark.
    const marked = await run(() => {
      const s = window.game.state();
      const before = s.due.bossWarning ?? null;
      s.due.bossWarning = 0;
      return { before, level: s.meta.start.level, tick: s.clock.tick, t: performance.now() };
    });
    const warned = await until(() => window.__s.some(([, id]) => id === 'boss_warning'), WARN_MS);
    if (!warned) { console.log(`stall-measure: ${name}: no warning stood: ${JSON.stringify({ marked, screens: await run(() => window.__s) }).slice(0, 600)}`); await context.close(); continue; }
    await page.waitForTimeout(SPAN_MS + 500);
    const tw = await run(() => window.__s.find(([, id]) => id === 'boss_warning')[0]);
    // The picture that first shows the warning ends at tw: read from one picture before it.
    const warning = await read(tw - 1, tw + SPAN_MS);
    const lead = await read(marked.t, tw);
    const screens = await run(() => window.__s);
    const late = loads.filter((l) => l.phase === 'ride').map((l) => l.url.split('/').slice(-2).join('/'));
    console.log(`stall-measure: ${name}: THE FIRST BOSS WARNING (${marked.level}, called at tick ${marked.tick}): the pictures from the mark to the warning ${JSON.stringify(lead)}; the ${SPAN_MS} ms from the warning's first picture ${JSON.stringify(warning)}`);
    console.log(`stall-measure: ${name}: the screens by the clock [ms, id, tick]: ${JSON.stringify(screens).slice(0, 500)}; files asked in the ride ${late.length}${late.length ? ': ' + late.slice(0, 8).join(', ') : ''}; page faults ${faults.length}${faults.length ? ': ' + faults.slice(0, 2).join(' | ') : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
