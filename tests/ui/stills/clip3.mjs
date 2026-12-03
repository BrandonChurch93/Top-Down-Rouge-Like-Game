// Stills of composed pages that hold a word or a mark reaching past a window that cuts (src/ui/compose.ts,
// `Item.clip`; src/ui/paint.ts, `Cut`), in the four judged windows (config/showcase.json; the window rule LR515):
//   node tests/ui/stills/clip3.mjs [<screen>/<moment> ...]
// Each page is opened as composed (window.game.openScreen) at the size the page opens with, and drawn to
// out/work/stills/screens-3/clip/<screen>_<moment>_<window>.png. With no page named, the first moment of each
// screen folder is taken. Nothing is typed of the game: the windows are the config's.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { at, config } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const windows = windowsOf(config());
const OUT = process.env.CLIP_OUT ?? 'out/work/stills/screens-3/clip';
const asked = process.argv.slice(2).map((page) => page.split('/'));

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
    const end = `_${family}.json`;
    const pages = asked.length > 0 ? asked : readdirSync(at('src/ui/layouts'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => [d.name, readdirSync(at(`src/ui/layouts/${d.name}`)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length))[0]]).filter(([, m]) => m !== undefined);
    for (const [screen, moment] of pages) {
      const shown = await p.page.evaluate(async ([s, m]) => { try { window.game.openScreen(s, m); await window.game.draw(); return window.game.screen().moment === m; } catch { return false; } }, [screen, moment]);
      if (!shown) { notes.push(`${screen}/${moment}: not opened in ${name}`); continue; }
      // The kit's pictures, the face and the widths' table are asked for at the first painting: wait until no file is in flight, then draw again.
      await quiet(p.page, flying);
      await p.page.evaluate(() => window.game.draw());
      mkdirSync(at(OUT), { recursive: true });
      writeFileSync(at(`${OUT}/${screen}_${moment}_${name}.png`), pngBytes(await p.page.evaluate(() => window.showcase.gamePng())));
      made += 1;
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
