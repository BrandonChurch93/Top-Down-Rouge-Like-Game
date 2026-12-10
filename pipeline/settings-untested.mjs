// THE SETTINGS A FILE OF THE GAME NAMES AND NO TEST NAMES (row O1950 of the list of what is owed; the keeper's
// pick of Dec 9, 2026, 3:12 PM MT). The fourth list beside settings-unread, words-unread and data-unread; a
// list and no gate: it stands on no test, so no owner's merge turns red by it.
//   node pipeline/settings-untested.mjs                 prints the list (Markdown)
//   node pipeline/settings-untested.mjs --write <file>  writes it to <file>
//   node pipeline/settings-untested.mjs --root <tree>   reads another tree than the script's own
//   node pipeline/settings-untested.mjs --at "<time>"   the time the list says it was made at (the caller reads the clock)
//
// It reads every name of src/data/settings.json; every file of the game under src/ outside src/data/ (no test);
// and every file of tests/ and bots/ with the tests under src/. By pipeline/lib/settingsuntested.mjs it lists,
// folder by folder of the game, each setting a file of the game names whole that no test names by any way, with
// the plan's file and line and the value as the plan writes it; and apart those a test reaches only by a way
// with a hole. What the reading cannot see is said at the head of the lib. It types no name of the game.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readTree } from './lib/wordsunread.mjs';
import { settingsUntested } from './lib/settingsuntested.mjs';

const argv = process.argv.slice(2);
const arg = (name) => { const i = argv.indexOf(name); return i === -1 ? undefined : argv[i + 1]; };
const ROOT = path.resolve(arg('--root') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const stop = (msg) => { console.error(`settings-untested: ${msg}`); process.exit(1); };

const SETTINGS = 'src/data/settings.json', PROV = 'src/data/provenance/settings.json';
const io = {
  readdir: (rel) => fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true }).map((e) => ({ name: e.name, dir: e.isDirectory() })),
  read: (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8'),
  size: (rel) => fs.statSync(path.join(ROOT, rel)).size,
};
const read = (rel) => { try { return io.read(rel); } catch { stop(`${rel} is not in the tree ${ROOT}`); } };
const settings = JSON.parse(read(SETTINGS)), prov = JSON.parse(read(PROV));
const names = Object.keys(settings);
if (!names.length) stop(`${SETTINGS} holds no setting`);

const TEST = /\.test\.(ts|mjs|js)$/;
const tree = readTree(io, { notReadUnder: ['src/data/'] });
const game = tree.files.filter((f) => f.kind !== 'data');
const TEST_ROOTS = ['tests', 'bots'].filter((d) => fs.existsSync(path.join(ROOT, d)));
const outside = readTree(io, { roots: TEST_ROOTS, tests: true });
const under = readTree(io, { tests: true, notReadUnder: ['src/data/'] }).files.filter((f) => TEST.test(f.path));
// a file under tests/ or bots/ is a file of the tests whatever its ending says of its place
const tests = [...outside.files, ...under].map((f) => ({ ...f, kind: f.kind === 'data' ? 'carried' : f.kind }));
const r = settingsUntested(names, game, tests);

const cell = (s) => String(s).replaceAll('|', '\\|');
const group = (list) => { const m = new Map(); for (const e of list) { const k = e.folders.join(', '); if (!m.has(k)) m.set(k, []); m.get(k).push(e); } return [...m].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)); };
const out = [];
out.push('# The settings a file of the game names and no test names');
out.push('');
out.push(`Made by \`node pipeline/settings-untested.mjs\`${arg('--at') ? ` at ${arg('--at')}` : ''}. A reading of letters: a test that reaches a setting through a table, a view or a ride without its name is not seen (the setting is listed though a test would see it move), and a test that names a setting and asks nothing of it is taken for one that asks. A comment is no reader. A list to order from; no test stands on it.`);
out.push('');
out.push(`Read: ${names.length} settings of \`${SETTINGS}\`; ${game.length} files of the game under \`src/\` outside \`src/data/\`; ${tests.length} files of the tests (${TEST_ROOTS.map((d) => `${d}/`).join(', ')} and the tests under src/).${[...tree.left, ...outside.left].length ? ` Not read: ${[...tree.left, ...outside.left].join('; ')}.` : ''}`);
out.push('');
out.push('| | Settings |');
out.push('|---|---|');
out.push(`| named whole in a file of the game | ${r.inGame.length} |`);
out.push(`| of them named whole in a test | ${r.asked} |`);
out.push(`| of them reached in a test only by a way with a hole | ${r.byAHole.length} |`);
out.push(`| of them NAMED BY NO TEST | ${r.notAsked.length} |`);
out.push('');
out.push(`## Named by no test: ${r.notAsked.length}`);
for (const [folders, list] of group(r.notAsked)) {
  out.push('');
  out.push(`### ${folders} (${list.length})`);
  out.push('');
  out.push('| Setting | The plan | As the plan writes it | The files of the game that name it |');
  out.push('|---|---|---|---|');
  for (const e of list) out.push(`| \`${e.name}\` | ${prov[e.name]?.file ?? '?'} l.${prov[e.name]?.line ?? '?'} | ${cell(settings[e.name]?.raw ?? '')} | ${e.files.slice(0, 3).join(', ')}${e.files.length > 3 ? ` and ${e.files.length - 3} more` : ''} |`);
}
if (!r.notAsked.length) { out.push(''); out.push('None.'); }
out.push('');
out.push(`## Reached in a test only by a way with a hole: ${r.byAHole.length}`);
for (const [folders, list] of group(r.byAHole)) {
  out.push('');
  out.push(`### ${folders} (${list.length})`);
  out.push('');
  out.push('| Setting | The way | The test |');
  out.push('|---|---|---|');
  for (const e of list) out.push(`| \`${e.name}\` | ${e.how}${e.by ? `: ${cell(e.by)}` : ''} | ${e.where} |`);
}
if (!r.byAHole.length) { out.push(''); out.push('None.'); }
const text = `${out.join('\n')}\n`;
if (arg('--write')) fs.writeFileSync(path.resolve(arg('--write')), text); else process.stdout.write(text);
