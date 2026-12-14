// A STILL OF A FILLED SLOT BESIDE AN EMPTY ONE (the keeper's row O500, what is left of it: `slot | filled`, a
// state the styles give no look of its own; tests/ui/kit_lacking.test.ts counts its elements, tests/ui/fit/
// drawn.ts calls it `no_look`): builds tests/ui/stills/slot3.entry.ts beside the kit's pictures, opens it in the
// four judged windows and, for the first carried file by name of each screen and of the window's family that
// holds a slot in the state `filled` and a slot in no state (found by a walk of src/ui/layouts, none named
// here), reads what the page counted: the pixels in which the two differ AS COMPOSED and in which the two
// PLATES ALONE differ. A sheet a window goes to out/work/stills/screens-3/slot/: a row a file, EMPTY then FILLED
// as composed, then the two plates alone. The sheet sets two states side by side, so the tool ends with 1 where
// the two as composed are one picture to the pixel (the sheet would prove nothing), where a picture did not
// stand when laid again, or where the page or the kit names a fault. That the plates alone differ or not is the
// FINDING, printed, and fails nothing. Not a test of `npm test` and not a part of the site.
//   node tests/ui/stills/slot3.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at, config } from '../../../tools/lib.mjs';
import { launch, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const [PART, STATE] = ['slot', 'filled'];
const LAYOUTS = at('src/ui/layouts');
const cases = [];
const count = (o, tally) => { if (Array.isArray(o)) o.forEach((x) => count(x, tally)); else if (o !== null && typeof o === 'object') { if (o.part === PART) { if (o.state === STATE) tally.filled += 1; else if (o.state === undefined) tally.empty += 1; } Object.values(o).forEach((x) => count(x, tally)); } return tally; };
for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  const taken = new Set();
  for (const name of readdirSync(`${LAYOUTS}/${screen}`).filter((f) => f.endsWith('.json')).sort()) {
    const text = readFileSync(`${LAYOUTS}/${screen}/${name}`, 'utf8');
    if (!text.includes(`"${PART}"`)) continue;
    const file = JSON.parse(text);
    if (taken.has(file.shape)) continue;
    const tally = count(file.elements, { filled: 0, empty: 0 });
    if (tally.filled === 0 || tally.empty === 0) continue;
    taken.add(file.shape);
    cases.push({ path: `${screen}/${name}`, shape: file.shape, part: PART, state: STATE });
  }
}
console.log(`slot3: ${cases.length} carried layouts taken, the first of each screen and family that holds \`${PART} | ${STATE}\` and a \`${PART}\` in no state`);
if (cases.length === 0) process.exit(1);

const SITE = at('out/work/slot3');
const OUT = 'out/work/stills/screens-3/slot';
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/slot3.entry.ts'), formats: ['es'], fileName: () => 'slot.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><script type="module" src="slot.js"></script>');
writeFileSync(`${SITE}/cases.json`, JSON.stringify(cases));
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
if (!existsSync(`${SITE}/layouts`)) symlinkSync(LAYOUTS, `${SITE}/layouts`);
mkdirSync(OUT, { recursive: true });
const site = await serveDist(SITE);
const { browser } = await launch();
let wrong = 0;
try {
  for (const [name, { width, height }] of Object.entries(windowsOf(config()))) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
    await page.goto(`${site.url}?window=${name}`, { waitUntil: 'load' });
    const files = await page.evaluate(() => window.slot3.then((f) => f.cases));
    let bad = 0;
    let alike = 0;
    for (let i = 0; i < files.length; i += 1) {
      const row = await page.evaluate(([n]) => window.slot3.then((f) => f.look(n)), [i]);
      if (row === null) { bad += 1; console.log(`slot3: ${name}\tFAIL\t${files[i]}: the composer laid no filled slot or no empty one`); continue; }
      const ok = row.rest && row.composed !== 0;
      if (!ok) bad += 1;
      if (row.plates === 0) alike += 1;
      console.log(`slot3: ${name}\t${ok ? 'ok ' : 'FAIL'}\t${row.name}\tempty ${row.empty.width.toFixed(2)} x ${row.empty.height.toFixed(2)}, filled ${row.filled.width.toFixed(2)} x ${row.filled.height.toFixed(2)}; px read of each ${row.px}; differ AS COMPOSED ${row.composed < 0 ? 'not of one size' : row.composed}; the PLATES ALONE differ in ${row.plates < 0 ? 'not of one size' : row.plates}; stood ${row.rest}`);
    }
    if (files.length > 0) writeFileSync(at(`${OUT}/slot_${name}.png`), pngBytes(await page.evaluate(() => window.slot3.then((f) => f.sheet()))));
    const kitFaults = await page.evaluate(() => window.slot3.then((f) => f.faults()));
    if (faults.length > 0 || kitFaults.length > 0) bad += 1;
    wrong += bad;
    console.log(`slot3: ${name}: ${files.length} files, ${bad} failed; the two plates alone are one picture to the pixel in ${alike}; sheet ${OUT}/slot_${name}.png (a row a file: EMPTY, FILLED as composed, then the plates alone); page faults ${faults.length}${faults.length > 0 ? `: ${faults.slice(0, 4).join(' | ')}` : ''}; kit faults ${kitFaults.length}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
process.exit(wrong === 0 ? 0 : 1);
