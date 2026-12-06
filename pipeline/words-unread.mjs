// THE WORDS OF THE PLAN THAT NO FILE OF THE GAME NAMES (the lead's yes of Dec 6, 2026, 9:37 AM MT: "a list and
// no gate").
//   node pipeline/words-unread.mjs                 prints the list (Markdown)
//   node pipeline/words-unread.mjs --write <file>  writes it to <file>
//   node pipeline/words-unread.mjs --root <tree>   reads another tree than the script's own (a checkout of a head)
//   node pipeline/words-unread.mjs --at "<time>"   the time the list says it was made at (the clock is read by the caller)
//
// It reads every key of src/data/text.json and every file under src/ (but the text itself, its typed list of
// keys, the records of where the data came from, and the tests), and says by pipeline/lib/wordsunread.mjs how each
// key is named: whole in the game's code, whole in a file the game carries, by a pattern of the code, only through
// the data beside the text, or by no file. Each key that no file names is listed with the plan's file, line and
// the heading it stands under there, and its words.
//
// WHAT THE LIST IS AND IS NOT. It is a reading of letters. "Named" is not "shown": a key a file names may still be
// shown by no screen. "Not named" is not always "not shown": a key put together in a way the reader's patterns do
// not see is listed though it is read. No test stands on the list, so no change of another owner's file turns a
// test of the data red. It types no key and no word of the game.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOW, howRead } from './lib/wordsunread.mjs';

const argv = process.argv.slice(2);
const arg = (name) => { const i = argv.indexOf(name); return i === -1 ? undefined : argv[i + 1]; };
const ROOT = path.resolve(arg('--root') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const stop = (msg) => { console.error(`words-unread: ${msg}`); process.exit(1); };

const TEXT = 'src/data/text.json', PROV = 'src/data/provenance/text.json';
// Not read: the text and its typed list of keys (they hold every key), the records of the data's sources, and one
// carried file that by its own note no build reads.
const NOT_READ = [TEXT, 'src/data/text.ts'];
const NOT_READ_UNDER = ['src/data/provenance/'];
const NOTE_OF_NO_READER = /no build made today reads this file/;
const CODE = /\.(ts|mjs|js|html|css)$/, CARRIED = /\.(json|tsv)$/, TEST = /\.test\.(ts|mjs|js)$/;
const MOST_BYTES = 8_000_000;

const read = (rel) => { try { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); } catch { stop(`${rel} is not in the tree ${ROOT}`); } };
const text = JSON.parse(read(TEXT)), prov = JSON.parse(read(PROV));
if (!text.strings || typeof text.strings !== 'object') stop(`${TEXT} holds no \`strings\``);
const keys = Object.keys(text.strings);

const files = [], left = [];
(function walk(rel) {
  for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    const p = `${rel}/${e.name}`;
    if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p); continue; }
    if (NOT_READ.includes(p) || NOT_READ_UNDER.some((d) => p.startsWith(d)) || TEST.test(p)) continue;
    const inData = p.startsWith('src/data/');
    const kind = inData ? (CODE.test(p) || CARRIED.test(p) ? 'data' : undefined) : CODE.test(p) ? 'code' : CARRIED.test(p) ? 'carried' : undefined;
    if (kind === undefined) continue;
    if (fs.statSync(path.join(ROOT, p)).size > MOST_BYTES) { left.push(`${p} (over ${MOST_BYTES} bytes)`); continue; }
    const t = fs.readFileSync(path.join(ROOT, p), 'utf8');
    if (kind === 'carried' && NOTE_OF_NO_READER.test(t.slice(0, 600))) { left.push(`${p} (its own note: no build reads it)`); continue; }
    files.push({ path: p, text: t, kind });
  }
})('src');
// the cards of the ranks stand inside the text's own file: the lines they name are carried on by the data
if (text.rankCards) files.push({ path: `${TEXT} (rankCards)`, text: JSON.stringify(text.rankCards), kind: 'data' });

const how = howRead(keys, files, text.strings);
const count = (h) => keys.filter((k) => how[k].how === h).length;
const cell = (s) => String(s).replaceAll('|', '\\|');
const heading = (k) => { const s = prov[k]?.section; return Array.isArray(s) ? s[s.length - 1] : '(no heading in the record)'; };
const place = (k) => `${prov[k]?.file ?? '?'} l.${prov[k]?.line ?? '?'}`;

const out = [];
out.push('# The words of the plan that no file of the game names');
out.push('');
out.push(`Made by \`node pipeline/words-unread.mjs\`${arg('--at') ? ` at ${arg('--at')}` : ''}. A reading of letters: "named" is not "shown", and a key put together in a way the reader's patterns do not see is listed though it is read. A list to order from; no test stands on it.`);
out.push('');
out.push(`Read: ${keys.length} keys of \`${TEXT}\`; ${files.length} files under \`src/\` (${files.filter((f) => f.kind === 'code').length} of the game's code, ${files.filter((f) => f.kind === 'carried').length} carried, ${files.filter((f) => f.kind === 'data').length} of the data beside the text).${left.length ? ` Left unread: ${left.join('; ')}.` : ''}`);
out.push('');
out.push('| How a key is named | Keys |');
out.push('|---|---|');
out.push(`| whole in a file of the game's code | ${count(HOW.code)} |`);
out.push(`| whole in a file the game carries (a layout, a table), and in no code | ${count(HOW.carried)} |`);
out.push(`| by a pattern of the game's code (a start, or a template with a hole) | ${count(HOW.pattern)} |`);
out.push(`| only through the data beside the text (a view, a card of the ranks) | ${count(HOW.data)} |`);
out.push(`| BY NO FILE | ${count(HOW.none)} |`);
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
const md = out.join('\n');
const to = arg('--write');
if (to) fs.writeFileSync(path.resolve(to), md); else process.stdout.write(md);
