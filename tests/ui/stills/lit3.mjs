// A check on the DRAWN picture that the painter draws an `hl` word in the `hl` colour (the lead's ruling of
// Dec 4, 2026, 5:09 AM MT; compose.py l.955): builds tests/ui/stills/lit3.entry.ts beside the kit's pictures,
// opens it in the four judged windows and reads what the page counted of its own pixels. For every words
// element of the carried layouts that holds `hl` (found by a walk of src/ui/layouts, none named here), laid
// PLAIN, LIT and WHOLE (see the entry): some px of LIT are WHOLE's (the lit letters), some are PLAIN's (the
// rest of the sentence), and none is neither. Exit 1 where one fails. A still a window goes to
// out/work/stills/screens-3/lit/. Not a test of `npm test` and not a part of the site.
//   node tests/ui/stills/lit3.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at, config } from '../../../tools/lib.mjs';
import { launch, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const LAYOUTS = at('src/ui/layouts');
const cases = [];
const each = (o, found) => { if (Array.isArray(o)) o.forEach((x) => each(x, found)); else if (o !== null && typeof o === 'object') { if (Array.isArray(o.hl) && o.hl.length > 0 && Array.isArray(o.box)) found(o); Object.values(o).forEach((x) => each(x, found)); } };
for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  for (const name of readdirSync(`${LAYOUTS}/${screen}`).filter((f) => f.endsWith('.json')).sort()) {
    const text = readFileSync(`${LAYOUTS}/${screen}/${name}`, 'utf8');
    if (!text.includes('"hl"')) continue;
    const file = JSON.parse(text);
    each(file.elements, (el) => cases.push({ name: `${screen}/${name}: ${el.name}`, file: { shape: file.shape, text_scale: file.text_scale }, el }));
  }
}
console.log(`lit3: ${cases.length} elements of the carried layouts hold \`hl\``);
if (cases.length === 0) process.exit(1);

const SITE = at('out/work/lit3');
const OUT = 'out/work/stills/screens-3/lit';
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/lit3.entry.ts'), formats: ['es'], fileName: () => 'lit.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><script type="module" src="lit.js"></script>');
writeFileSync(`${SITE}/cases.json`, JSON.stringify(cases));
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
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
    await page.goto(site.url, { waitUntil: 'load' });
    const { rows, faults: kitFaults } = await page.evaluate(() => window.look);
    await page.screenshot({ path: `${OUT}/lit_${name}.png` });
    let bad = 0;
    for (const row of rows) {
      const ok = row.lit > 0 && row.kept > 0 && row.stray === 0 && row.letters > 0;
      if (!ok) bad += 1;
      console.log(`lit3: ${name}\t${ok ? 'ok ' : 'FAIL'}\t${row.name} (${row.look}; ${row.lines} lines)\tpx of letters ${row.letters}; of LIT as WHOLE ${row.lit}, as PLAIN ${row.kept}, as neither ${row.stray}`);
    }
    if (faults.length > 0 || kitFaults.length > 0) bad += 1;
    wrong += bad;
    console.log(`lit3: ${name}: ${rows.length} looked at, ${bad} failed; page faults ${faults.length}${faults.length > 0 ? `: ${faults.slice(0, 4).join(' | ')}` : ''}; kit faults ${kitFaults.length}; still ${OUT}/lit_${name}.png`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
process.exit(wrong === 0 ? 0 : 1);
