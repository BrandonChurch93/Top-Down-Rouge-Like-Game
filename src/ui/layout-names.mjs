// THE NAMES OF THE CARRIED FILES, AND EACH SCREEN'S MAP: made here from the tree, never written by hand.
//   node src/ui/layout-names.mjs            writes src/ui/layout-names.json and src/ui/layout-maps/map_<screen>.ts
//   node src/ui/layout-names.mjs --check    writes nothing; says what differs, and exits 1 where anything does
// RUN IT AFTER EVERY CARRY (src/ui/carry-layouts.mjs and its kin): tests/ui/layout-names.test.ts holds both
// against the tree and says so where they differ.
// WHY (the lead's order sa105, Dec 11, 2026): src/ui/layouts.ts named every carried file in one table of the
// bundler's making, which lay in a script of the page's first lines and grew by the file (770,857 B of the
// 1,000,000 B a script may be, for 3,723 files). Now the first lines hold the NAMES alone, a moment a line
// (`layout-names.json`), and the table of a screen's files is the screen's own (`layout-maps/map_<screen>.ts`),
// asked for when a file of that screen is first asked for.
// THE LIST: `tails` are the ends a file's name may have after its moment, `<family>[_tNNN]`, as the tree has
// them, sorted; under `screens` each screen's moments, each with a mark for every tail in that order: `x` where
// the file `<moment>_<tail>.json` is there, `-` where it is not.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const UI = dirname(fileURLToPath(import.meta.url));
const TREE = join(UI, 'layouts');
const NAMES = join(UI, 'layout-names.json');
const MAPS = join(UI, 'layout-maps');
export const THERE = 'x';
export const NOT_THERE = '-';

/** The families of the kit's rules, the longest name first (a name may end as a shorter one does). */
const FAMILIES = Object.keys(JSON.parse(readFileSync(join(UI, '..', 'data', 'ui', 'rules.json'), 'utf8')).shapes).sort((a, b) => b.length - a.length);
/** A carried file's name: `<moment>_<family>[_tNNN].json` (src/ui/layouts.ts `layoutPath`; pipeline/art/boot-list.mjs `layoutScript`). */
const FILE = new RegExp(`^(.+)_((?:${FAMILIES.join('|')})(?:_t\\d+)?)\\.json$`);

/**
 * The list of the names, from the tree.
 * @returns {{ tails: string[], screens: Record<string, Record<string, string>> }}
 */
export function namesOfTree() {
  const ids = readdirSync(TREE, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  /** @type {Map<string, Map<string, Set<string>>>} */
  const found = new Map();
  const tails = new Set();
  for (const id of ids) {
    const moments = new Map();
    for (const file of readdirSync(join(TREE, id)).filter((f) => f.endsWith('.json')).sort()) {
      const m = FILE.exec(file);
      if (m === null) throw new Error(`src/ui/layouts/${id}/${file} is not named <moment>_<family>[_tNNN].json: no family of the kit's rules ends it.`);
      if (!moments.has(m[1])) moments.set(m[1], new Set());
      moments.get(m[1]).add(m[2]);
      tails.add(m[2]);
    }
    found.set(id, moments);
  }
  const order = [...tails].sort();
  const screens = {};
  for (const [id, moments] of found) {
    screens[id] = {};
    for (const moment of [...moments.keys()].sort()) screens[id][moment] = order.map((t) => (moments.get(moment).has(t) ? THERE : NOT_THERE)).join('');
  }
  return { tails: order, screens };
}

/** The list as it is written: a screen a block, a moment a line. */
export function namesText(names) {
  const blocks = Object.entries(names.screens).map(([id, moments]) => `  ${JSON.stringify(id)}: {\n${Object.entries(moments).map(([m, marks]) => `   ${JSON.stringify(m)}: ${JSON.stringify(marks)}`).join(',\n')}\n  }`);
  return `{\n "tails": ${JSON.stringify(names.tails)},\n "screens": {\n${blocks.join(',\n')}\n }\n}\n`;
}

// A finite pairing, not a second layout tree. No new file joins this list by being on disk.
const TEACHING = [
  'teach_first_hand_touch_ipad_t150',
  'teach_first_hand_touch_sideways_phone',
  'teach_first_hand_touch_sideways_phone_t125',
  'teach_first_hand_touch_sideways_phone_t150',
  'teach_second_hand_touch_sideways_phone',
  'teach_second_hand_touch_sideways_phone_t125',
  'teach_second_hand_touch_sideways_phone_t150',
];

/** A screen's map as it is written. */
export function mapText(id) {
  const native = `// MADE BY src/ui/layout-names.mjs, never by hand: the table of the carried files of the screen ${id}, asked for\n// when a file of it is first asked for (src/ui/layouts.ts \`loadLayoutPath\`).\nexport default import.meta.glob('../layouts/${id}/*.json', { import: 'default' });\n`;
  if (id !== 'teach_captions') return native;
  const companions = TEACHING.map((name) =>
    `  '../layouts/${id}/${name.replace('_touch', '')}.json': () => import('../laid/${id}/${name}.json').then(m => m.default),`);
  return native + `\nexport const teaching = {\n${companions.join('\n')}\n};\n`;
}

/** What should stand: each file's path with its text. */
export function made() {
  const names = namesOfTree();
  const out = new Map([[NAMES, namesText(names)]]);
  for (const id of Object.keys(names.screens)) out.set(join(MAPS, `map_${id}.ts`), mapText(id));
  return out;
}

if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes('--check');
  const want = made();
  const stale = existsSync(MAPS) ? readdirSync(MAPS).map((f) => join(MAPS, f)).filter((p) => !want.has(p)) : [];
  const differs = [...want].filter(([path, text]) => !existsSync(path) || readFileSync(path, 'utf8') !== text).map(([path]) => path);
  if (check) {
    for (const p of differs) console.log(`layout-names: DIFFERS  ${p}`);
    for (const p of stale) console.log(`layout-names: NOT OF THE TREE  ${p}`);
    console.log(differs.length + stale.length === 0 ? 'layout-names: PASS, the names and the maps are the tree\'s' : 'layout-names: FAIL; run node src/ui/layout-names.mjs');
    process.exit(differs.length + stale.length === 0 ? 0 : 1);
  }
  mkdirSync(MAPS, { recursive: true });
  for (const p of stale) rmSync(p);
  for (const p of differs) writeFileSync(p, want.get(p));
  console.log(`layout-names: ${differs.length} written, ${stale.length} taken away, ${want.size - differs.length} as they stood`);
}
