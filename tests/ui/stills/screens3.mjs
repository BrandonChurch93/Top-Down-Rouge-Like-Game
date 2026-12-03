// Stills of the screens of package G3 in the four judged windows (config/showcase.json; the window rule LR515):
//   node tests/ui/stills/screens3.mjs credits resume_panel        (no name: every screen of the list below)
// At each Text size (100%, then the sizes the folders hold: `_t125`, `_t150` end the still's name), each
// moment of a screen's folder that the window's family has is opened from outside (window.game.openScreen:
// the file as carried, the lists' own sample) and drawn to out/work/stills/screens-3/<screen>/<moment>_<window>.png.
// The build is made first if it is not there. Nothing is typed of the game: the windows are the config's, the
// moments are the files of src/ui/layouts/<screen>/.
//   STILL_MOMENT=<part of a moment's name>   only the moments whose name holds it
//   STILL_WHEEL=<share of the height>:<pixels>   the wheel is turned that far over the point at half the window's
//     width and that share of its height (a pane's or a list's later part) before the still; its name ends `_wheel`.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { at, config } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const SCREENS = ['credits', 'resume_panel', 'abandon_confirm', 'delete_save', 'import_save', 'save_notices', 'campaign_ending', 'kit_swatch', 'app_icon', 'codex_armoury', 'codex_bestiary', 'codex_achievements', 'teach_captions', 'found_banner', 'land_rules', 'fusion', 'revive_prompt', 'post_revive'];
const asked = process.argv.slice(2);
const screens = asked.length > 0 ? asked : SCREENS;
const windows = windowsOf(config());
const OUT = 'out/work/stills/screens-3';
const only = process.env.STILL_MOMENT ?? '';
const wheel = process.env.STILL_WHEEL === undefined ? null : process.env.STILL_WHEEL.split(':').map(Number);

// Resolves when the page has had no file in flight for a few looks in a row (a look is one frame of the page).
async function quiet(page, flying, looks = 30) {
  for (let still = 0; still < looks; still = flying.size === 0 ? still + 1 : 0) await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done())));
}

ensureBuilt();
const site = await serveDist();
const { browser } = await launch();
let made = 0;
const missed = [];
try {
  for (const [name, { width, height }] of Object.entries(windows)) {
    const p = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
    await p.page.goto(`${site.url}?mode=capture&window=${encodeURIComponent(name)}&scene=game`, { waitUntil: 'load' });
    await p.page.evaluate(() => window.showcase.ready);
    const family = (await p.page.evaluate(() => window.showcase.layout())).family;
    let settled = false;
    const flying = new Set();
    p.page.on('request', (r) => flying.add(r));
    for (const done of ['requestfinished', 'requestfailed']) p.page.on(done, (r) => flying.delete(r));
    // The Text sizes: the size the page opens at (no suffix), then each size the folders hold files for
    // (`_t125`: the setting text_size_pct of 125), read from the files' own names.
    const sizes = ['', ...new Set(screens.flatMap((screen) => readdirSync(at(`src/ui/layouts/${screen}`)).map((f) => /_(t[0-9]+)\.json$/.exec(f)?.[1]).filter((t) => t !== undefined)))].sort();
    for (const size of sizes) {
      if (size !== '') await p.page.evaluate((pct) => window.showcase.setTextSize(pct), Number(size.slice(1)));
      const tail = size === '' ? '' : `_${size}`;
      for (const screen of screens) {
        const end = `_${family}${tail}.json`;
        const moments = [...new Set(readdirSync(at(`src/ui/layouts/${screen}`)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)))].filter((m) => m.includes(only));
        if (moments.length === 0 && size === '' && only === '') missed.push(`${screen}: no file of the family ${family} (${name})`);
        for (const moment of moments) {
          await p.page.evaluate(([s, m]) => window.showcase.openScreen(s, m), [screen, moment]);
          // The kit's pictures and the face are asked for when the first screen is painted: draw it once, then wait until the page has no file in flight.
          if (!settled) { await p.page.evaluate(() => window.showcase.renderGame()); await quiet(p.page, flying); settled = true; }
          if (wheel !== null) {
            await p.page.mouse.move(width / 2, height * wheel[0]);
            await p.page.mouse.wheel(0, wheel[1]);
            await p.page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done())));
          }
          await p.page.evaluate(() => window.showcase.renderGame());
          const bytes = pngBytes(await p.page.evaluate(() => window.showcase.gamePng()));
          mkdirSync(at(`${OUT}/${screen}`), { recursive: true });
          writeFileSync(at(`${OUT}/${screen}/${moment}_${name}${tail}${wheel === null ? '' : '_wheel'}.png`), bytes);
          made += 1;
        }
      }
    }
    if (p.faults.length > 0) missed.push(`${name}: ${p.faults.join(' | ')}`);
    await p.close();
  }
} finally {
  await browser.close();
  await site.close?.();
}
console.log(`stills: ${made} made in ${OUT}/`);
for (const m of missed) console.log(`stills: ${m}`);
