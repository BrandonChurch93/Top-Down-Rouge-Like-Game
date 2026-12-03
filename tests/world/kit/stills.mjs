// Stills of the three screens the interface kit paints first (the HUD, the Level up screen, the chest
// opening) in the four judged windows (config/showcase.json), at the Text size the page opens at:
//   node tests/world/kit/stills.mjs            (or: hud level_up chest)
// Copied from tests/ui/stills/screens3.mjs (the screens' painter's, as it told Q8 to), with the three screens
// in its list and one Text size. Each moment of a screen's folder that the window's family has is opened from
// outside (window.showcase.openScreen) and drawn to out/work/stills/kit/<screen>/<moment>_<window>.png. The
// build is made first if it is not there, so public/assets/ui/ must be written (node pipeline/art/ui_kit.mjs).
// Nothing is typed of the game: the windows are the config's, the moments are the files of src/ui/layouts/.
// Not a test: the proof sheets of assets-src/ui-kit/proof/ are composed from these (proof_screens.py).
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { at, config } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const SCREENS = ['hud', 'level_up', 'chest'];
const asked = process.argv.slice(2);
const screens = asked.length > 0 ? asked : SCREENS;
const windows = windowsOf(config());
const OUT = 'out/work/stills/kit';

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
    // The Text sizes: the size the page opens at (no suffix), then each size the folders hold files for
    // (`_t125`: the setting text_size_pct of 125), read from the files' own names.
    const sizes = [''];
    for (const size of sizes) {
      if (size !== '') await p.page.evaluate((pct) => window.showcase.setTextSize(pct), Number(size.slice(1)));
      const tail = size === '' ? '' : `_${size}`;
      for (const screen of screens) {
        const end = `_${family}${tail}.json`;
        const moments = [...new Set(readdirSync(at(`src/ui/layouts/${screen}`)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)))];
        if (moments.length === 0 && size === '') missed.push(`${screen}: no file of the family ${family} (${name})`);
        for (const moment of moments) {
          await p.page.evaluate(([s, m]) => window.showcase.openScreen(s, m), [screen, moment]);
          await p.page.evaluate(() => window.showcase.renderGame());
          const bytes = pngBytes(await p.page.evaluate(() => window.showcase.gamePng()));
          mkdirSync(at(`${OUT}/${screen}`), { recursive: true });
          writeFileSync(at(`${OUT}/${screen}/${moment}_${name}${tail}.png`), bytes);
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
