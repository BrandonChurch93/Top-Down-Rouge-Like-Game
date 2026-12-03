// The strings of the text file that name a key, a mouse, a tab or a browser (game-plan/STORES.md section 4,
// the line "Words"; section 16, the rows on `GAME-PLAN-text.md`): the ones that need a wording for touch and
// for an app kept beside them before the store build. It lists; it changes nothing.
//
//   node src/app/doorways/touch-wordings.mjs          the list, one string a line
//   node src/app/doorways/touch-wordings.mjs --json   the same as JSON
//
// A string is listed when one of the words below stands in it as a whole word. The words are names of
// devices and of keys, not numbers of the game. A hit is a candidate: `tab` also names a tab of the game's
// own menus, and a reader says which it is.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const WORDS = {
  'a key': ['key', 'keys', 'keyboard', 'Esc', 'Escape', 'Enter', 'Space', 'Spacebar', 'Shift', 'Ctrl', 'Alt'],
  'a mouse': ['mouse', 'click', 'clicks', 'clicked', 'cursor', 'wheel', 'hover'],
  'a tab': ['tab', 'tabs', 'Tab'],
  'a browser': ['browser', 'window'],
};
/** The three strings the plan's line names. */
export const NAMED_BY_THE_PLAN = ['run.ctrl.lost_body', 'menu.save.other_tab', 'menu.settings.save_browser'];

export function touchWordings(text = JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'text.json'), 'utf8'))) {
  const flat = [];
  const walk = (o, path) => {
    if (typeof o === 'string') flat.push([path, o]);
    else if (o !== null && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, path === '' ? k : `${path}.${k}`);
  };
  walk(text.strings, '');
  const keys = new Set(flat.map(([k]) => k));
  const out = [];
  for (const [key, words] of flat) {
    const names = Object.entries(WORDS).filter(([, list]) => list.some((w) => new RegExp(`(^|[^A-Za-z])${w}([^A-Za-z]|$)`).test(words))).map(([what]) => what);
    if (names.length === 0) continue;
    // A wording kept beside it: a key of the same name with a tail that says touch or app.
    const beside = [...keys].filter((k) => k !== key && k.startsWith(`${key}.`) || [`${key}_touch`, `${key}_app`].includes(k));
    out.push({ key, names, words, beside, namedByThePlan: NAMED_BY_THE_PLAN.includes(key) });
  }
  return { strings: flat.length, listed: out };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const found = touchWordings();
  if (process.argv.includes('--json')) console.log(JSON.stringify(found, null, 1));
  else {
    for (const s of found.listed) console.log(`${s.key} | names ${s.names.join(', ')} | ${s.namedByThePlan ? 'named by the plan' : 'found by the search'} | beside it: ${s.beside.join(', ') || 'no touch or app wording'} | ${s.words.replaceAll('\u00a0', ' ')}`);
    console.log(`touch wordings: ${found.listed.length} of ${found.strings} strings name a key, a mouse, a tab or a browser; ${found.listed.filter((s) => s.beside.length).length} have a wording kept beside them`);
  }
}
