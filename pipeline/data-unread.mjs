// WHAT THE DATA OFFERS THAT NO FILE OF THE GAME TAKES (the data builder's own row of Dec 6, 2026, told to the lead
// at 9:37 PM MT). The third list beside pipeline/words-unread.mjs and pipeline/settings-unread.mjs; a list and no gate.
//   node pipeline/data-unread.mjs                 prints the list (Markdown)
//   node pipeline/data-unread.mjs --write <file>  writes it to <file>
//   node pipeline/data-unread.mjs --root <tree>   reads another tree than the script's own (a checkout of a head)
//   node pipeline/data-unread.mjs --at "<time>"   the time the list says it was made at (the clock is read by the caller)
//
// It reads the typed modules of src/data/ (every export is an offer: a reader, a table, a type), the views of
// src/data/views.json, every file of the game's code under src/ (not the data's own, no test) and the code
// outside the game (tools/, tests/, bots/, pipeline/ and the tests under src/), and says by
// pipeline/lib/dataunread.mjs (howTaken) how each offer is taken: by a file of the game, through another export
// the game takes, by a file outside the game alone, or by none. A view the game does not take is listed with the
// plan's file and line and the exports that would give it.
//
// WHAT THE LIST IS AND IS NOT. It is a reading of letters. "Taken" is an import, not a use. "Not taken" is not
// always "not in the game": a builder may read the same line of the plan by a way of his own (a card's words by a
// pattern of his, a setting by its name), which the list cannot see; that is read by hand, a row a name
// (pipeline/data-unread.read.tsv), with the file, the line and the words of the line. A COMMENT IS NO READER: every
// file is read without its comments. No test stands on the list. It types no name and no number of the game.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TAKEN, howTaken, secondDoors } from './lib/dataunread.mjs';
import { readTree } from './lib/wordsunread.mjs';
import { OFFER_KINDS, STANDS, checkReadings, readReadings } from './lib/readings.mjs';

const argv = process.argv.slice(2);
const arg = (name) => { const i = argv.indexOf(name); return i === -1 ? undefined : argv[i + 1]; };
const ROOT = path.resolve(arg('--root') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const stop = (msg) => { console.error(`data-unread: ${msg}`); process.exit(1); };

const DATA = 'src/data', VIEWS = `${DATA}/views.json`, PROV = `${DATA}/provenance/views.json`, VIEWS_NAME = 'views';
const io = {
  readdir: (rel) => fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true }).map((e) => ({ name: e.name, dir: e.isDirectory() })),
  read: (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8'),
  size: (rel) => fs.statSync(path.join(ROOT, rel)).size,
};
const read = (rel) => { try { return io.read(rel); } catch { stop(`${rel} is not in the tree ${ROOT}`); } };
const viewNames = Object.keys(JSON.parse(read(VIEWS))), prov = JSON.parse(read(PROV));
if (!viewNames.length) stop(`${VIEWS} holds no view`);

const CODE = /\.(ts|mjs|js)$/;
const modules = io.readdir(DATA).filter((e) => !e.dir && /\.ts$/.test(e.name)).map((e) => ({ path: `${DATA}/${e.name}`, text: io.read(`${DATA}/${e.name}`) }));
if (!modules.some((m) => new RegExp(`^export const ${VIEWS_NAME}\\b`, 'm').test(m.text))) stop(`no module of ${DATA}/ exports "${VIEWS_NAME}"; the views are read after that name`);
const game = readTree(io).files.filter((f) => f.kind === 'code' && CODE.test(f.path));
const OUTSIDE = ['tools', 'tests', 'bots', 'pipeline'].filter((d) => fs.existsSync(path.join(ROOT, d)));
const outside = [
  ...readTree(io, { roots: OUTSIDE, tests: true }).files.filter((f) => CODE.test(f.path)),
  ...readTree(io, { tests: true }).files.filter((f) => f.kind === 'code' && CODE.test(f.path) && !game.some((g) => g.path === f.path)),
];
const r = howTaken({ modules, game, outside, views: viewNames, dataDir: DATA, viewsName: VIEWS_NAME });

const cell = (s) => String(s).replaceAll('|', '\\|');
const some = (list, n = 3) => (list.length ? `${list.slice(0, n).join(', ')}${list.length > n ? ` and ${list.length - n} more` : ''}` : 'none');
const names = Object.keys(r.exports);
const VALUE = ['function', 'const', 'let', 'class', 'enum'];
const values = names.filter((n) => VALUE.includes(r.exports[n].kind)), types = names.filter((n) => !VALUE.includes(r.exports[n].kind));
const of = (list, h) => list.filter((n) => r.exports[n].how === h);
const viewsOf = (h) => viewNames.filter((v) => r.views[v].how === h);
const place = (v) => `${prov[v]?.file ?? '?'}${prov[v]?.line ? ` l.${prov[v].line}` : ''}`;
// the views an export that holds a value would give
const givesOf = (n) => viewNames.filter((v) => r.views[v].offers.includes(n));

const out = [];
out.push('# What the data offers that no file of the game takes');
out.push('');
out.push(`Made by \`node pipeline/data-unread.mjs\`${arg('--at') ? ` at ${arg('--at')}` : ''}. A reading of letters: "taken" is an import, not a use; "not taken" is not always "not in the game", since a builder may read the same line of the plan by a way of his own, which this list cannot see. A comment is no reader: every file is read without its comments. A list to order from; no test stands on it.`);
out.push('');
out.push(`Read: ${modules.length} typed modules of \`${DATA}/\` with ${names.length} exports (${values.length} that hold a value, ${types.length} types); ${viewNames.length} views of \`${VIEWS}\`; ${game.length} files of the game's code under \`src/\`; ${outside.length} files of code outside the game (${OUTSIDE.map((d) => `${d}/`).join(', ')} and the tests under src/).`);
out.push('');
out.push('| How it is taken | Views | Exports that hold a value | Types |');
out.push('|---|---|---|---|');
out.push(`| by a file of the game's code | ${viewsOf(TAKEN.game).length} | ${of(values, TAKEN.game).length} | ${of(types, TAKEN.game).length} |`);
out.push(`| through another export the game takes | - | ${of(values, TAKEN.through).length} | ${of(types, TAKEN.through).length} |`);
out.push(`| by a file outside the game alone (a test, a tool, a script of the data) | ${viewsOf(TAKEN.outside).length} | ${of(values, TAKEN.outside).length} | ${of(types, TAKEN.outside).length} |`);
out.push(`| BY NO FILE | ${viewsOf(TAKEN.none).length} | ${of(values, TAKEN.none).length} | ${of(types, TAKEN.none).length} |`);
out.push('');
const untakenViews = [...viewsOf(TAKEN.outside), ...viewsOf(TAKEN.none)];
out.push(`## Views no file of the game takes: ${untakenViews.length}`);
out.push('');
if (untakenViews.length) {
  out.push('| View | The plan | The exports that would give it | Code outside the game that takes it |');
  out.push('|---|---|---|---|');
  for (const v of untakenViews) out.push(`| \`${v}\` | ${place(v)} | ${r.views[v].offers.map((n) => `\`${n}\``).join(', ') || `none: read after \`${VIEWS_NAME}\` alone`} | ${some(r.views[v].outside)} |`);
} else out.push('None.');
out.push('');
// an export that holds a value and that the game does not take, by what it would give
const untaken = [...of(values, TAKEN.outside), ...of(values, TAKEN.none)];
const ofUntakenView = untaken.filter((n) => givesOf(n).some((v) => untakenViews.includes(v)));
const otherDoor = untaken.filter((n) => !ofUntakenView.includes(n) && givesOf(n).length > 0);
const noView = untaken.filter((n) => givesOf(n).length === 0);
out.push(`## Exports that hold a value and that no file of the game takes: ${untaken.length}`);
out.push('');
out.push(`- of a view above (${ofUntakenView.length}): the view's row speaks for them.`);
out.push(`- another door to a view the game takes otherwise (${otherDoor.length}), listed under the next heading.`);
out.push(`- of no view (${noView.length}), listed below.`);
if (noView.length) {
  out.push('');
  out.push('| Export | Module | Code outside the game that takes it |');
  out.push('|---|---|---|');
  for (const n of noView) out.push(`| \`${n}\` | ${r.exports[n].module} | ${some(r.exports[n].outside)} |`);
}
out.push('');
// a second door: the view is taken, by another export or by its name after `views`; the door itself by no file of the game
const doors = secondDoors(r, values);
if (new Set(doors.map((d) => d.name)).size !== otherDoor.length) throw new Error(`data-unread: the second doors (${new Set(doors.map((d) => d.name)).size}) are not the exports counted above (${otherDoor.length})`);
out.push(`## Another door to a view the game takes otherwise: ${otherDoor.length}`);
out.push('');
out.push('The view is read by the game; this export of it is not. A door of several: no row by hand is asked of it.');
out.push('');
if (doors.length) {
  out.push('| Export | The view | How the game takes the view | Code outside the game that takes the export |');
  out.push('|---|---|---|---|');
  for (const d of doors) {
    const how = [...d.by.map((e) => `\`${e}\``), ...(d.whole.length ? [`\`${VIEWS_NAME}.${d.view}\` in ${some(d.whole, 2)}`] : [])];
    out.push(`| \`${d.name}\` | \`${d.view}\` | ${how.join(', ')} | ${some(d.outside)} |`);
  }
} else out.push('None.');
out.push('');
out.push(`## Taken only through another export: ${of(values, TAKEN.through).length}`);
out.push('');
out.push(of(values, TAKEN.through).map((n) => `\`${n}\` (${some(r.exports[n].through, 2)})`).join(', ') || 'None.');
out.push('');
out.push(`## Types no file of the game takes: ${of(types, TAKEN.outside).length + of(types, TAKEN.none).length}`);
out.push('');
out.push('A type costs the game nothing; told for the count alone.');
out.push('');
out.push([...of(types, TAKEN.outside), ...of(types, TAKEN.none)].map((n) => `\`${n}\``).join(', ') || 'None.');
out.push('');
out.push('## What the list cannot see');
out.push('');
out.push(`- Files of the game that take the views whole and hand them on as a value, so that what they read of them is not seen (${r.wholeViews.length}): ${r.wholeViews.join(', ') || 'none'}.`);
out.push(`- Files of the game that take a module of the data whole under one name (${r.everything.length}): ${r.everything.join(', ') || 'none'}.`);
out.push(`- Files of the game that hand the data on by \"export ... from\" or ask for it while they run, which the reader does not follow (${r.otherDoors.length}): ${r.otherDoors.join(', ') || 'none'}.`);
out.push(`- Files of the data the game's code takes whole, past the typed modules (${Object.keys(r.files).length}): ${Object.entries(r.files).map(([f, by]) => `${f} (${by.length})`).join(', ') || 'none'}.`);

// THE HAND READINGS (pipeline/data-unread.read.tsv, the script's own file whatever tree is read): a row a name, a
// view as `views.<name>` and an export by its name, with the file, the line and the words of the line it stands on.
const READ_TSV = 'pipeline/data-unread.read.tsv';
const readTsv = path.join(path.dirname(fileURLToPath(import.meta.url)), path.basename(READ_TSV));
const asView = (v) => `${VIEWS_NAME}.${v}`;
const unplaced = [...untakenViews.map(asView), ...noView];
if (fs.existsSync(readTsv)) {
  let rows;
  try { rows = readReadings(fs.readFileSync(readTsv, 'utf8'), READ_TSV, { first: 'offer', kinds: OFFER_KINDS }); } catch (e) { stop(e.message); }
  const checked = checkReadings(rows, { names: [...viewNames.map(asView), ...names], read: io.read, what: 'offer' });
  const rowOf = new Map(checked.map((x) => [x.setting, x]));
  const withRow = unplaced.filter((n) => rowOf.has(n)), without = unplaced.filter((n) => !rowOf.has(n));
  const placedNow = checked.filter((x) => x.stands !== STANDS.noSetting && !unplaced.includes(x.setting));
  const fallen = checked.filter((x) => x.stands !== STANDS.yes);
  out.push('');
  out.push(`## Read by hand: ${withRow.length} of the ${unplaced.length} offers no file of the game takes`);
  out.push('');
  out.push(`The rows of \`${READ_TSV}\` (${rows.length}), each read by hand on the day its row says and checked here against the tree: ${checked.filter((x) => x.stands === STANDS.yes).length} stand, ${fallen.length} do not (told below). A reading is a person's: MEASURED or STATED as its row says.`);
  out.push('');
  out.push('| What the reading found | Offers |');
  out.push('|---|---|');
  for (const k of OFFER_KINDS) out.push(`| ${k.title} | ${withRow.filter((n) => rowOf.get(n).kind === k.kind).length} |`);
  out.push(`| NO READING YET | ${without.length} |`);
  for (const k of OFFER_KINDS) {
    const list = withRow.filter((n) => rowOf.get(n).kind === k.kind);
    if (!list.length) continue;
    out.push('');
    out.push(`### ${k.title[0].toUpperCase()}${k.title.slice(1)} (${list.length})`);
    out.push('');
    if (k.onALine) {
      out.push('| Offer | Where the reading stands | The words of the line | Read by | Note |');
      out.push('|---|---|---|---|---|');
      for (const n of list) { const x = rowOf.get(n); out.push(`| \`${n}\` | ${x.file} l.${x.line}${x.stands === STANDS.yes ? '' : ` (${x.stands.toUpperCase()})`} | \`${cell(x.words)}\` | ${cell(x.by)} | ${cell(x.note)} |`); }
    } else {
      out.push('| Offer | Read by | Note |');
      out.push('|---|---|---|');
      for (const n of list) { const x = rowOf.get(n); out.push(`| \`${n}\` | ${cell(x.by)} | ${cell(x.note)} |`); }
    }
  }
  out.push('');
  out.push(`### Readings that no longer stand (${fallen.length})`);
  out.push('');
  out.push(fallen.length ? fallen.map((x) => `- \`${x.setting}\` (${READ_TSV} l.${x.at}): ${x.why}`).join('\n') : 'None.');
  out.push('');
  out.push(`### Offers no file of the game takes that have no reading (${without.length})`);
  out.push('');
  out.push(without.length ? without.map((n) => `\`${n}\``).join(', ') : 'None.');
  out.push('');
  out.push(`### Readings of an offer a file of the game now takes (${placedNow.length})`);
  out.push('');
  out.push(placedNow.length ? `Each may go: ${placedNow.map((x) => `\`${x.setting}\` (l.${x.at})`).join(', ')}` : 'None.');
}
const text = `${out.join('\n')}\n`;
if (arg('--write')) { fs.writeFileSync(path.resolve(arg('--write')), text); console.log(`data-unread: ${untakenViews.length} of ${viewNames.length} views and ${untaken.length} of ${values.length} exports that hold a value are taken by no file of the game; written to ${arg('--write')}`); }
else process.stdout.write(text);
