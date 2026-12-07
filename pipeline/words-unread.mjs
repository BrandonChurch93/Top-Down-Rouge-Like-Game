// THE WORDS OF THE PLAN THAT NO FILE OF THE GAME NAMES (the lead's yes of Dec 6, 2026, 9:37 AM MT: "a list and
// no gate").
//   node pipeline/words-unread.mjs                 prints the list (Markdown)
//   node pipeline/words-unread.mjs --write <file>  writes it to <file>
//   node pipeline/words-unread.mjs --root <tree>   reads another tree than the script's own (a checkout of a head)
//   node pipeline/words-unread.mjs --at "<time>"   the time the list says it was made at (the clock is read by the caller)
//
// What the letters cannot tell of a key was read by hand, a row a key in pipeline/words-unread.read.tsv (the
// lead's yes of Dec 6, 2026, 12:03 PM MT: "a list and no gate, red first"): the list ends with those rows, each
// checked against the tree read, and names every row that no longer stands.
//
// It reads every key of src/data/text.json and every file under src/ (but the text itself, its typed list of
// keys, the records of where the data came from, and the tests), and says by pipeline/lib/wordsunread.mjs how each
// key is named: whole in the game's code, whole in a file the game carries, by a pattern of the code, only through
// the data beside the text, or by no file. Each key that no file names is listed with the plan's file, line and
// the heading it stands under there, and its words.
//
// WHAT THE LIST IS AND IS NOT. It is a reading of letters. "Named" is not "shown": a key a file names may still be
// shown by no screen. "Not named" is not always "not shown": a key put together in a way the reader's patterns do
// not see is listed though it is read. A COMMENT IS NO READER: the code is read without its comments
// (pipeline/lib/nocomment.mjs), a key that only a comment of the code names takes the next way that holds, and
// the list tells each such key with the file of the comment. No test stands on the list, so no change of another owner's file turns a
// test of the data red. It types no key and no word of the game.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOW, howRead, notTold, readTree } from './lib/wordsunread.mjs';
import { STANDS, WORD_KINDS, checkReadings, readReadings } from './lib/readings.mjs';

const argv = process.argv.slice(2);
const arg = (name) => { const i = argv.indexOf(name); return i === -1 ? undefined : argv[i + 1]; };
const ROOT = path.resolve(arg('--root') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const stop = (msg) => { console.error(`words-unread: ${msg}`); process.exit(1); };

const TEXT = 'src/data/text.json', PROV = 'src/data/provenance/text.json';
// Not read: the text and its typed list of keys (they hold every key), the records of the data's sources, the
// tests, and a carried file that by its own note no build reads (readTree of the reader).
const io = {
  readdir: (rel) => fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true }).map((e) => ({ name: e.name, dir: e.isDirectory() })),
  read: (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8'),
  size: (rel) => fs.statSync(path.join(ROOT, rel)).size,
};
const read = (rel) => { try { return io.read(rel); } catch { stop(`${rel} is not in the tree ${ROOT}`); } };
const text = JSON.parse(read(TEXT)), prov = JSON.parse(read(PROV));
if (!text.strings || typeof text.strings !== 'object') stop(`${TEXT} holds no \`strings\``);
const keys = Object.keys(text.strings);

const { files, left } = readTree(io, { notRead: [TEXT, 'src/data/text.ts'], notReadUnder: ['src/data/provenance/'] });
// the cards of the ranks stand inside the text's own file: the lines they name are carried on by the data
if (text.rankCards) files.push({ path: `${TEXT} (rankCards)`, text: JSON.stringify(text.rankCards), kind: 'data' });

const how = howRead(keys, files, text.strings);
const count = (h) => keys.filter((k) => how[k].how === h).length;
// A comment is no reader: the keys that a comment of the code names whole and no line of it, and the files of
// the code whose comments the reader could not tell (each read whole).
const saidOnly = keys.filter((k) => how[k].comment), whole = notTold(files);
const cell = (s) => String(s).replaceAll('|', '\\|');
const heading = (k) => { const s = prov[k]?.section; return Array.isArray(s) ? s[s.length - 1] : '(no heading in the record)'; };
const place = (k) => `${prov[k]?.file ?? '?'} l.${prov[k]?.line ?? '?'}`;

const out = [];
out.push('# The words of the plan that no file of the game names');
out.push('');
out.push(`Made by \`node pipeline/words-unread.mjs\`${arg('--at') ? ` at ${arg('--at')}` : ''}. A reading of letters: "named" is not "shown", and a key put together in a way the reader's patterns do not see is listed though it is read. A comment is no reader: the code is read without its comments, and a key that only a comment names is told. A list to order from; no test stands on it.`);
out.push('');
out.push(`Read: ${keys.length} keys of \`${TEXT}\`; ${files.length} files under \`src/\` (${files.filter((f) => f.kind === 'code').length} of the game's code, ${files.filter((f) => f.kind === 'carried').length} carried, ${files.filter((f) => f.kind === 'data').length} of the data beside the text).${whole.length ? ` Read with their comments, the marks of the file not closing for the reader: ${whole.join(', ')}.` : ''}${left.length ? ` Left unread: ${left.join('; ')}.` : ''}`);
out.push('');
out.push('| How a key is named | Keys |');
out.push('|---|---|');
out.push(`| whole in a file of the game's code | ${count(HOW.code)} |`);
out.push(`| whole in a file the game carries (a layout, a table), and in no code | ${count(HOW.carried)} |`);
out.push(`| by a pattern of the game's code (a start, or a template with a hole) | ${count(HOW.pattern)} |`);
out.push(`| only through the data beside the text (a view, a card of the ranks) | ${count(HOW.data)} |`);
out.push(`| BY NO FILE | ${count(HOW.none)} |`);
out.push(`| of the rows above but the first: named besides by a comment of the code, and by no line of it | ${saidOnly.length} |`);
out.push('');
const none = keys.filter((k) => how[k].how === HOW.none);
out.push(`## Named by no file: ${none.length}`);
const byHeading = new Map();
for (const k of none) { const h = `${prov[k]?.file ?? '?'}: ${heading(k)}`; if (!byHeading.has(h)) byHeading.set(h, []); byHeading.get(h).push(k); }
for (const [h, list] of byHeading) {
  out.push('');
  out.push(`### ${h} (${list.length})`);
  out.push('');
  out.push('| Key | Line | Words | The plan\'s mark |');
  out.push('|---|---|---|---|');
  for (const k of list) out.push(`| \`${k}\` | ${place(k)} | ${cell(text.strings[k])} | ${cell(prov[k]?.status ?? prov[k]?.source ?? '')} |`);
}
for (const [h, title] of [[HOW.data, 'Named only through the data beside the text'], [HOW.pattern, 'Named by a pattern of the code alone']]) {
  const list = keys.filter((k) => how[k].how === h);
  out.push('');
  out.push(`## ${title}: ${list.length}`);
  out.push('');
  out.push('| By | In | Keys | The first of them |');
  out.push('|---|---|---|---|');
  const groups = new Map();
  for (const k of list) { const g = `${how[k].by ?? 'whole'}\t${how[k].where[0]}`; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(k); }
  for (const [g, ks] of groups) { const [by, where] = g.split('\t'); out.push(`| \`${by}\` | ${where} | ${ks.length} | \`${ks[0]}\` |`); }
  if (h !== HOW.data) continue;
  // a key that stands whole in a file of the data alone: each by name, since no code and no carried file of the game names it
  out.push('');
  out.push('Each key that stands whole in a file of the data and in no file of the game:');
  out.push('');
  out.push('| Key | Line | Words | Named in |');
  out.push('|---|---|---|---|');
  for (const k of list) if (how[k].by === undefined) out.push(`| \`${k}\` | ${place(k)} | ${cell(text.strings[k])} | ${how[k].where.join(', ')} |`);
}
out.push('');
out.push(`## Named by a comment of the code and by no line of it: ${saidOnly.length}`);
out.push('');
out.push(saidOnly.length ? 'A comment reads nothing: each of these stands above by the way that holds without the comment. By that way, with the file whose comment names it.' : 'None.');
for (const [h, title] of [[HOW.none, 'by no file'], [HOW.data, 'only through the data beside the text'], [HOW.carried, 'whole in a carried file'], [HOW.pattern, 'by a pattern of the code']]) {
  const list = saidOnly.filter((k) => how[k].how === h);
  if (list.length) out.push(`- ${title} (${list.length}): ${list.map((k) => `\`${k}\` (${how[k].comment[0]})`).join(', ')}`);
}
// THE HAND READINGS (pipeline/words-unread.read.tsv, the script's own file whatever tree is read): what the letters
// cannot tell of the keys no file of the game names was read by hand, a row a key. Each row is checked against the
// tree read: a row whose line no longer reads so, or whose file now holds what it did not, is told.
const READ_TSV = 'pipeline/words-unread.read.tsv';
const readTsv = path.join(path.dirname(fileURLToPath(import.meta.url)), path.basename(READ_TSV));
if (fs.existsSync(readTsv)) {
  let rows;
  try { rows = readReadings(fs.readFileSync(readTsv, 'utf8'), READ_TSV, { first: 'key', kinds: WORD_KINDS }); } catch (e) { stop(e.message); }
  const checked = checkReadings(rows, { names: keys, read: io.read, what: 'key' });
  const unplaced = keys.filter((k) => how[k].how === HOW.none || how[k].how === HOW.data);
  const rowOf = new Map(checked.map((r) => [r.setting, r]));
  const withRow = unplaced.filter((k) => rowOf.has(k)), without = unplaced.filter((k) => !rowOf.has(k));
  const placedNow = checked.filter((r) => r.stands !== STANDS.noSetting && !unplaced.includes(r.setting));
  const fallen = checked.filter((r) => r.stands !== STANDS.yes);
  out.push('');
  out.push(`## Read by hand: ${withRow.length} of the ${unplaced.length} keys that no file of the game names`);
  out.push('');
  out.push(`The rows of \`${READ_TSV}\` (${rows.length}), each read by hand on the day its row says and checked here against the tree: ${checked.filter((r) => r.stands === STANDS.yes).length} stand, ${fallen.length} do not (told below). A reading is a person's: MEASURED or STATED as its row says.`);
  out.push('');
  out.push('| What the reading found | Keys |');
  out.push('|---|---|');
  for (const k of WORD_KINDS) out.push(`| ${k.title} | ${withRow.filter((n) => rowOf.get(n).kind === k.kind).length} |`);
  out.push(`| NO READING YET | ${without.length} |`);
  for (const k of WORD_KINDS) {
    const list = withRow.filter((n) => rowOf.get(n).kind === k.kind);
    if (!list.length) continue;
    out.push('');
    out.push(`### ${k.title[0].toUpperCase()}${k.title.slice(1)} (${list.length})`);
    out.push('');
    // rows of one reading are told once, with their keys: a family of keys stands on one line
    // (a note that opens with the key's own place in the plan is told without it: the place stands with the key)
    const bare = (note) => note.replace(/^\S+ l\.\d+\s*[;:.,]?\s*/, '');
    const groups = new Map();
    for (const n of list) { const r = rowOf.get(n); const g = [r.file ?? '', r.line ?? '', r.words ?? '', r.stands, r.by, bare(r.note)].join('\t'); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(n); }
    const told = (ns) => ns.map((n) => `\`${n}\` (${cell(text.strings[n])}; ${place(n)})`).join(', ');
    if (k.onALine || k.absent) {
      out.push(`| Keys (their words) | ${k.absent ? 'The file that does not hold' : 'Where the reading stands'} | ${k.absent ? 'These words' : 'The words of the line'} | Read by | Note |`);
      out.push('|---|---|---|---|---|');
      for (const ns of groups.values()) { const r = rowOf.get(ns[0]); out.push(`| ${told(ns)} | ${r.file}${k.absent ? '' : ` l.${r.line}`}${r.stands === STANDS.yes ? '' : ` (${r.stands.toUpperCase()})`} | \`${cell(r.words)}\` | ${cell(r.by)} | ${cell(bare(r.note))} |`); }
    } else {
      out.push('| Keys (their words) | Read by | Note |');
      out.push('|---|---|---|');
      for (const ns of groups.values()) { const r = rowOf.get(ns[0]); out.push(`| ${told(ns)} | ${cell(r.by)} | ${cell(bare(r.note))} |`); }
    }
  }
  out.push('');
  out.push(`### Readings that no longer stand (${fallen.length})`);
  out.push('');
  out.push(fallen.length ? 'Each is read again by hand, and its row written anew.' : 'None.');
  for (const r of fallen) out.push(`- \`${r.setting}\` (${READ_TSV} l.${r.at}, ${r.kind}): ${r.why}.`);
  out.push('');
  out.push(`### Keys no file names that have no reading (${without.length})`);
  out.push('');
  out.push(without.length ? without.map((n) => `\`${n}\` (${place(n)})`).join(', ') + '.' : 'None.');
  out.push('');
  out.push(`### Readings of a key a file of the game now names (${placedNow.length})`);
  out.push('');
  out.push(placedNow.length ? 'The letters name each of these now; its row may go.' : 'None.');
  for (const r of placedNow) out.push(`- \`${r.setting}\` (${READ_TSV} l.${r.at}, ${r.kind}): now named ${how[r.setting].how}${how[r.setting].where?.[0] ? ` (${how[r.setting].where[0]})` : ''}.`);
}
out.push('');
const md = out.join('\n');
const to = arg('--write');
if (to) fs.writeFileSync(path.resolve(to), md); else process.stdout.write(md);
