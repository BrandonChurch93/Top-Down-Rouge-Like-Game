// Stills of the screens of package G3 in the four judged windows (config/showcase.json; the window rule LR515):
//   node tests/ui/stills/screens3.mjs credits resume_panel        (no name: every screen of the list below)
// Each moment of a screen's folder that the window's family has is opened from outside (window.game.openScreen:
// the file as carried, the lists' own sample) and drawn to out/work/stills/screens-3/<screen>/<moment>_<window>.png.
// The build is made first if it is not there. Nothing is typed of the game: the windows are the config's, the
// moments are the files of src/ui/layouts/<screen>/.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { at, config } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const SCREENS = ['credits', 'resume_panel', 'abandon_confirm', 'delete_save', 'import_save', 'save_notices', 'campaign_ending', 'kit_swatch', 'app_icon', 'codex_armoury', 'codex_bestiary', 'codex_achievements', 'teach_captions'];
const asked = process.argv.slice(2);
const screens = asked.length > 0 ? asked : SCREENS;
const windows = windowsOf(config());
const OUT = 'out/work/stills/screens-3';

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
    for (const screen of screens) {
      const moments = [...new Set(readdirSync(at(`src/ui/layouts/${screen}`)).filter((f) => f.endsWith(`_${family}.json`)).map((f) => f.slice(0, -`_${family}.json`.length)))];
      if (moments.length === 0) missed.push(`${screen}: no file of the family ${family} (${name})`);
      for (const moment of moments) {
        await p.page.evaluate(([s, m]) => window.showcase.openScreen(s, m), [screen, moment]);
        await p.page.evaluate(() => window.showcase.renderGame());
        const bytes = pngBytes(await p.page.evaluate(() => window.showcase.gamePng()));
        mkdirSync(at(`${OUT}/${screen}`), { recursive: true });
        writeFileSync(at(`${OUT}/${screen}/${moment}_${name}.png`), bytes);
        made += 1;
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
