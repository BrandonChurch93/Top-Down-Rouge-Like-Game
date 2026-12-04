// A look at the words' treatments alone: builds tests/ui/stills/words3.entry.ts beside the kit's pictures and
// takes one still a window into out/work/stills/screens-3/words/. Not a test and not a part of the site.
//   node tests/ui/stills/words3.mjs
import { existsSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at, config } from '../../../tools/lib.mjs';
import { launch, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const SITE = at('out/work/look3');
const OUT = 'out/work/stills/screens-3/words';
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/words3.entry.ts'), formats: ['es'], fileName: () => 'look.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><script type="module" src="look.js"></script>');
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
mkdirSync(OUT, { recursive: true });
const site = await serveDist(SITE);
const { browser } = await launch();
try {
  for (const [name, { width, height }] of Object.entries(windowsOf(config()))) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
    // The dressed treatments; then the treatments in one colour with their shadow, at a made-up 3 px a layout unit.
    for (const [look, query] of [['words', ''], ['plain', '?unit=3']]) {
      await page.goto(site.url + query, { waitUntil: 'load' });
      await page.evaluate(() => window.look);
      await page.screenshot({ path: `${OUT}/${look}_${name}.png` });
      console.log(`${OUT}/${look}_${name}.png${faults.length > 0 ? ` FAULTS ${faults.join(' | ')}` : ''}`);
    }
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
