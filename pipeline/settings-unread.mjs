// THE SETTINGS OF THE PLAN THAT NO FILE OF THE GAME NAMES (the lead's yes of Dec 6, 2026, 9:45 AM MT: "the same
// list for the 1,350 settings"). The second half of pipeline/words-unread.mjs; a list and no gate.
//   node pipeline/settings-unread.mjs                 prints the list (Markdown)
//   node pipeline/settings-unread.mjs --write <file>  writes it to <file>
//   node pipeline/settings-unread.mjs --root <tree>   reads another tree than the script's own (a checkout of a head)
//   node pipeline/settings-unread.mjs --at "<time>"   the time the list says it was made at (the clock is read by the caller)
//
// It reads every name of src/data/settings.json and every file under src/ (but the settings themselves, their
// typed list of names, the records of where the data came from, and the tests), and says by
// pipeline/lib/wordsunread.mjs (howNamed) how each name is named: in the game's code, in a file the game carries,
// by its two parts in one file of the code, only in a file of the data beside the settings, or by no file. Each
// name that no file names is listed with the plan's file and line and the value as the plan writes it.
//
// WHAT THE LIST IS AND IS NOT. It is a reading of letters. "Named" is not "used rightly": a name may stand in a
// comment. "Not named" is not always "not used": the same value may reach the game through a view of the data
// under another name (a weapon's form, a card), and the list cannot see that; where only a file of the data names
// a setting, the file is told. No test stands on the list. It types no name and no number of the game.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOW, howNamed, readTree } from './lib/wordsunread.mjs';

const argv = process.argv.slice(2);
const arg = (name) => { const i = argv.indexOf(name); return i === -1 ? undefined : argv[i + 1]; };
const ROOT = path.resolve(arg('--root') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const stop = (msg) => { console.error(`settings-unread: ${msg}`); process.exit(1); };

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

const { files, left } = readTree(io, { notRead: [SETTINGS, 'src/data/settings.ts'], notReadUnder: ['src/data/provenance/'] });
const how = howNamed(names, files);
const of = (h) => names.filter((n) => how[n].how === h);
const cell = (s) => String(s).replaceAll('|', '\\|');
const place = (n) => `${prov[n]?.file ?? '?'} l.${prov[n]?.line ?? '?'}`;
const byFile = (list, file) => { const m = new Map(); for (const n of list) { const f = file(n); if (!m.has(f)) m.set(f, []); m.get(f).push(n); } return [...m].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)); };

const out = [];
out.push('# The settings of the plan that no file of the game names');
out.push('');
out.push(`Made by \`node pipeline/settings-unread.mjs\`${arg('--at') ? ` at ${arg('--at')}` : ''}. A reading of letters: a name may stand in a comment, and a value may reach the game through a view of the data under another name, which this list cannot see. A list to order from; no test stands on it.`);
out.push('');
out.push(`Read: ${names.length} settings of \`${SETTINGS}\`; ${files.length} files under \`src/\` (${files.filter((f) => f.kind === 'code').length} of the game's code, ${files.filter((f) => f.kind === 'carried').length} carried, ${files.filter((f) => f.kind === 'data').length} of the data beside the settings).${left.length ? ` Left unread: ${left.join('; ')}.` : ''}`);
out.push('');
out.push('| How a setting is named | Settings |');
out.push('|---|---|');
out.push(`| in a file of the game's code | ${of(HOW.code).length} |`);
out.push(`| in a file the game carries, and in no code | ${of(HOW.carried).length} |`);
out.push(`| by its two parts in one file of the game's code | ${of(HOW.parts).length} |`);
out.push(`| only in a file of the data beside the settings | ${of(HOW.data).length} |`);
out.push(`| BY NO FILE | ${of(HOW.none).length} |`);
out.push('');
out.push(`## Named by no file: ${of(HOW.none).length}`);
for (const [f, list] of byFile(of(HOW.none), (n) => prov[n]?.file ?? '?')) {
  out.push('');
  out.push(`### ${f} (${list.length})`);
  out.push('');
  out.push('| Setting | Line | As the plan writes it |');
  out.push('|---|---|---|');
  for (const n of list) out.push(`| \`${n}\` | l.${prov[n]?.line ?? '?'} | ${cell(settings[n]?.raw ?? '')} |`);
}
out.push('');
out.push(`## Named only in a file of the data beside the settings: ${of(HOW.data).length}`);
out.push('');
out.push('By the file of the data that names it (the first, where more than one does), and under it by the file of the plan the setting is read from. Whether the game reads the file of the data for this value is not said here.');
for (const [f, list] of byFile(of(HOW.data), (n) => how[n].where[0])) {
  out.push('');
  out.push(`### ${f} (${list.length})`);
  out.push('');
  for (const [pf, ns] of byFile(list, (n) => prov[n]?.file ?? '?')) out.push(`- ${pf} (${ns.length}): ${ns.map((n) => `\`${n}\``).join(', ')}`);
}
for (const [h, title] of [[HOW.parts, 'Named by its two parts in one file of the code'], [HOW.carried, 'Named in a carried file and in no code']]) {
  out.push('');
  out.push(`## ${title}: ${of(h).length}`);
  out.push('');
  for (const [f, ns] of byFile(of(h), (n) => how[n].where[0])) out.push(`- ${f} (${ns.length}): ${ns.map((n) => `\`${n}\``).join(', ')}`);
}
out.push('');
const md = out.join('\n');
const to = arg('--write');
if (to) fs.writeFileSync(path.resolve(to), md); else process.stdout.write(md);
