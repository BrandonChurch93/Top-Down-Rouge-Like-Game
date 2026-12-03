// Stills of the Codex's pages as the road shows them, grown by their own words, in the four judged windows
// (config/showcase.json; the window rule LR515):
//   node tests/ui/stills/grown3.mjs
// Each tab is opened live through the app's door (window.game.openLive: the binder's content laid, the
// account the door reads), every tile the door leaves live is pressed, and one page is kept of each moment a
// press leads to: the page of an item the kept list of picks names for this window and Text size
// (tests/ui/binders/codex_owed.json) where the door reaches one, else the last tile that opened a page.
// Drawn to out/work/stills/screens-3/grown/<screen>/<moment>_<tile>_<window>[_t<size>].png, at the size the
// page opens with and at each size the screen's folder holds files for. Nothing is typed of the game: the
// windows are the config's, the tabs' opening moments are the first of each folder the door opens.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { at, config } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const SCREENS = ['codex_armoury', 'codex_bestiary'];
const windows = windowsOf(config());
const OUT = 'out/work/stills/screens-3/grown';
const kept = JSON.parse(readFileSync(at('tests/ui/binders/codex_owed.json'), 'utf8'));
// The items a pick names, by family and Text size: "<id> | <box> | <family> | <size>".
const picked = (family, pct) => new Set(Object.entries(kept).filter(([k]) => k.endsWith('_picked')).flatMap(([, rows]) => rows).map((row) => row.split(' | ')).filter(([, , f, s]) => f === family && Number(s) * 100 === pct).map(([id]) => id));

async function quiet(page, flying, looks = 30) {
  for (let still = 0; still < looks; still = flying.size === 0 ? still + 1 : 0) await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done())));
}

ensureBuilt();
const site = await serveDist();
const { browser } = await launch();
let made = 0;
const notes = [];
try {
  for (const [name, { width, height }] of Object.entries(windows)) {
    const p = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
    await p.page.goto(`${site.url}?mode=capture&window=${encodeURIComponent(name)}&scene=game`, { waitUntil: 'load' });
    await p.page.evaluate(() => window.showcase.ready);
    const family = (await p.page.evaluate(() => window.showcase.layout())).family;
    const flying = new Set();
    p.page.on('request', (r) => flying.add(r));
    for (const done of ['requestfinished', 'requestfailed']) p.page.on(done, (r) => flying.delete(r));
    const sizes = ['', ...new Set(SCREENS.flatMap((screen) => readdirSync(at(`src/ui/layouts/${screen}`)).map((f) => /_(t[0-9]+)\.json$/.exec(f)?.[1]).filter((t) => t !== undefined)))].sort();
    for (const size of sizes) {
      if (size !== '') await p.page.evaluate((pct) => window.showcase.setTextSize(pct), Number(size.slice(1)));
      const pct = size === '' ? 100 : Number(size.slice(1));
      const tail = size === '' ? '' : `_${size}`;
      const named = picked(family, pct);
      for (const screen of SCREENS) {
        const end = `_${family}${tail}.json`;
        const moments = [...new Set(readdirSync(at(`src/ui/layouts/${screen}`)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)))];
        // The tab's opening moment: the first of the folder's that the door opens with tiles to press.
        let opening = null;
        let tiles = [];
        for (const moment of moments) {
          const got = await p.page.evaluate(async ([s, m]) => { try { window.game.openLive(s, m); await window.game.draw(); return window.game.screen().moment === m ? window.game.controls().filter((c) => c.enabled && c.id.startsWith('tile_')).map((c) => c.id) : []; } catch { return []; } }, [screen, moment]);
          if (got.length > tiles.length) { opening = moment; tiles = got; }
        }
        if (opening === null) { notes.push(`${screen}: the door opens no moment with a live tile (${name}${tail})`); continue; }
        // Every live tile pressed from the opening moment: which moment its page is, and whether a pick names it.
        const pages = new Map();
        for (const tile of tiles) {
          const moment = await p.page.evaluate(async ([s, m, t]) => { window.game.openLive(s, m); await window.game.draw(); if (!window.game.pressControl(t)) return null; await window.game.draw(); return window.game.screen().moment; }, [screen, opening, tile]);
          if (moment === null) continue;
          const isPicked = [...named].some((id) => tile === `tile_${id}`);
          const had = pages.get(moment);
          if (had === undefined || isPicked || !had.isPicked) pages.set(moment, { tile, isPicked });
        }
        for (const [moment, { tile, isPicked }] of pages) {
          await p.page.evaluate(async ([s, m, t]) => { window.game.openLive(s, m); await window.game.draw(); window.game.pressControl(t); await window.game.draw(); }, [screen, opening, tile]);
          // The kit's pictures, the face and the widths' table are asked for at the first painting: wait until no file is in flight, then draw again.
          await quiet(p.page, flying);
          await p.page.evaluate(() => window.game.draw());
          const bytes = pngBytes(await p.page.evaluate(() => window.showcase.gamePng()));
          mkdirSync(at(`${OUT}/${screen}`), { recursive: true });
          writeFileSync(at(`${OUT}/${screen}/${moment}_${tile}_${name}${tail}.png`), bytes);
          notes.push(`${screen}/${moment} ${tile} ${name}${tail}${isPicked ? ': a pick of the kept list' : ''}`);
          made += 1;
        }
      }
    }
    if (p.faults.length > 0) notes.push(`${name}: ${p.faults.join(' | ')}`);
    await p.close();
  }
} finally {
  await browser.close();
  await site.close?.();
}
console.log(`stills: ${made} made in ${OUT}/`);
for (const n of notes) console.log(`stills: ${n}`);
