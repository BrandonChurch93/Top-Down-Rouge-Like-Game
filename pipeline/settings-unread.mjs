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
// by its two parts in one file of the code, by a template with a hole, by its three pieces quoted in one file of
// the code (a weapon's row: a start, a key and a stat the code joins), only in a view of the data, only in the
// plan's record in the data (the lists of a first run, the plan's tables, the composed screens), or by no file.
// Each name that no file names is listed with the plan's file and line and the value as the plan writes it.
//
// WHAT THE LIST IS AND IS NOT. It is a reading of letters. "Named" is not "used rightly": three common words quoted
// in one long file make a chance reading by pieces (the list tells the three words). A COMMENT IS NO READER: the
// code is read without its comments (pipeline/lib/nocomment.mjs), a name that only a comment of the code names takes
// the next way that holds, and the list tells each such name with the file of the comment. "Not named" is not always
// "not used": the same value may reach the game through a view of the data under another name (a card read by
// place), and the list cannot see that; where only a file of the data names a setting, the file is told. No test
// stands on the list. It types no name and no number of the game.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOW, howNamed, notTold, readTree, standsAsName } from './lib/wordsunread.mjs';
import { KINDS, STANDS, checkReadings, readReadings } from './lib/readings.mjs';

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
// The plan's record in the data: the lists of names a first run needs, the plan's tables copied whole, the plan's
// screens as composed. Every other file of the data is a view the game reads its values from.
const RECORD = ['src/data/first-run.json'], RECORD_UNDER = ['src/data/plan-tables/', 'src/data/ui/'];
const record = (p) => RECORD.includes(p) || RECORD_UNDER.some((d) => p.startsWith(d));
const how = howNamed(names, files, { record });
const of = (h) => names.filter((n) => how[n].how === h);
// A comment is no reader: the names that a comment of the code names and no line of it, and the files of the
// code whose comments the reader could not tell (each read whole).
const saidOnly = names.filter((n) => how[n].comment), whole = notTold(files);
// A limit of the plan is often held by a tool or a test and by no file of the game: for the names no file of
// the game's code and no view names, the code outside src/ is read too (with its tests), and each such file told.
const OUTSIDE = ['tools', 'tests', 'bots', 'pipeline'].filter((d) => fs.existsSync(path.join(ROOT, d)));
const outsideFiles = readTree(io, { roots: OUTSIDE, tests: true }).files.filter((f) => f.kind === 'code');
const outside = Object.fromEntries([...of(HOW.none), ...of(HOW.record)].map((n) => [n, outsideFiles.filter((f) => f.text.includes(n) && standsAsName(f.text, n)).map((f) => f.path)]));
const outsideOf = (n) => (outside[n].length ? `${outside[n].slice(0, 4).join(', ')}${outside[n].length > 4 ? ` and ${outside[n].length - 4} more` : ''}` : 'none');
const cell = (s) => String(s).replaceAll('|', '\\|');
const place = (n) => `${prov[n]?.file ?? '?'} l.${prov[n]?.line ?? '?'}`;
const byFile = (list, file) => { const m = new Map(); for (const n of list) { const f = file(n); if (!m.has(f)) m.set(f, []); m.get(f).push(n); } return [...m].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)); };

const out = [];
out.push('# The settings of the plan that no file of the game names');
out.push('');
out.push(`Made by \`node pipeline/settings-unread.mjs\`${arg('--at') ? ` at ${arg('--at')}` : ''}. A reading of letters: a value may reach the game through a view of the data under another name, which this list cannot see. A comment is no reader: the code is read without its comments, and a name that only a comment names is told. A list to order from; no test stands on it.`);
out.push('');
out.push(`Read: ${names.length} settings of \`${SETTINGS}\`; ${files.length} files under \`src/\` (${files.filter((f) => f.kind === 'code').length} of the game's code, ${files.filter((f) => f.kind === 'carried').length} carried, ${files.filter((f) => f.kind === 'data').length} of the data beside the settings).${whole.length ? ` Read with their comments, the marks of the file not closing for the reader: ${whole.join(', ')}.` : ''}${left.length ? ` Left unread: ${left.join('; ')}.` : ''}`);
out.push('');
out.push('| How a setting is named | Settings |');
out.push('|---|---|');
out.push(`| in a file of the game's code | ${of(HOW.code).length} |`);
out.push(`| in a file the game carries, and in no code | ${of(HOW.carried).length} |`);
out.push(`| by its two parts in one file of the game's code | ${of(HOW.parts).length} |`);
out.push(`| by a template with a hole of the game's code | ${of(HOW.template).length} |`);
out.push(`| by its three pieces quoted in one file of the game's code (a start, a key and a stat) | ${of(HOW.pieces).length} |`);
out.push(`| only in a view of the data (a weapon's row, a card, a view) | ${of(HOW.data).length} |`);
out.push(`| only in the plan's record in the data (${[...RECORD, ...RECORD_UNDER].map((x) => x.replace('src/data/', '')).join(', ')}) | ${of(HOW.record).length} |`);
out.push(`| BY NO FILE of the game | ${of(HOW.none).length} |`);
out.push(`| of the rows above but the first: named besides by a comment of the code, and by no line of it | ${saidOnly.length} |`);
out.push('');
out.push(`No code of the game and no view names ${of(HOW.none).length + of(HOW.record).length} (the last two rows); of them ${[...of(HOW.none), ...of(HOW.record)].filter((n) => outside[n].length).length} are named by code outside \`src/\` (a tool, a test, a script of the data), which leaves ${[...of(HOW.none), ...of(HOW.record)].filter((n) => !outside[n].length).length} that no code anywhere names.`);
out.push('');
out.push(`## Named by no file of the game: ${of(HOW.none).length}`);
for (const [f, list] of byFile(of(HOW.none), (n) => prov[n]?.file ?? '?')) {
  out.push('');
  out.push(`### ${f} (${list.length})`);
  out.push('');
  out.push(`| Setting | Line | As the plan writes it | Code outside src/ that names it (${OUTSIDE.map((d) => `${d}/`).join(', ')}) |`);
  out.push('|---|---|---|---|');
  for (const n of list) out.push(`| \`${n}\` | l.${prov[n]?.line ?? '?'} | ${cell(settings[n]?.raw ?? '')} | ${outsideOf(n)} |`);
}
out.push('');
for (const [h, title, note] of [
  [HOW.record, "Named only in the plan's record in the data", 'No view of the game and no file of its code names these: the record lists them and nothing reads the list by these names. By the file of the record that names it first, and under it by the file of the plan.'],
  [HOW.data, 'Named only in a view of the data', 'By the view that names it first, and under it by the file of the plan. Whether the game reads the view for this value is not said here.'],
]) {
  out.push('');
  out.push(`## ${title}: ${of(h).length}`);
  out.push('');
  out.push(note);
  for (const [f, list] of byFile(of(h), (n) => how[n].where[0])) {
    out.push('');
    out.push(`### ${f} (${list.length})`);
    out.push('');
    for (const [pf, ns] of byFile(list, (n) => prov[n]?.file ?? '?')) out.push(`- ${pf} (${ns.length}): ${ns.map((n) => `\`${n}\``).join(', ')}`);
  }
  if (h === HOW.record) {
    const held = of(h).filter((n) => outside[n].length);
    out.push('');
    out.push(`Of these, named by code outside src/ (${held.length}): ${held.map((n) => `\`${n}\` (${outsideOf(n)})`).join('; ') || 'none'}.`);
  }
}
for (const [h, title] of [[HOW.template, 'Named by a template with a hole'], [HOW.pieces, 'Named by its pieces quoted in one file of the code']]) {
  out.push('');
  out.push(`## ${title}: ${of(h).length}`);
  out.push('');
  if (h === HOW.template) for (const [f, ns] of byFile(of(h), (n) => `\`${how[n].by}\` in ${how[n].where[0]}`)) out.push(`- ${f} (${ns.length}): ${ns.map((n) => `\`${n}\``).join(', ')}`);
  else for (const [f, ns] of byFile(of(h), (n) => how[n].where[0])) out.push(`- ${f} (${ns.length}): ${ns.map((n) => `\`${n}\` (${how[n].by})`).join(', ')}`);
}
for (const [h, title] of [[HOW.parts, 'Named by its two parts in one file of the code'], [HOW.carried, 'Named in a carried file and in no code']]) {
  out.push('');
  out.push(`## ${title}: ${of(h).length}`);
  out.push('');
  for (const [f, ns] of byFile(of(h), (n) => how[n].where[0])) out.push(`- ${f} (${ns.length}): ${ns.map((n) => `\`${n}\``).join(', ')}`);
}
out.push('');
out.push(`## Named by a comment of the code and by no line of it: ${saidOnly.length}`);
out.push('');
out.push(saidOnly.length ? 'A comment reads nothing: each of these stands above by the way that holds without the comment. By that way, with the file whose comment names it.' : 'None.');
for (const [h, title] of [[HOW.none, 'by no file of the game'], [HOW.record, "only in the plan's record"], [HOW.data, 'only in a view of the data'], [HOW.carried, 'in a carried file'], [HOW.parts, 'by its two parts'], [HOW.template, 'by a template with a hole'], [HOW.pieces, 'by its pieces quoted in one file']]) {
  const list = saidOnly.filter((n) => how[n].how === h);
  if (list.length) out.push(`- ${title} (${list.length}): ${list.map((n) => `\`${n}\` (${how[n].comment[0]})`).join(', ')}`);
}
// THE HAND READINGS (pipeline/settings-unread.read.tsv, the script's own file whatever tree is read): what the
// letters cannot tell of the names above was read by hand, a row a name with the file, the line and the words of
// the line it stands on. Each row is checked against the tree read: a row whose line no longer reads so is told.
const READ_TSV = 'pipeline/settings-unread.read.tsv';
const readTsv = path.join(path.dirname(fileURLToPath(import.meta.url)), path.basename(READ_TSV));
if (fs.existsSync(readTsv)) {
  let rows;
  try { rows = readReadings(fs.readFileSync(readTsv, 'utf8'), READ_TSV); } catch (e) { stop(e.message); }
  const checked = checkReadings(rows, { names, read: io.read });
  const unplaced = [...of(HOW.none), ...of(HOW.record), ...of(HOW.data)];
  const rowOf = new Map(checked.map((r) => [r.setting, r]));
  const withRow = unplaced.filter((n) => rowOf.has(n)), without = unplaced.filter((n) => !rowOf.has(n));
  const placedNow = checked.filter((r) => r.stands !== STANDS.noSetting && !unplaced.includes(r.setting));
  const fallen = checked.filter((r) => r.stands !== STANDS.yes);
  out.push('');
  out.push(`## Read by hand: ${withRow.length} of the ${unplaced.length} the list cannot place`);
  out.push('');
  out.push(`The rows of \`${READ_TSV}\` (${rows.length}), each read by hand on the day its row says and checked here against the tree: ${checked.filter((r) => r.stands === STANDS.yes).length} stand, ${fallen.length} do not (told below). A reading is a person's: MEASURED or STATED as its row says.`);
  out.push('');
  out.push('| What the reading found | Settings |');
  out.push('|---|---|');
  for (const k of KINDS) out.push(`| ${k.title} | ${withRow.filter((n) => rowOf.get(n).kind === k.kind).length} |`);
  out.push(`| NO READING YET | ${without.length} |`);
  for (const k of KINDS) {
    const list = withRow.filter((n) => rowOf.get(n).kind === k.kind);
    if (!list.length) continue;
    out.push('');
    out.push(`### ${k.title[0].toUpperCase()}${k.title.slice(1)} (${list.length})`);
    out.push('');
    if (k.onALine) {
      out.push('| Setting | Where the reading stands | The words of the line | Read by | Note |');
      out.push('|---|---|---|---|---|');
      for (const n of list) { const r = rowOf.get(n); out.push(`| \`${n}\` | ${r.file} l.${r.line}${r.stands === STANDS.yes ? '' : ` (${r.stands.toUpperCase()})`} | \`${cell(r.words)}\` | ${cell(r.by)} | ${cell(r.note)} |`); }
    } else {
      out.push('| Setting | The plan | Read by | Note |');
      out.push('|---|---|---|---|');
      for (const n of list) { const r = rowOf.get(n); out.push(`| \`${n}\` | ${place(n)} | ${cell(r.by)} | ${cell(r.note)} |`); }
    }
  }
  out.push('');
  out.push(`### Readings that no longer stand (${fallen.length})`);
  out.push('');
  out.push(fallen.length ? 'Each is read again by hand, and its row written anew.' : 'None.');
  for (const r of fallen) out.push(`- \`${r.setting}\` (${READ_TSV} l.${r.at}, ${r.kind}): ${r.why}.`);
  out.push('');
  out.push(`### Names the list cannot place that have no reading (${without.length})`);
  out.push('');
  out.push(without.length ? without.map((n) => `\`${n}\` (${place(n)})`).join(', ') + '.' : 'None.');
  out.push('');
  out.push(`### Readings of a name the list now places (${placedNow.length})`);
  out.push('');
  out.push(placedNow.length ? 'The letters name each of these now; its row may go.' : 'None.');
  for (const r of placedNow) out.push(`- \`${r.setting}\` (${READ_TSV} l.${r.at}, ${r.kind}): now named ${how[r.setting].how}${how[r.setting].where?.[0] ? ` (${how[r.setting].where[0]})` : ''}.`);
}
out.push('');
const md = out.join('\n');
const to = arg('--write');
if (to) fs.writeFileSync(path.resolve(to), md); else process.stdout.write(md);
