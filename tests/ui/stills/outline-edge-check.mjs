// A check on a real canvas, in a browser, of two things a player sees in every fight (the lead's order of Dec 5,
// 2026, 11:40 AM MT; O1631 and O1624). It builds tests/ui/stills/outline-edge.entry.ts (the composer and the
// painter themselves) beside the kit's pictures and reads the drawn dots in the four reference windows:
//   (A) THE OUTLINE: each digit of the HUD's outlined words (the clock, the health figure) at the word's own
//       size, with its stroke: no painted dot stands further out of the glyph's own box than the stroke's width,
//       on any side ("no painted pixel stands above the glyphs own top plus the strokes width").
//   (B) THE EDGE: every carried layout with an edge of side fades (the boss's warning, the teaching captions):
//       the drawn strength at four depths of each band falls, and it ends at nothing with no hard inner edge.
// Stills of each window go to out/work/outline-edge/ (not committed). Exit 1 when a line fails. Not a part of
// `npm test` (vitest has no canvas; tests/ui/outline-join.test.ts and tests/ui/edge.test.ts hold the same there).
//   node tests/ui/stills/outline-edge-check.mjs
import { existsSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at, config } from '../../../tools/lib.mjs';
import { launch, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const SITE = at('out/work/outline-edge/site');
const OUT = 'out/work/outline-edge';
/** A dot of the canvas: what a box of whole dots can be off by. */
const GRAIN = 1;
/** The depths a band's strength is read at, from the border inward. */
const DEPTHS = 4;
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/outline-edge.entry.ts'), formats: ['es'], fileName: () => 'check.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><script type="module" src="check.js"></script>');
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
mkdirSync(OUT, { recursive: true });
const site = await serveDist(SITE);
const { browser } = await launch();
const failed = [];
let glyphs = 0;
let bands = 0;
let files = 0;
try {
  for (const [name, { width, height }] of Object.entries(windowsOf(config()))) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) faults.push(m.text()); });
    await page.goto(`${site.url}?window=${name}`, { waitUntil: 'load' });
    await page.evaluate(() => window.check.ready);

    // (A) The outline.
    const cells = await page.evaluate(() => window.check.outlines(true));
    await page.screenshot({ path: `${OUT}/outline_${name}.png` });
    let worst = { over: -Infinity };
    for (const cell of cells) {
      glyphs += 1;
      const what = `${name}: "${cell.glyph}" of "${cell.word}" at ${cell.sizePx} px, stroke ${cell.strokePx.toFixed(2)} px`;
      if (cell.own === null || cell.outlined === null) { failed.push(`${what}: not drawn`); continue; }
      const out = { top: cell.own.top - cell.outlined.top, left: cell.own.left - cell.outlined.left, right: cell.outlined.right - cell.own.right, bottom: cell.outlined.bottom - cell.own.bottom };
      const [side, over] = Object.entries(out).sort((a, b) => b[1] - a[1])[0];
      if (over > worst.over) worst = { over, side, what, strokes: over / cell.strokePx };
      if (over > cell.strokePx + GRAIN) failed.push(`${what}: the outline stands ${over} px out of the glyph at its ${side} (${(over / cell.strokePx).toFixed(2)} strokes; all sides ${JSON.stringify(out)})`);
    }
    console.log(`outline ${name}: ${cells.length} glyphs; furthest out ${worst.over} px at the ${worst.side} (${worst.strokes?.toFixed(2)} strokes), ${worst.what}`);

    // (B) The edge.
    const paths = await page.evaluate(() => window.check.edgeFiles());
    for (const path of paths) {
      files += 1;
      const leaf = path.split('/').slice(-2).join('/');
      const read = await page.evaluate((p) => window.check.edge(p), path);
      if (path === paths[0]) await page.screenshot({ path: `${OUT}/edge_${name}.png` });
      if (read.length === 0) failed.push(`${name} ${leaf}: no band of the edge was laid`);
      for (const band of read) {
        bands += 1;
        const what = `${name} ${leaf} ${band.side}, ${band.depthPx} px deep, the colour's own strength ${band.own}`;
        const inside = band.across.slice(0, band.depthPx);
        const depths = Array.from({ length: DEPTHS }, (_, i) => inside[Math.floor((i * band.depthPx) / DEPTHS)]);
        const last = inside[inside.length - 1];
        // The greatest step between two dots side by side, the first dot past the band included: a hard edge is one great step.
        const step = Math.max(...band.across.slice(1).map((s, i) => Math.abs(s - band.across[i])));
        const told = `at ${DEPTHS} depths ${JSON.stringify(depths)}, the innermost dot ${last}, the greatest step ${step}`;
        if (path === paths[0]) console.log(`edge ${what}: ${told}`);
        if (!depths.every((s, i) => i === 0 || s < depths[i - 1])) failed.push(`${what}: the strength does not fall (${told})`);
        // A fade's own last step is the colour's strength shared among the band's dots; twice that is no fade's step.
        if (last > (2 * band.own) / band.depthPx + GRAIN) failed.push(`${what}: it does not end at nothing (${told})`);
        if (step > (2 * band.own) / band.depthPx + GRAIN) failed.push(`${what}: a hard edge (${told})`);
      }
    }
    if (faults.length > 0) failed.push(`${name}: page faults: ${faults.slice(0, 4).join(' | ')}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
for (const line of failed.slice(0, 40)) console.log(`FAIL ${line}`);
console.log(`outline-edge-check: ${glyphs} glyphs, ${bands} bands of ${files} files in the four windows; ${failed.length} failed`);
process.exit(failed.length > 0 ? 1 : 0);
