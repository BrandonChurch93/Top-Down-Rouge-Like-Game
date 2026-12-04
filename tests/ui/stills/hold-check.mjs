// A look at the kit's holding in a browser (src/ui/paint.ts `Kit.hold`): the committed pictures on a WebGL canvas,
// every second picture's row given the word "menus" by the check; counts gl.deleteTexture when a ride begins and
// the sprites drawn before, in and after it. Not a test and not a part of the site.
//   node tests/ui/stills/hold-check.mjs
import { existsSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at } from '../../../tools/lib.mjs';
import { launch, serveDist } from '../../../tools/browser.mjs';

const SITE = at('out/work/hold/site');
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/hold-check.entry.ts'), formats: ['es'], fileName: () => 'hold.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><script type="module" src="hold.js"></script>');
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
const site = await serveDist(SITE);
const { browser } = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 1100, height: 600 }, deviceScaleFactor: 1 })).newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  // The browser asks every page for its icon; this one has none. Any other address not found is a fault.
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) faults.push(`${r.status()} ${r.url()}`); });
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !m.text().startsWith('Failed to load resource')) faults.push(`${m.type()}: ${m.text()}`); });
  await page.goto(site.url, { waitUntil: 'load' });
  const result = await page.evaluate(() => window.result);
  console.log(`hold-check: ${JSON.stringify(result)}`);
  console.log(`hold-check: page faults ${faults.length}${faults.length > 0 ? `: ${faults.slice(0, 6).join(' | ')}` : ''}`);
  await page.screenshot({ path: at('out/work/hold/after.png') });
} finally {
  await browser.close();
  await site.close();
}
