// STILLS OF THE LEVEL UP HAND AS THE SCRIPT LAYS IT (the lead's sa145 of Dec 12, 2026: "the first still of the
// phone held on its side comes to me as soon as it stands on a head, its stand-ins named"). Builds
// tests/ui/laid-hand-still.entry.ts beside the committed kit's pictures and draws each asked file of
// src/ui/laid/level_up/ alone, in the judged window of its family (config/showcase.json) at its true size:
//   node tests/ui/laid-hand-still.mjs                       every laid file
//   node tests/ui/laid-hand-still.mjs standard fallback     the files whose name holds one of the words
//   STILL_MIDDLE=1 node tests/ui/laid-hand-still.mjs standard_sideways_phone_t150    the window's middle marked by a line
//     of the tool's own (the lead's sa147 (3)); the still's name ends `_middle`.
//   STILL_SCREEN=banish_confirm node tests/ui/laid-hand-still.mjs banish_carried_sideways_phone_t150    a file of
//     another screen a script has laid (src/ui/laid/<screen>/: the Banish prompt over the laid hand, the lead's
//     cm260 of Dec 13, 2026); its stills go to out/work/stills/laid-<screen>/.
//   STILL_LESSON=run.teach.first_card node tests/ui/laid-hand-still.mjs standard_sideways_phone_t150    the file's
//     hint says that lesson, as on a hand where it is due (the lead's sa153 of Dec 13, 2026: the lesson of a laid
//     hand stands in the hint's place); the still's name ends `_lesson-<the key's last word>`. Several keys, a
//     comma between: a still of each file for each.
// Each still goes to out/work/stills/laid-hand/<file>_<width>x<height>.png (its true size in its name), and a
// line says its stand-ins as the file names them (`proposals`). It removes no file: a still of the same name is
// written over. It ends with 1 where a page faults or a picture of the kit did not load. Not a test and not a
// part of the site; no still is committed.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { at, config } from '../../tools/lib.mjs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { FAMILIES } from '../../src/ui/lay-hand.mjs';

/** The screen whose laid files are drawn: the hand's, or the one named by STILL_SCREEN (a folder of src/ui/laid/). */
const HAND = 'level_up';
const SCREEN = process.env.STILL_SCREEN !== undefined && process.env.STILL_SCREEN !== '' ? process.env.STILL_SCREEN : HAND;
const LAID = at(`src/ui/laid/${SCREEN}`);
const SITE = at('out/work/laid-hand-still');
const OUT = at(`out/work/stills/laid-${SCREEN === HAND ? 'hand' : SCREEN}`);
const rules = JSON.parse(readFileSync(at('src/data/ui/rules.json'), 'utf8'));
const windows = Object.entries(config().windows).filter(([, row]) => typeof row === 'object');
/** The judged window of a family: the one whose size is the family's reference window in pixels. */
const windowOf = (family) => {
  const ref = rules.shapes[family];
  return windows.find(([, row]) => row.width === ref.pt[0] * ref.px_per_pt && row.height === ref.pt[1] * ref.px_per_pt);
};
const words = process.argv.slice(2);
const middle = process.env.STILL_MIDDLE !== undefined && process.env.STILL_MIDDLE !== '';
const lessons = process.env.STILL_LESSON !== undefined && process.env.STILL_LESSON !== '' ? process.env.STILL_LESSON.split(',') : [null];
const files = readdirSync(LAID).filter((name) => name.endsWith('.json') && (words.length === 0 || words.some((word) => name.includes(word)))).sort();

mkdirSync(SITE, { recursive: true });
mkdirSync(OUT, { recursive: true });
await build({
  configFile: false, root: at('.'), logLevel: 'warn', publicDir: false,
  build: { outDir: SITE, emptyOutDir: false, lib: { entry: at('tests/ui/laid-hand-still.entry.ts'), formats: ['es'], fileName: () => 'look.js' } },
});
writeFileSync(`${SITE}/index.html`, '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script type="module" src="look.js"></script>');
cpSync(LAID, `${SITE}/laid`, { recursive: true });
if (!existsSync(`${SITE}/assets`)) symlinkSync(at('public/assets'), `${SITE}/assets`);
const site = await serveDist(SITE);
const { browser } = await launch();
let wrong = 0;
try {
  for (const name of files) for (const lesson of lessons) {
    const family = FAMILIES.find((one) => name.includes(`_${one}`));
    const found = family === undefined ? undefined : windowOf(family);
    if (found === undefined) { console.log(`laid-hand-still: ${name}: no judged window of its family`); wrong += 1; continue; }
    const [window, { width, height }] = found;
    const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })).newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
    page.on('response', (r) => { if (r.status() >= 400) faults.push(`${r.status()} ${r.url()}`); });
    await page.goto(`${site.url}?file=${encodeURIComponent(name)}&window=${window}&width=${width}&height=${height}${middle ? '&middle=1' : ''}${lesson === null ? '' : `&lesson=${encodeURIComponent(lesson)}`}`, { waitUntil: 'load' });
    const seen = await page.evaluate(() => window.look).catch((e) => { faults.push(String(e.message ?? e)); return { faults: [], controls: 0, items: 0 }; });
    const still = `${OUT}/${name.replace(/\.json$/, '')}_${width}x${height}${middle ? '_middle' : ''}${lesson === null ? '' : `_lesson-${lesson.split('.').pop()}`}.png`;
    await page.screenshot({ path: still });
    const file = JSON.parse(readFileSync(`${LAID}/${name}`, 'utf8'));
    console.log(`laid-hand-still: ${still.slice(at('.').length + 1)}\t${seen.items} items, ${seen.controls} controls\tpage faults ${faults.length}${faults.length > 0 ? `: ${faults.slice(0, 4).join(' | ')}` : ''}\tpictures not loaded ${seen.faults.length}`);
    for (const said of file.proposals ?? []) console.log(`laid-hand-still:   STAND-IN or PROPOSAL: ${typeof said === 'string' ? said : JSON.stringify(said)}`);
    if (faults.length > 0 || seen.faults.length > 0) wrong += 1;
    await page.close();
  }
} finally {
  await browser.close();
  await site.close();
}
process.exit(wrong === 0 ? 0 : 1);
