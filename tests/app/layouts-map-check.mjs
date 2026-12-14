// THE LAYOUTS' MAP ON THE BUILD (the lead's order sa105, Dec 11, 2026: "THE MAP MAY NO LONGER GROW BY THE FILE
// [...] the first files hold little of it and a screens own map comes with the screen").
// Read on a build that stands (npm run build; dist): no browser, no build of its own.
//   node tests/app/layouts-map-check.mjs
// HELD: 1. the script named `layouts` (the code of src/ui/layouts.ts, which the page's first lines ask for)
//          names no layout's script;
//       2. no script of the page's first list names a layout's script;
//       3. every layout's script is named by one script alone, and a script that names layouts' scripts names
//          those of one screen (a screen's own map);
//       4. the maps are as many as the screens of the tree.
// THE FAULT, MEASURED on the build of 0fddf786: the script `layouts` was 770,857 B and named 546 layouts'
// scripts, a line for each of 3,723 files. No number of the game is typed here.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { layoutScript, LIST_WORD } from '../../pipeline/art/boot-list.mjs';

const ROOT = join(import.meta.dirname, '..', '..');
const BUILT = join(ROOT, 'dist');
const TREE = join(ROOT, 'src', 'ui', 'layouts');
const FAMILIES = Object.keys(JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'ui', 'rules.json'), 'utf8')).shapes);
/** The bundler's mark of a script's content: a hyphen and so many letters before `.js` (as tests/page/boot-mark-scripts.test.ts reads it). */
const MARKED = '-'.length + 8 + '.js'.length;
const bare = (file) => file.slice(0, file.length - MARKED);

let failed = 0;
const say = (ok, line) => { if (!ok) failed += 1; console.log(`layouts-map-check: ${ok ? 'PASS' : 'FAIL'}  ${line}`); };

if (!existsSync(join(BUILT, 'assets')) || !existsSync(join(BUILT, 'index.html'))) {
  console.log('layouts-map-check: FAIL  there is no build (npm run build)');
  process.exit(1);
}
const screens = readdirSync(TREE, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
/** The layouts' scripts the tree asks for, each with its screen. */
const want = new Map();
for (const id of screens) for (const f of readdirSync(join(TREE, id)).filter((x) => x.endsWith('.json'))) want.set(layoutScript(join(TREE, id, f)), id);
const files = readdirSync(join(BUILT, 'assets')).filter((f) => f.endsWith('.js'));
const head = new RegExp(`^layouts-(?:${FAMILIES.join('|')})(?:_t\\d+)?-`);
const layouts = files.filter((f) => head.test(f));
const code = new Map(files.map((f) => [f, readFileSync(join(BUILT, 'assets', f), 'utf8')]));
/** The layouts' scripts a script names, by file name. */
const names = (f) => layouts.filter((l) => code.get(f).includes(l));

// 1.
const own = files.filter((f) => bare(f) === 'layouts');
const ownNames = own.flatMap(names);
say(own.length === 1 && ownNames.length === 0,
  `1. the script \`layouts\` names no layout's script: ${JSON.stringify({ scripts: own.length, bytes: own.map((f) => statSync(join(BUILT, 'assets', f)).size), names: ownNames.length, layoutsScripts: layouts.length })}`);

// 2.
const page = readFileSync(join(BUILT, 'index.html'), 'utf8');
const word = new RegExp(` ${LIST_WORD}='([^']*)'`).exec(page)?.[1];
const first = word === undefined ? [] : Object.keys(JSON.parse(word.replace(/&#39;/g, "'").replace(/&amp;/g, '&')).first).filter((n) => n.endsWith('.js')).map((n) => n.slice('assets/'.length));
const firstNaming = first.filter((f) => code.has(f) && names(f).length > 0);
say(first.length > 0 && firstNaming.length === 0,
  `2. no script of the page's first list names a layout's script: ${JSON.stringify({ first: first.length, naming: firstNaming.map((f) => `${f}: ${names(f).length}`) })}`);

// 3. and 4.
const namers = files.filter((f) => !head.test(f) && names(f).length > 0);
const wide = namers.filter((f) => new Set(names(f).map((l) => want.get(bare(l)))).size !== 1);
const by = new Map(layouts.map((l) => [l, namers.filter((f) => code.get(f).includes(l))]));
const shared = [...by].filter(([, who]) => who.length !== 1);
say(layouts.length > 0 && wide.length === 0 && shared.length === 0,
  `3. every layout's script is named by one script, a screen's own map: ${JSON.stringify({ layoutsScripts: layouts.length, maps: namers.length, mapsOfMoreThanOneScreen: wide.slice(0, 3), sharedOrUnnamed: shared.length, mostBytesOfAMap: Math.max(0, ...namers.map((f) => statSync(join(BUILT, 'assets', f)).size)) })}`);
say(namers.length === screens.length,
  `4. the maps are as many as the screens of the tree: ${JSON.stringify({ maps: namers.length, screens: screens.length })}`);

console.log(failed === 0 ? 'layouts-map-check: ALL PASS' : `layouts-map-check: ${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
