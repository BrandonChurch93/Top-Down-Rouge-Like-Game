// Stills of the Bestiary's page of a body not met (the lock's detail: the build's own layout, NOT APPROVED;
// src/ui/binders/codex_bestiary.ts `veil`), in the four judged windows (config/showcase.json; the window rule
// LR515):
//   node tests/ui/stills/unmet3.mjs <control> [<control> ...]
// The tab is opened live on its grid (window.game.openLive, the account the door reads), the named controls are
// pressed in their order (a land's chip, the tile of a body not met), and the page the last press leads to is
// drawn to out/work/stills/screens-3/unmet/codex_bestiary_<moment>_<last control>_<window>.png. A control is
// named as the layout names it (tests/ui/binders/codex_bestiary_unmet.test.ts): nothing is typed of the game.
import { mkdirSync, writeFileSync } from 'node:fs';
import { at, config } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const windows = windowsOf(config());
const OUT = process.env.UNMET_OUT ?? 'out/work/stills/screens-3/unmet';
const SCREEN = 'codex_bestiary';
const GRID = 'grid';
const asked = process.argv.slice(2);

async function quiet(page, flying, looks = 30) {
  for (let still = 0; still < looks; still = flying.size === 0 ? still + 1 : 0) await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done())));
}

if (asked.length === 0) { console.log('stills: name the controls to press'); process.exit(1); }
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
    const flying = new Set();
    p.page.on('request', (r) => flying.add(r));
    for (const done of ['requestfinished', 'requestfailed']) p.page.on(done, (r) => flying.delete(r));
    const led = await p.page.evaluate(async ([s, m, controls]) => {
      window.game.openLive(s, m);
      await window.game.draw();
      for (const control of controls) {
        if (!window.game.pressControl(control)) return { moment: null, control };
        await window.game.draw();
      }
      return { moment: window.game.screen().moment, control: controls[controls.length - 1] };
    }, [SCREEN, GRID, asked]);
    if (led.moment === null) { notes.push(`${name}: the press on ${led.control} led nowhere`); await p.close(); continue; }
    await quiet(p.page, flying);
    await p.page.evaluate(() => window.game.draw());
    mkdirSync(at(OUT), { recursive: true });
    writeFileSync(at(`${OUT}/${SCREEN}_${led.moment}_${led.control}_${name}.png`), pngBytes(await p.page.evaluate(() => window.showcase.gamePng())));
    made += 1;
    if (p.faults.length > 0) notes.push(`${name}: ${p.faults.join(' | ')}`);
    await p.close();
  }
} finally {
  await browser.close();
  await site.close?.();
}
console.log(`stills: ${made} made in ${OUT}/`);
for (const n of notes) console.log(`stills: ${n}`);
