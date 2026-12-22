// The strings of the text file that name a key, a mouse, a tab or a browser (game-plan/STORES.md section 4,
// the line "Words"; section 16, the rows on `GAME-PLAN-text.md`): the ones that need a wording for touch and
// for an app kept beside them before the store build. It lists them, and writes beside them what the plan
// gives the store build in their place (app-wordings.json). It changes no word of the showcase.
//
//   node src/app/doorways/touch-wordings.mjs          the list, one string a line
//   node src/app/doorways/touch-wordings.mjs --json   the same as JSON
//   node src/app/doorways/touch-wordings.mjs --write  write the wordings kept beside them (app-wordings.json)
//   node src/app/doorways/touch-wordings.mjs --check  say whether that file is current
//
// A string is listed when one of the words below stands in it as a whole word. The words are names of
// devices and of keys, not numbers of the game. A hit is a candidate: `tab` also names a tab of the game's
// own menus, and a reader says which it is.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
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
    // Mouse also starts a setting's name. Keep the case of key names and of wheel (Brazen Eye-Wheel).
    const names = Object.entries(WORDS).filter(([, list]) => list.some((w) =>
      new RegExp(`(^|[^A-Za-z])${w}([^A-Za-z]|$)`, w === 'mouse' ? 'i' : '').test(words),
    )).map(([what]) => what);
    if (names.length === 0) continue;
    // A wording kept beside it: a key of the same name with a tail that says touch or app.
    const beside = [...keys].filter((k) => k !== key && k.startsWith(`${key}.`) || [`${key}_touch`, `${key}_app`].includes(k));
    out.push({ key, names, words, beside, namedByThePlan: NAMED_BY_THE_PLAN.includes(key) });
  }
  return { strings: flat.length, listed: out };
}

/** The made file: the store build's wording of each listed string, beside the showcase's own. */
export const BESIDE = 'src/app/doorways/app-wordings.json';
const PLAN = (name) => join(ROOT, 'game-plan', name);
const lines = (name) => readFileSync(PLAN(name), 'utf8').split('\n');
const ticked = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const plain = (words) => words.replace(/\u00a0/g, ' ');

/**
 * The rules of the plan by which a string that names a key or a mouse needs no other wording: it is shown
 * only while the device it names is attached (game-plan/STORES.md section 16, "No key name is shown on a
 * phone"). Each is found in the plan by its sentence; the line is read, not typed.
 * PICK (STORES.md section 16, the row "strings that name keys or a mouse"): these two sentences of the plan
 * are read as that row's answer for the strings of the key remap and of the mouse's settings.
 */
const SHOWN_ONLY_WITH = [
  { keys: /^menu\.remap\./, file: 'SCREENS-menus.md', sentence: 'shown only with a keyboard', device: 'a keyboard' },
  // The reason under Hold click to steer belongs to the same pointer-only rows (GAME-PLAN-settings.md l.49–50).
  { keys: /^menu\.settings\.(?:mouse_|needs_steer$)/, file: 'GAME-PLAN-settings.md', sentence: 'Shown while a pointer is attached', device: 'a pointer' },
];

/** The rows of the table of STORES.md section 16 ("What stage 2 adds to each other plan file"), each with its line. */
export function storeRows() {
  const all = lines('STORES.md');
  const head = all.findIndex((l) => /^\|\s*File and section\s*\|\s*What holds in the showcase\s*\|\s*What holds in the store build\s*\|/.test(l));
  if (head < 0) throw new Error('game-plan/STORES.md: the table of section 16 was not found by its heading row.');
  const rows = [];
  for (let i = head + 2; i < all.length && all[i].startsWith('|'); i += 1) {
    const [where, showcase, store] = all[i].split('|').slice(1, -1).map((c) => c.trim());
    rows.push({ line: i + 1, where, showcase, store });
  }
  return rows;
}

/**
 * For each listed string, what the store build holds in its place, read from the plan:
 *   app     the words for touch and for an app, or null where the string is not shown there;
 *   state   `plan` (the plan gives the words), `proposal` (the plan gives them as a PROPOSAL, picture first:
 *           Brandon sees the picture before it is built), `not shown` (the plan drops the string in an app),
 *           `with its device` (the string is shown only while the device it names is attached);
 *   from    the plan's file and line.
 * A string with none of these is `open`: no wording stands beside it yet.
 */
export function appWordings(found = touchWordings()) {
  const rows = storeRows();
  const strings = {};
  for (const s of found.listed) {
    const base = { showcase: s.words, names: s.names };
    const row = rows.find((r) => ticked(r.where).includes(s.key) || ticked(r.showcase).includes(s.key));
    if (row) {
      const words = ticked(row.store)[0] ?? null;
      const before = words === null ? row.store : row.store.slice(0, row.store.indexOf('`'));
      const from = `game-plan/STORES.md l.${row.line}`;
      if (/^Not shown/.test(row.store)) strings[s.key] = { ...base, app: null, state: 'not shown', from };
      else if (words !== null) strings[s.key] = { ...base, app: words, state: /PROPOSAL/.test(before) ? 'proposal' : 'plan', from };
      else strings[s.key] = { ...base, app: null, state: 'open', from };
      continue;
    }
    const rule = SHOWN_ONLY_WITH.find((r) => r.keys.test(s.key));
    const at = rule ? lines(rule.file).findIndex((l) => l.includes(rule.sentence)) : -1;
    if (rule && at >= 0) strings[s.key] = { ...base, app: null, state: 'with its device', device: rule.device, from: `game-plan/${rule.file} l.${at + 1}` };
    else strings[s.key] = { ...base, app: null, state: 'open', from: null };
  }
  return {
    _note: 'Made by `node src/app/doorways/touch-wordings.mjs --write` from src/data/text.json and the plan; not edited by hand. The showcase shows its own words unchanged: no build made today reads this file.',
    strings,
  };
}
export const besideText = (made = appWordings()) => `${JSON.stringify(made, null, 2)}\n`;
/** The words of a string as the text file has them, with a plain space for the space that does not break. */
export const plainWords = plain;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const found = touchWordings();
  const made = appWordings(found);
  const path = join(ROOT, BESIDE);
  if (process.argv.includes('--write')) {
    writeFileSync(path, besideText(made));
    console.log(`touch wordings: ${BESIDE} written, ${Object.keys(made.strings).length} strings`);
  } else if (process.argv.includes('--check')) {
    const ok = existsSync(path) && readFileSync(path, 'utf8') === besideText(made);
    console.log(`touch wordings: ${BESIDE} is ${ok ? 'current' : 'NOT current; run node src/app/doorways/touch-wordings.mjs --write'}`);
    process.exit(ok ? 0 : 1);
  } else if (process.argv.includes('--json')) console.log(JSON.stringify(found, null, 1));
  else {
    for (const s of found.listed) {
      const m = made.strings[s.key];
      console.log(`${s.key} | names ${s.names.join(', ')} | ${s.namedByThePlan ? 'named by the plan' : 'found by the search'} | ${m.state}${m.app ? ': ' + m.app : ''}${m.device ? ': ' + m.device : ''}${m.from ? ' (' + m.from + ')' : ''} | ${s.words}`);
    }
    const open = found.listed.filter((s) => made.strings[s.key].state === 'open').length;
    console.log(`touch wordings: ${found.listed.length} of ${found.strings} strings name a key, a mouse, a tab or a browser; ${found.listed.length - open} have their store build's holding read from the plan, ${open} are open`);
  }
}
