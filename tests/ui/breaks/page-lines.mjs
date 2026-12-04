// The lines the page gives every word of the carried layouts today: builds tests/ui/breaks/page-lines.entry.ts
// beside the kit's face, composes every file of src/ui/layouts/ in a browser and writes a line a file to
// out/work/breaks/page.jsonl (read by tests/ui/breaks/record-lines.py). Not a test and not a part of the site.
//   node tests/ui/breaks/page-lines.mjs
import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at } from '../../../tools/lib.mjs';
import { launch, serveDist } from '../../../tools/browser.mjs';

const SITE = at('out/work/breaks/site');
const OUT = at('out/work/breaks');
const LAYOUTS = at('src/ui/layouts');
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/breaks/page-lines.entry.ts'), formats: ['es'], fileName: () => 'rows.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><script type="module" src="rows.js"></script>');
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
mkdirSync(OUT, { recursive: true });
const site = await serveDist(SITE);
const { browser } = await launch();
const out = createWriteStream(`${OUT}/page.jsonl`);
let files = 0, words = 0;
try {
  const page = await (await browser.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 })).newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  await page.goto(site.url, { waitUntil: 'load' });
  await page.evaluate(() => window.ready);
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const names = readdirSync(`${LAYOUTS}/${screen}`).filter((f) => f.endsWith('.json')).sort();
    const held = names.map((name) => JSON.parse(readFileSync(`${LAYOUTS}/${screen}/${name}`, 'utf8')));
    const rows = await page.evaluate((list) => window.rowsOf(list), held);
    rows.forEach((row, i) => {
      out.write(`${JSON.stringify({ screen, name: names[i], shape: held[i].shape, text_scale: held[i].text_scale, ...row })}\n`);
      files += 1; words += row.items.length;
    });
  }
  console.log(`page-lines: ${files} files, ${words} words drawn${faults.length > 0 ? `; FAULTS ${faults.join(' | ')}` : ''}`);
} finally {
  await new Promise((done) => out.end(done));
  await browser.close();
  await site.close();
}
