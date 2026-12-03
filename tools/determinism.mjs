// npm run determinism: frame B drawn after frame A equals frame B drawn on a fresh load, byte for byte.
//   --a 37 --b 120     the two frames       --window <name>   one window (default: all four)
// Each window: load, draw A, draw B and keep its PNG; load again in a new page, draw B alone; compare.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { args, at, config, mt } from './lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, record, serveDist } from './browser.mjs';
import { windowsOf } from '../src/core/config.mjs';

const a = args();
const cfg = config();
const windows = windowsOf(cfg);
const names = typeof a.window === 'string' ? [a.window] : cfg.formats.game;
const A = a.a === undefined ? 37 : Number(a.a);
const B = a.b === undefined ? 120 : Number(a.b);
const sha = (b) => createHash('sha256').update(b).digest('hex');

try {
  ensureBuilt();
  const site = await serveDist();
  const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
  const results = [];
  let failed = 0;
  try {
    for (const name of names) {
      if (!windows[name]) throw new Error(`there is no window "${name}"`);
      const { width, height } = windows[name];
      const first = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
      const afterA = pngBytes(await first.page.evaluate(async ({ A, B }) => {
        await window.showcase.renderFrame(A);
        // A change of the view and back, so the proof also covers state a diagnostic could leave.
        window.showcase.setDiagnostic('standins');
        await window.showcase.renderFrame(A + 1);
        window.showcase.setDiagnostic('none');
        return window.showcase.framePng(B);
      }, { A, B }));
      const frameA = pngBytes(await first.page.evaluate((f) => window.showcase.framePng(f), A));
      await first.close();
      const second = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
      const alone = pngBytes(await second.page.evaluate((f) => window.showcase.framePng(f), B));
      await second.close();
      const equal = Buffer.compare(afterA, alone) === 0;
      const moves = Buffer.compare(frameA, alone) !== 0;
      if (!equal || !moves) {
        failed++;
        mkdirSync(at('out/work/determinism'), { recursive: true });
        writeFileSync(at(`out/work/determinism/${name}-frame-${B}-after-${A}.png`), afterA);
        writeFileSync(at(`out/work/determinism/${name}-frame-${B}-alone.png`), alone);
      }
      results.push({ window: name, width, height, a: A, b: B, equal, framesDiffer: moves, bytes: alone.length, sha256AfterA: sha(afterA), sha256Alone: sha(alone) });
      console.log(`determinism: ${equal && moves ? 'PASS' : 'FAIL'}  ${name} ${width}x${height}: frame ${B} after frame ${A} ${equal ? 'equals' : 'DIFFERS FROM'} frame ${B} on a fresh load (${alone.length} bytes, sha256 ${sha(alone)}); frame ${A} ${moves ? 'differs from' : 'EQUALS'} frame ${B}`);
    }
  } finally {
    await browser.close();
    await site.close();
  }
  mkdirSync(at('out/work/determinism'), { recursive: true });
  writeFileSync(at('out/work/determinism/determinism.json'), JSON.stringify(record({ made: mt(), browser: version, drawing, results }), null, 2) + '\n');
  console.log(`determinism: ${failed ? 'FAIL' : 'PASS'}  ${results.length - failed} of ${results.length} windows equal byte for byte (browser ${version}, drawn in ${drawing})`);
  if (failed) process.exit(1);
} catch (e) {
  console.error(`determinism: ${e.message ?? e}`);
  process.exit(1);
}
