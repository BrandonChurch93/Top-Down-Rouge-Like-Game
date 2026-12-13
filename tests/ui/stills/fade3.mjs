// A check on the DRAWN picture of a row that fades at its window's sides (the keeper's row O753; src/ui/compose.ts
// `Item.fade`, src/ui/paint.ts `Faded`, `fadeBands`; research/round7/compose/SCHEMA.md l.627: "the row is clear at
// the window's edge and whole at that width inward, in a straight ramp", "Nothing is laid over the ground"):
// builds tests/ui/stills/fade3.entry.ts beside the kit's pictures, opens it in the four judged windows and reads
// what the page counted of its own pixels. For every carried layout of the window's family that names a `fade`
// (found by a walk of src/ui/layouts, none named here), AT REST and MOVED to the middle of its row's way, laid
// FADED, WHOLE (the fade off) and GONE (the row left out), see the entry: every pixel of FADED in the rows of the
// fade's window stands between GONE and WHOLE at the share of its place in the mask, within the entry's `NEAR`.
// A look FAILS where a pixel is further off, where the three pictures did not stand when laid again, or where a
// ramp it tells has nothing in it that WHOLE and GONE differ by. A window FAILS too where no look measured a
// left ramp or none a right one, and where a MADE CASE (FADED taken from WHOLE, then from GONE) does not fail.
// Exit 1 where one fails. A sheet a window (its first file MOVED: FADED, WHOLE, GONE one under another, then each
// ramp enlarged in the same order) goes to out/work/stills/screens-3/fade/, after the page counted that the
// three differ. Not a test of `npm test` and not a part of the site.
//   node tests/ui/stills/fade3.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at, config } from '../../../tools/lib.mjs';
import { launch, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';

const LAYOUTS = at('src/ui/layouts');
const cases = [];
const fades = (o) => (Array.isArray(o) ? o.some(fades) : o !== null && typeof o === 'object' && ((Array.isArray(o.fade) && o.fade.some((n) => n > 0)) || Object.values(o).some(fades)));
for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  for (const name of readdirSync(`${LAYOUTS}/${screen}`).filter((f) => f.endsWith('.json')).sort()) {
    const text = readFileSync(`${LAYOUTS}/${screen}/${name}`, 'utf8');
    if (!text.includes('"fade"')) continue;
    const file = JSON.parse(text);
    if (fades(file.elements)) cases.push({ path: `${screen}/${name}`, shape: file.shape });
  }
}
console.log(`fade3: ${cases.length} carried layouts name a fade`);
if (cases.length === 0) process.exit(1);

const SITE = at('out/work/fade3');
const OUT = 'out/work/stills/screens-3/fade';
rmSync(SITE, { recursive: true, force: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: true, lib: { entry: at('tests/ui/stills/fade3.entry.ts'), formats: ['es'], fileName: () => 'fade.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><script type="module" src="fade.js"></script>');
writeFileSync(`${SITE}/cases.json`, JSON.stringify(cases));
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
if (!existsSync(`${SITE}/layouts`)) symlinkSync(LAYOUTS, `${SITE}/layouts`);
mkdirSync(OUT, { recursive: true });
const site = await serveDist(SITE);
const { browser } = await launch();
const MADE = ['whole', 'gone'];
const off = (row) => row.offRamp + row.offMiddle + row.offOutside;
// A look holds: the pictures stood, no pixel is off its place's share, and each ramp it tells has something to fade.
const holds = (row) => row.rest && off(row) === 0 && (row.left <= 0 || row.inkLeft > 0) && (row.right <= 0 || row.inkRight > 0) && row.px > 0;
let wrong = 0;
try {
  for (const [name, { width, height }] of Object.entries(windowsOf(config()))) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
    await page.goto(`${site.url}?window=${name}`, { waitUntil: 'load' });
    const { files, near } = await page.evaluate(() => window.fade3.then((f) => ({ files: f.cases, near: f.near })));
    let bad = 0;
    const sum = { looks: 0, px: 0, ramp: 0, ink: 0, between: 0, off: 0, worst: 0, left: 0, right: 0 };
    for (let i = 0; i < files.length; i += 1) {
      for (const moved of [false, true]) {
        const rows = await page.evaluate(([n, m]) => window.fade3.then((f) => f.look(n, m, null)), [i, moved]);
        if (rows.length === 0) { bad += 1; console.log(`fade3: ${name}\tFAIL\t${files[i]} ${moved ? 'MOVED' : 'AT REST'}: the composer told no fade`); }
        for (const row of rows) {
          const ok = holds(row);
          if (!ok) bad += 1;
          sum.looks += 1; sum.px += row.px; sum.ramp += row.rampLeft + row.rampRight; sum.ink += row.inkLeft + row.inkRight; sum.between += row.between; sum.off += off(row); sum.worst = Math.max(sum.worst, row.worst);
          if (row.left > 0 && row.inkLeft > 0) sum.left += 1;
          if (row.right > 0 && row.inkRight > 0) sum.right += 1;
          console.log(`fade3: ${name}\t${ok ? 'ok ' : 'FAIL'}\t${row.name} ${moved ? 'MOVED' : 'AT REST'}\tfade ${row.left}|${row.right} px of a window ${row.rect.width.toFixed(2)} wide; px read ${row.px}; ramp ${row.rampLeft}|${row.rampRight}, with something to fade ${row.inkLeft}|${row.inkRight}, neither WHOLE nor GONE ${row.between}; middle ${row.middle} (${row.middleInk}); outside ${row.outside}; OFF ramp ${row.offRamp}, middle ${row.offMiddle}, outside ${row.offOutside}; furthest ${row.worst.toFixed(2)}${row.worstAt === null ? '' : ` at ${row.worstAt.join(',')}`}; stood ${row.rest}`);
        }
      }
    }
    // The made cases, on the window's first file moved: FADED taken from another picture must fail.
    for (const made of MADE) {
      const rows = files.length === 0 ? [] : await page.evaluate(([m]) => window.fade3.then((f) => f.look(0, true, m)), [made]);
      const failed = rows.filter((row) => !holds(row)).length;
      if (rows.length === 0 || failed !== rows.length) bad += 1;
      console.log(`fade3: ${name}\tMADE CASE, FADED taken from ${made.toUpperCase()}: ${failed} of ${rows.length} looks fail (${rows.map((row) => `OFF ramp ${row.offRamp}, middle ${row.offMiddle}, outside ${row.offOutside}, furthest ${row.worst.toFixed(2)}`).join('; ')})${rows.length > 0 && failed === rows.length ? '' : '\tFAIL: the look has no teeth'}`);
    }
    if (files.length > 0) {
      const { url, differ } = await page.evaluate(() => window.fade3.then((f) => f.sheet(0, true)));
      const proved = differ.every((n) => n > 0);
      if (!proved) bad += 1;
      writeFileSync(at(`${OUT}/fade_${name}.png`), pngBytes(url));
      console.log(`fade3: ${name}\tsheet ${OUT}/fade_${name}.png of ${files[0]} MOVED; px that differ: FADED and WHOLE ${differ[0]}, FADED and GONE ${differ[1]}, WHOLE and GONE ${differ[2]}${proved ? '' : '\tFAIL: two of the three are one picture'}`);
    }
    const kitFaults = await page.evaluate(() => window.fade3.then((f) => f.faults()));
    if (faults.length > 0 || kitFaults.length > 0) bad += 1;
    if (sum.left === 0 || sum.right === 0) bad += 1;
    wrong += bad;
    console.log(`fade3: ${name}: ${files.length} files, ${sum.looks} looks, ${bad} failed; px read ${sum.px}, in a ramp ${sum.ramp}, of them with something to fade ${sum.ink}, neither WHOLE nor GONE ${sum.between}; OFF by more than ${near}: ${sum.off}; furthest ${sum.worst.toFixed(2)}; looks that measured a left ramp ${sum.left}, a right ramp ${sum.right}; page faults ${faults.length}${faults.length > 0 ? `: ${faults.slice(0, 4).join(' | ')}` : ''}; kit faults ${kitFaults.length}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
process.exit(wrong === 0 ? 0 : 1);
