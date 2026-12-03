// node tests/packs/preview-check.mjs
// The previews and the keys of a pack's page, drawn (game-plan/PACKS.md section 5): on the proof build
// (`npm run packs` makes it; out/work/packs/dist), at each of the four judged windows, opened as the device
// it is (its size in points, its pixels a point, touch or not: `shapes` of src/data/ui/rules.json), the page
// of the first sample pack is opened; a look is tapped, then put in the keys' focus, then the keys' focus is
// set on Back. Each time the window rule must give the window its own shape, the page laid must hold the
// very elements of the composed page of that moment, by name, and the page must draw with no fault. The
// stills are kept in out/work/packs/shots/ for the eye.
//
// What it proves: in a browser, the proof page lays and draws the three arranged pages on the four shapes.
// What it does not: that the pictures are right to the eye (stand-ins; the stills are for a reader); the
// boxes, which tests/packs/preview.test.ts compares element for element.
// Last line: `preview: PASS` or `preview: FAIL`; exit code 0 only on PASS.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { PROOF_PAGE_OUT } from '../../src/packs/build/build.mjs';

const DIST = at('out', 'work', 'packs', 'dist');
if (!existsSync(DIST)) { console.log(`preview: FAIL  the proof build is not at ${DIST}; make it by \`npm run packs\``); process.exit(1); }
const SHOTS = at('out', 'work', 'packs', 'shots');
mkdirSync(SHOTS, { recursive: true });
const list = JSON.parse(readFileSync(at('src', 'packs', 'sample-list.json'), 'utf8'));
const catalogue = JSON.parse(readFileSync(at('src', 'data', 'catalogue.json'), 'utf8'));
const first = [...list.packs].sort((a, b) => a.order - b.order).find((p) => p.gives.length > 1);
// A look is a thing that is no weapon, by the catalogue's own group of weapons.
const weapons = new Set(Object.entries(catalogue.groups).filter(([name]) => /Weapons$/.test(name)).flatMap(([, g]) => g.order));
const look = first.gives.find((t) => !weapons.has(t));

const site = await serveDist(DIST);
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`preview: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const shapes = JSON.parse(readFileSync(at('src', 'data', 'ui', 'rules.json'), 'utf8')).shapes;
/** A judged window as the device it is: the shape whose reference window has its size in pixels. */
const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object').map(([name, w]) => {
  const found = Object.entries(shapes).find(([, s]) => s.pt[0] * s.px_per_pt === w.width && s.pt[1] * s.px_per_pt === w.height);
  if (!found) throw new Error(`The window "${name}" is none of the reference shapes of rules.json.`);
  const [family, s] = found;
  return { name, family, width: s.pt[0], height: s.pt[1], scale: s.px_per_pt, touch: s.touch };
});
const LAYOUTS = at('src', 'packs', 'layouts', 'pack_page');
const namesOf = (els) => els.filter((el) => el.hidden !== true).map((el) => el.name).sort();
const composedNames = (moment, family) => namesOf(JSON.parse(readFileSync(`${LAYOUTS}/${moment}_${family}.json`, 'utf8')).elements);

try {
  for (const win of windows) {
    const { name, family } = win;
    const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: win.scale, hasTouch: win.touch, isMobile: win.touch });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.goto(`${site.url}${PROOF_PAGE_OUT}?pack=${first.id}`);
    await page.waitForFunction(() => window.__packs !== undefined);
    const gave = await page.evaluate(() => window.__packs.family());
    say(gave === family, `${name}: the window rule gives the shape ${family}${gave === family ? '' : ', not ' + gave}`);
    const step = async (label, script, arg) => {
      const got = await page.evaluate(async ([body, a]) => {
        const { pages, drawn, family, textPct } = window.__packs;
        await drawn();
        new Function('pages', 'a', body)(pages, a);
        await drawn();
        const file = await pages.layout(family(), textPct);
        return file.elements.filter((el) => el.hidden !== true).map((el) => el.name).sort();
      }, [script, arg]);
      writeFileSync(`${SHOTS}/preview_${label}_${name}.png`, await page.locator('canvas').screenshot());
      return got;
    };
    const same = (a, b) => a.length === b.length && a.every((n, i) => n === b[i]);
    // On the two phones the preview leaves with the focus; the iPad and the computer show it always.
    const roomy = composedNames('s06_cancelled', family).some((n) => n.startsWith('preview art '));
    const steps = [
      ['tapped', 'pages.focus(null); pages.act(`packs.thing.${a}`);', look, 'thing_tapped'],
      ['in_focus', 'pages.focus(`packs.thing.${a}`);', look, 'thing_in_focus'],
      ['keys', 'pages.focus("packs.back");', null, roomy ? 'thing_in_focus' : 'opened_with_controller'],
    ];
    for (const [label, script, arg, moment] of steps) {
      const got = await step(label, script, arg);
      const want = composedNames(moment, family);
      say(same(got, want), `${name}: ${label}, the page holds the ${want.length} elements of the composed ${moment}${same(got, want) ? '' : ': it holds ' + got.filter((n) => !want.includes(n)).concat(want.filter((n) => !got.includes(n)).map((n) => 'not ' + n)).slice(0, 6).join(', ')}`);
    }
    say(faults.length === 0, `${name}: no fault of the page${faults.length ? ': ' + faults.slice(0, 3).join(' | ') : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close?.();
}
console.log(`preview: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
