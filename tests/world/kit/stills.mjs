// Stills of the kit's screens (the HUD, the Level up screen, the chest opening; Victory and Defeat since
// KIT 5) in the four judged windows (config/showcase.json), at the Text size the page opens at:
//   node tests/world/kit/stills.mjs            (or some of: hud level_up chest victory defeat; or `<screen>/<moment>`)
// Copied from tests/ui/stills/screens3.mjs (the screens' painter's, as it told Q8 to), with the three screens
// in its list and one Text size. Each moment of a screen's folder that the window's family has is opened from
// outside (window.showcase.openScreen) and drawn to out/work/stills/kit/<screen>/<moment>_<window>.png. The
// build is made first if it is not there, so public/assets/ui/ must be written (node pipeline/art/ui_kit.mjs).
// Nothing is typed of the game: the windows are the config's, the moments are the files of src/ui/layouts/.
// Not a test: the proof sheets of assets-src/ui-kit/proof/ are composed from these (proof_screens.py).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { at, config } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';
import { SCREENS } from '../../../pipeline/art/ui_kit.mjs';

// An asking of `<screen>/<moment>` draws that moment alone of that screen (more than one may be asked of a screen).
const asked = process.argv.slice(2);
const only = new Map();
for (const a of asked) { const [screen, moment] = a.split('/'); if (moment !== undefined) only.set(screen, [...(only.get(screen) ?? []), moment]); }
const screens = asked.length > 0 ? [...new Set(asked.map((a) => a.split('/')[0]))] : SCREENS;
const windows = windowsOf(config());
const OUT = 'out/work/stills/kit';

// The kit's files, as the register names them: a still is drawn only after the page has been answered for
// every one (the painter loads them after its first use, each on its own, and draws a part's stand-in until
// its picture is there). A file that fails is said, never passed over.
const REGISTER = 'public/assets/ui/kit/register.json';
const register = existsSync(at(REGISTER)) ? JSON.parse(readFileSync(at(REGISTER), 'utf8')) : { parts: {}, fonts: {} };
const kitFiles = new Set([...Object.values(register.parts), ...Object.values(register.fonts)].map((row) => row.file));
const WAIT_MS = 20000;
const STEP_MS = 100;

ensureBuilt();
const site = await serveDist();
const { browser } = await launch();
let made = 0;
const missed = [];
try {
  for (const [name, { width, height }] of Object.entries(windows)) {
    const p = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
    const answered = new Set();
    const failed = new Set();
    const fileOf = (request) => { const i = request.url().indexOf('/assets/ui/'); return i < 0 ? null : decodeURIComponent(request.url().slice(i + '/assets/ui/'.length).split('?')[0]); };
    p.page.on('requestfinished', (r) => { const f = fileOf(r); if (f !== null) answered.add(f); });
    p.page.on('requestfailed', (r) => { const f = fileOf(r); if (f !== null) failed.add(f); });
    let kitIn = false;
    /** Waits, once a page, until every file of the kit has been answered and two draws in a row are equal. */
    const kitLoaded = async () => {
      if (kitIn) return;
      kitIn = true;
      let last = null;
      for (let waited = 0; waited < WAIT_MS; waited += STEP_MS) {
        const all = [...kitFiles].every((f) => answered.has(f) || failed.has(f));
        await p.page.evaluate(() => window.showcase.renderGame());
        const now = await p.page.evaluate(() => window.showcase.gamePng());
        if (all && now === last) break;
        last = all ? now : null;
        await p.page.waitForTimeout(STEP_MS);
      }
      const lacking = [...kitFiles].filter((f) => !answered.has(f));
      if (lacking.length > 0) missed.push(`${name}: ${lacking.length} of the kit's ${kitFiles.size} files not answered (${failed.size} failed): ${lacking.slice(0, 5).join(', ')}`);
      else console.log(`stills: ${name}: the kit's ${kitFiles.size} files answered`);
    };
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
        const moments = [...new Set(readdirSync(at(`src/ui/layouts/${screen}`)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)))].filter((m) => !only.has(screen) || only.get(screen).includes(m));
        if (moments.length === 0 && size === '' && !only.has(screen)) missed.push(`${screen}: no file of the family ${family} (${name})`);
        for (const moment of moments) {
          await p.page.evaluate(([s, m]) => window.showcase.openScreen(s, m), [screen, moment]);
          await p.page.evaluate(() => window.showcase.renderGame());
          await kitLoaded();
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
