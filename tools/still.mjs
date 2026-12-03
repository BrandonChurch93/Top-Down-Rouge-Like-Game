// npm run still: one frame of the test scene in a window, as a PNG in out/work/stills/.
//   npm run still -- --window wide --frame 120
//   --diagnostic standins     a diagnostic view
//   --out <file>              another place for the PNG (the PSNR frame of out/psnr/ is made so)
//   --gpu                     draw on the graphics card, not in software
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { args, at, config, mt } from './lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, record, serveDist } from './browser.mjs';
import { windowsOf } from '../src/core/config.mjs';

const a = args();
const cfg = config();
const windows = windowsOf(cfg);
const name = typeof a.window === 'string' ? a.window : cfg.formats.game[0];
const frame = a.frame === undefined ? 0 : Number(a.frame);
const diagnostic = typeof a.diagnostic === 'string' ? a.diagnostic : null;
if (!windows[name]) { console.error(`still: there is no window "${name}". The windows are: ${Object.keys(windows).join(', ')}.`); process.exit(1); }
if (!Number.isInteger(frame) || frame < 0) { console.error('still: --frame is a whole number from 0 up.'); process.exit(1); }

try {
  ensureBuilt();
  const { width, height } = windows[name];
  const out = typeof a.out === 'string' ? a.out : `out/work/stills/test-scene-${name}-frame-${frame}${diagnostic ? `-${diagnostic}` : ''}.png`;
  const site = await serveDist();
  const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
  try {
    const p = await openPage(browser, site.url, { width, height, mode: 'capture', window: name, diagnostic });
    if (diagnostic) await p.page.evaluate((d) => window.showcase.setDiagnostic(d), diagnostic);
    const report = await p.page.evaluate((f) => window.showcase.renderFrame(f), frame);
    const bytes = pngBytes(await p.page.evaluate((f) => window.showcase.framePng(f), frame));
    const info = await p.page.evaluate(() => window.showcase.info());
    mkdirSync(dirname(at(out)), { recursive: true });
    writeFileSync(at(out), bytes);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    if (!out.startsWith('out/psnr/')) {
      writeFileSync(at(`${out}.json`), JSON.stringify(record({
        made: mt(), scene: 'test', window: name, width, height, frame, diagnostic, mode: 'capture', format: info.format, tier: info.tier,
        sha256, browser: version, drawing, hashes: info.hashes, outsideRequests: p.outside,
      }), null, 2) + '\n');
    }
    console.log(`still: ${out}  ${width}x${height}  frame ${frame}  enemies alive ${report.enemiesAlive} (cap ${report.cap}, row ${report.capRow})  sha256 ${sha256}`);
    console.log(`still: browser ${version}, drawn in ${drawing}; requests to another site: ${p.outside.length}`);
    await p.close();
  } finally {
    await browser.close();
    await site.close();
  }
} catch (e) {
  console.error(`still: ${e.message ?? e}`);
  process.exit(1);
}
