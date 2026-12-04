// THE PIXELS OF WHAT THE KIT'S COUNT CALLS DRAWN (O500; the lead's rule of Dec 3, 2026, 6:48 PM MT: a by_code
// row counts as drawn where "a still (or the draw calls of one) shows paint from it"; a state where "the
// painter has a treatment for it that changes at least one px against the part's plain state"). The test
// (tests/ui/kit_lacking.test.ts) reads the painter's draw calls in node, which has no canvas; this tool reads
// the canvas. It builds tests/ui/stills/drawn3.entry.ts beside the committed kit's pictures, asks for every
// part the carried layouts name that has no row and every state no row names a part for, each in the first box
// a layout gives it, and prints for each the px counted and what the reader says (tests/ui/fit/drawn.ts). It
// ends with 1 where the reader calls drawn what paints or changes no px, or the other way about. Not a test
// and not a part of the site.
//   node tests/ui/stills/drawn3.mjs
import { existsSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at } from '../../../tools/lib.mjs';
import { launch, serveDist } from '../../../tools/browser.mjs';

const LAYOUTS = at('src/ui/layouts');
const register = JSON.parse(readFileSync(at('public/assets/ui/kit/register.json'), 'utf8'));
const cases = new Map();
const walk = (elements) => {
  for (const el of elements) {
    if (el.part !== undefined) {
      const row = register.parts[el.part];
      const names = [];
      if (row === undefined) names.push(el.part);
      if (el.state !== undefined && row?.states?.[el.state] === undefined) names.push(`${el.part} | ${el.state}`);
      for (const name of names) {
        const held = cases.get(name) ?? { part: el.part, ...(name === el.part ? {} : { state: el.state }), elements: 0 };
        held.elements += 1;
        if (held.width === undefined && el.box !== undefined && el.box[2] > 0 && el.box[3] > 0) [held.width, held.height] = [el.box[2], el.box[3]];
        cases.set(name, held);
      }
    }
    walk(el.children ?? []);
  }
};
for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  for (const name of readdirSync(`${LAYOUTS}/${screen}`).filter((n) => n.endsWith('.json')).sort()) walk(JSON.parse(readFileSync(`${LAYOUTS}/${screen}/${name}`, 'utf8')).elements);
}
const asked = [...cases.values()].filter((one) => one.width !== undefined);
console.log(`drawn3: ${cases.size} names (parts with no row, states with no part named); ${asked.length} with a box of their own in some layout`);

const SITE = at('out/work/drawn3');
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/drawn3.entry.ts'), formats: ['es'], fileName: () => 'drawn.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script type="module" src="drawn.js"></script>');
writeFileSync(`${SITE}/cases.json`, JSON.stringify(asked.map(({ part, state, width, height }) => ({ part, ...(state === undefined ? {} : { state }), width, height }))));
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
const site = await serveDist(SITE);
const { browser } = await launch();
let wrong = 0;
try {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })).newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  page.on('response', (r) => { if (r.status() >= 400) faults.push(`${r.status()} ${r.url()}`); });
  await page.goto(site.url, { waitUntil: 'load' });
  const { rows, faults: kitFaults } = await page.evaluate(() => window.look);
  for (const row of rows) {
    const name = row.state === undefined ? row.part : `${row.part} | ${row.state}`;
    const agrees = row.drawn === row.px > 0;
    if (!agrees) wrong += 1;
    console.log(`drawn3: ${name}\t${cases.get(name).elements} elements\tbox ${row.width} x ${row.height}\t${row.state === undefined ? 'px painted' : 'px changed by the state'} ${row.px} of ${row.of} (the plain part paints ${row.plain})\treader: ${row.drawn ? 'drawn' : 'NOT DRAWN'}, ${row.how}${agrees ? '' : '\tDISAGREE'}`);
  }
  console.log(`drawn3: ${rows.length} looked at; the reader and the pixels disagree on ${wrong}; page faults ${faults.length}${faults.length > 0 ? `: ${faults.slice(0, 6).join(' | ')}` : ''}; pictures of the kit that did not load ${kitFaults.length}`);
  if (faults.length > 0 || kitFaults.length > 0) wrong += 1;
} finally {
  await browser.close();
  await site.close();
}
process.exit(wrong === 0 ? 0 : 1);
