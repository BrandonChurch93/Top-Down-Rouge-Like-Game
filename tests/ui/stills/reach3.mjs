// A look at the head words that took their word's width into their panel's padding (HIS RULING, the manager,
// BUILD-32 point 1 (g); src/ui/own-words.ts `reachHead`): builds tests/ui/stills/reach3.entry.ts beside the
// kit's pictures and takes one still of each place the kept list names (tests/ui/binders/codex_owed.json
// `codex_bestiary_reached`: "<body> | <box> | <family> | <Text size>") in the judged window of its family, into
// out/work/stills/screens-3/reach/, and beside each still the boxes that were laid (a .json). Not a test and not a part of the site.
//   node tests/ui/stills/reach3.mjs
// With BAND=drawn the look reads each frame's band on its cut picture (the record's own walk), names it on a
// register of its own as the register on main will, and the binder lays the page with it: the panel that grows
// (the lead's ruling of Dec 3, 2026, 3:44 PM MT). The stills are then named `_band`, and the bands read are printed.
//   BAND=drawn node tests/ui/stills/reach3.mjs
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at, config } from '../../../tools/lib.mjs';
import { launch, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const SITE = at('out/work/look3');
const OUT = 'out/work/stills/screens-3/reach';
const PCT = 100;
const BAND = process.env.BAND === 'drawn';
const rules = JSON.parse(readFileSync(at('src/data/ui/rules.json'), 'utf8'));
const places = JSON.parse(readFileSync(at('tests/ui/binders/codex_owed.json'), 'utf8')).codex_bestiary_reached.map((row) => row.split(' | '));
// The judged window of a family: the one whose size is the family's reference shape at its px a pt.
const windowOf = (family) => Object.entries(windowsOf(config())).find(([, { width, height }]) => {
  const { pt, px_per_pt: px } = rules.shapes[family];
  return pt[0] * px === width && pt[1] * px === height;
});
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/reach3.entry.ts'), formats: ['es'], fileName: () => 'look.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><script type="module" src="look.js"></script>');
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
mkdirSync(OUT, { recursive: true });
const site = await serveDist(SITE);
const { browser } = await launch();
try {
  for (const [body, , family, size] of places) {
    const found = windowOf(family);
    if (found === undefined) { console.log(`no judged window of ${family}`); continue; }
    const [name, { width, height }] = found;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
    const pct = Math.round(Number(size) * PCT);
    await page.goto(`${site.url}?body=${body}&pct=${pct}${BAND ? '&band=drawn' : ''}`, { waitUntil: 'load' });
    const laid = await page.evaluate(() => window.look);
    const path = `${OUT}/${body}_${name}${pct === PCT ? '' : `_t${pct}`}${BAND ? '_band' : ''}.png`;
    if (BAND && body === places[0][0] && size === places[0][3]) console.log(`reach3: the bands read on the cut pictures, px left, top, right, bottom and pt as drawn: ${Object.entries(laid.bands).map(([part, band]) => `${part} ${band.px.join(' ')} (${band.pt.map((n) => n.toFixed(2)).join(' ')})`).join('; ')}`);
    await page.screenshot({ path });
    // What was laid, beside the still: each drawn thing's box in px, to measure the still by.
    writeFileSync(path.replace(/\.png$/, '.json'), JSON.stringify(laid.items));
    console.log(`${path} (${laid.page})${faults.length > 0 ? ` FAULTS ${faults.join(' | ')}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
