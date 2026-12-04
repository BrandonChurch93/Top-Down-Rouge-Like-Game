// A look at the kept bytes of the kit's loader in a browser (src/ui/paint.ts `keptIo`; O732): builds
// tests/ui/stills/kept3.entry.ts beside the committed kit's pictures, begins and ends three rides, and prints
// for each how long the menus' pictures took to come back (the decode of their files, on this machine) and how
// many files the page asked of the server meanwhile, counted twice: by the page and by this tool. Not a test
// and not a part of the site.
//   node tests/ui/stills/kept3.mjs
import { existsSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at } from '../../../tools/lib.mjs';
import { launch, serveDist } from '../../../tools/browser.mjs';

const SITE = at('out/work/kept3');
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/kept3.entry.ts'), formats: ['es'], fileName: () => 'kept.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script type="module" src="kept.js"></script>');
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
const site = await serveDist(SITE);
const { browser } = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 })).newPage();
  // The browser's own store of files is off, as on a first visit: a file asked again is a file fetched again.
  const session = await page.context().newCDPSession(page);
  await session.send('Network.setCacheDisabled', { cacheDisabled: true });
  const faults = [];
  const asked = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  page.on('request', (r) => asked.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) faults.push(`${r.status()} ${r.url()}`); });
  await page.goto(site.url, { waitUntil: 'load' });
  const result = await page.evaluate(() => window.result);
  console.log(`kept3: ${JSON.stringify(result)}`);
  console.log(`kept3: the page asked ${asked.length} files of the server in the boot and three rides, ${asked.filter((url) => asked.indexOf(url) !== asked.lastIndexOf(url)).length} of them more than once`);
  const same = await page.evaluate(() => window.compare());
  console.log(`kept3: beside the canvas's own loader (which fetches each again): ${JSON.stringify(same)}`);
  console.log(`kept3: page faults ${faults.length}${faults.length > 0 ? `: ${faults.slice(0, 6).join(' | ')}` : ''}`);
} finally {
  await browser.close();
  await site.close();
}
