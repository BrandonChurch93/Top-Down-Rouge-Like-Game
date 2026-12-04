// Stills of the kit's screens (the HUD, the Level up screen, the chest opening; Victory and Defeat since
// KIT 5) in the four judged windows (config/showcase.json), at the Text size the page opens at:
//   node tests/world/kit/stills.mjs            (or some of: hud level_up chest victory defeat; or `<screen>/<moment>`)
//   node tests/world/kit/stills.mjs --wordless <screen>/<moment> ...   (the same with no word drawn, see below)
// Copied from tests/ui/stills/screens3.mjs (the screens' painter's, as it told Q8 to), with the three screens
// in its list and one Text size. Each moment of a screen's folder that the window's family has is opened from
// outside (window.showcase.openScreen) and drawn to out/work/stills/kit/<screen>/<moment>_<window>.png. The
// build is made first if it is not there, so public/assets/ui/ must be written (node pipeline/art/ui_kit.mjs).
// Nothing is typed of the game: the windows are the config's, the moments are the files of src/ui/layouts/.
// Not a test: the proof sheets of assets-src/ui-kit/proof/ are composed from these (proof_screens.py).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { at, config, ROOT } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';
import { SCREENS } from '../../../pipeline/art/ui_kit.mjs';

// An asking of `<screen>/<moment>` draws that moment alone of that screen (more than one may be asked of a screen).
// `--wordless` draws the same moments with no word on them, into out/work/stills/kit-wordless/: the page's
// canvases are told to draw no text (fillText and strokeText of the 2D context answer nothing), so the plates
// stand bare and a proof finds the words as what differs between the two stills (proof_dead_live.py).
const WORDLESS = process.argv.includes('--wordless');
// `--whole <part>` draws the same moments with every piece of that part at its whole amount (a fill's `amount`
// is its share of its well: SHARE_WHOLE), into out/work/stills/kit-whole/. No layout of the screens holds a
// bar at its whole, and a ride's bar is whole for no step (the level is given at once), so the end of a
// whole fill against its well can be seen this way alone. The page is then the game's served from the source
// by the pinned Vite, and the layout's file is answered with that one field changed as it is read: it is the
// tool's trial of the painter, NOT a moment of the game, and its stills are named so.
const WHOLE_AT = process.argv.indexOf('--whole');
const WHOLE = WHOLE_AT < 0 ? null : process.argv[WHOLE_AT + 1];
const SHARE_WHOLE = 1;
// `--without <word>[,<word>...]` draws the same moments with some elements left out, into out/work/stills/kit-without/:
// an element whose `part` is one of the words, or whose `name` holds one, is not drawn, nor what it holds. Served
// from the source as `--whole` is. It is the ground a look sheet lays an offered picture on (proof_looks.py), so
// that the sheet need not rub out what the game draws there today: the tool's trial, NOT a moment of the game.
const WITHOUT_AT = process.argv.indexOf('--without');
const WITHOUT = WITHOUT_AT < 0 ? null : process.argv[WITHOUT_AT + 1].split(',');
const FLAGS = ['--wordless', '--whole', '--without'];
const asked = process.argv.slice(2).filter((a, i) => !FLAGS.includes(a) && !(WHOLE !== null && i === WHOLE_AT - 1) && !(WITHOUT !== null && i === WITHOUT_AT - 1));
const only = new Map();
for (const a of asked) { const [screen, moment] = a.split('/'); if (moment !== undefined) only.set(screen, [...(only.get(screen) ?? []), moment]); }
const screens = asked.length > 0 ? [...new Set(asked.map((a) => a.split('/')[0]))] : SCREENS;
const windows = windowsOf(config());
const OUT = WITHOUT !== null ? 'out/work/stills/kit-without' : WHOLE !== null ? 'out/work/stills/kit-whole' : WORDLESS ? 'out/work/stills/kit-wordless' : 'out/work/stills/kit';
const FROM_SOURCE = WHOLE !== null || WITHOUT !== null;

// The kit's files, as the register names them: a still is drawn only after the page has been answered for
// every one (the painter loads them after its first use, each on its own, and draws a part's stand-in until
// its picture is there). A file that fails is said, never passed over.
const REGISTER = 'public/assets/ui/kit/register.json';
const register = existsSync(at(REGISTER)) ? JSON.parse(readFileSync(at(REGISTER), 'utf8')) : { parts: {}, fonts: {} };
const kitFiles = new Set([...Object.values(register.parts), ...Object.values(register.fonts)].map((row) => row.file));
const WAIT_MS = 20000;
const STEP_MS = 100;

/** The layout's file with every piece of the part at its whole amount; the count of the pieces changed. */
function wholeOf(text) {
  const layout = JSON.parse(text);
  let changed = 0;
  const walk = (o) => {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (o === null || typeof o !== 'object') return;
    if (o.part === WHOLE && typeof o.amount === 'number') { o.amount = SHARE_WHOLE; changed += 1; }
    Object.values(o).forEach(walk);
  };
  walk(layout);
  return { text: JSON.stringify(layout), changed };
}
/** The layout's file without the elements `--without` names; the count of the elements left out. */
function withoutOf(text) {
  const layout = JSON.parse(text);
  let left = 0;
  const out = (el) => el !== null && typeof el === 'object' && (WITHOUT.includes(el.part) || (typeof el.name === 'string' && WITHOUT.some((w) => el.name.includes(w))));
  const walk = (o) => {
    if (Array.isArray(o)) {
      for (let i = o.length - 1; i >= 0; i -= 1) { if (out(o[i])) { o.splice(i, 1); left += 1; } else walk(o[i]); }
      return;
    }
    if (o === null || typeof o !== 'object') return;
    Object.values(o).forEach(walk);
  };
  walk(layout);
  return { text: JSON.stringify(layout), changed: left };
}
let wholeChanged = 0;
/** The game's page from the source, a layout's file answered through `wholeOf`. */
async function serveWhole() {
  const server = await createServer({
    configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
    cacheDir: at(`${OUT}/.vite`),
    plugins: [{
      name: 'kit-whole-amount',
      enforce: 'pre',
      transform(code, id) {
        const file = id.split('?')[0];
        if (!file.endsWith('.json') || !file.includes('/src/ui/layouts/')) return null;
        const whole = WITHOUT !== null ? withoutOf(code) : wholeOf(code);
        wholeChanged += whole.changed;
        return { code: whole.text, map: null };
      },
    }],
  });
  await server.listen();
  return { url: `http://127.0.0.1:${server.httpServer.address().port}/`, close: () => server.close() };
}

if (!FROM_SOURCE) ensureBuilt();
const site = !FROM_SOURCE ? await serveDist() : await serveWhole();
const { browser } = await launch();
let made = 0;
const missed = [];
try {
  for (const [name, { width, height }] of Object.entries(windows)) {
    const p = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
    if (WORDLESS) await p.page.addInitScript(() => {
      for (const kind of [globalThis.CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D]) {
        if (kind === undefined) continue;
        kind.prototype.fillText = () => {};
        kind.prototype.strokeText = () => {};
      }
    });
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
          // the controls of the moment as the page holds them (window.showcase.controls(): id, box in the still's
          // pixels, live or not) and the window's family of layouts, beside the still: a proof finds a button on
          // the still by these, not by a typed place
          const controls = await p.page.evaluate(() => window.showcase.controls());
          writeFileSync(at(`${OUT}/${screen}/${moment}_${name}${tail}.controls.json`), `${JSON.stringify({ family, controls }, null, 1)}\n`);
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
if (WITHOUT !== null) console.log(`stills: ${wholeChanged} elements of ${WITHOUT.join(', ')} left out (${wholeChanged === 0 ? 'NONE: these stills leave nothing out' : 'the tool\'s trial, not a moment of the game'})`);
else if (WHOLE !== null) console.log(`stills: ${wholeChanged} pieces of ${WHOLE} answered at their whole amount (${wholeChanged === 0 ? 'NONE: these are not stills of a whole fill' : 'the tool\'s trial, not a moment of the game'})`);
for (const m of missed) console.log(`stills: ${m}`);
