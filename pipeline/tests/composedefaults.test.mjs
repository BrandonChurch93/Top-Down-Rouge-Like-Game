// What a key of a composed element stands at when the element does not give it (views.composeDefaults): each
// against the schema's own lines, and each stopping by name when a line no longer reads so. No value is typed
// here: every expected one is read from the schema's text, and every fault is made from that text.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readComposeDefaults, ComposeDefaultError, WHERE_HEADER } from '../lib/composedefaults.mjs';

const views = loadData('views.json');
const prov = loadData('provenance/views.json');
const manifest = loadData('MANIFEST.json');
const wherePath = 'pipeline/compose-defaults.where.tsv';
const whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const made = (read = recordText, text = whereText) => readComposeDefaults(read, { path: wherePath, text });
const numbers = (s) => (s.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

test('compose defaults: the view is what the reader makes of the schema; every key holds the one number of its row\'s cell, the same as the other line\'s, with the file and both lines', () => {
  const view = views.composeDefaults, p = prov.composeDefaults;
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual({ ...m.provenance, sha256: p.sha256 }, p);
  assert.equal(p.where, wherePath);
  const rows = whereText.trimEnd().split('\n').slice(1).map((l) => l.split('\t'));
  assert.deepEqual(view.order, rows.map((r) => r[0]));
  assert.ok(view.order.length >= 1);
  for (const [key, file, column, cellReads, alsoSaid] of rows) {
    const d = view.defaults[key], at = p.keys[key];
    const lines = recordText(file).split('\n');
    assert.equal(at.file, file, key);
    // the row of the key: the key in code marks opens it, and the cell under the column is the raw kept
    const row = lines[at.line - 1].split('|').slice(1, -1).map((c) => c.trim());
    assert.equal(row[0], `\`${key}\``, key);
    const header = lines.slice(0, at.line - 1).reverse().find((l, i, all) => /^\|[-| ]+\|$/.test(all[i - 1] ?? ''));
    assert.equal(row[header.split('|').slice(1, -1).map((c) => c.trim()).indexOf(column)], d.raw, key);
    // the number: the one number of the cell, and the one number the other line holds between the words
    assert.deepEqual(numbers(d.raw), [d.value], key);
    assert.equal(d.raw, cellReads.replace('<n>', String(numbers(d.raw)[0])), key);
    assert.equal(lines[at.alsoLine - 1], d.alsoRaw, key);
    assert.notEqual(at.alsoLine, at.line, key);
    assert.ok(d.alsoRaw.includes(alsoSaid.replace('<n>', String(d.value))), key);
    assert.match(manifest.sources[file].sha256, /^[0-9a-f]{64}$/);
    assert.equal(p.sha256[file], manifest.sources[file].sha256);
    assert.ok(d.value > 0, key);
  }
  assert.equal(p.file, p.keys[view.order[0]].file);
  assert.equal(p.line, p.keys[view.order[0]].line);
  // the where file holds no number: the value is the schema's alone
  for (const r of rows) assert.ok(!/\d/.test([r[0], ...r.slice(2)].join(' ')), r[0]);
});

test('compose defaults: a row that is gone or stands twice, a cell that reads otherwise, a column that is gone, another line that is gone, stands twice or gives another number, and a where row that types a number, lacks its place or stands twice stop the build by name', () => {
  const view = views.composeDefaults, p = prov.composeDefaults;
  const key = view.order[0], d = view.defaults[key], file = p.keys[key].file, whole = recordText(file);
  const lines = whole.split('\n');
  const rowText = lines[p.keys[key].line - 1];
  const withText = (t) => (f) => (f === file ? t : recordText(f));
  const fails = (read, re, where = whereText) => assert.throws(() => made(read, where), (e) => e instanceof ComposeDefaultError && re.test(e.message), String(re));
  const other = String(d.value + 1);
  fails(withText(whole.replace(rowText, rowText.replace(`\`${key}\``, `\`${key}_gone\``))), new RegExp(`holds 0 table rows whose first cell is \`${key}\``));
  fails(withText(whole.replace(rowText, `${rowText}\n${rowText}`)), new RegExp(`holds 2 table rows whose first cell is \`${key}\``));
  fails(withText(whole.replace(rowText, rowText.replace(d.raw, `${d.raw} of the size`))), /no longer reads "/);
  fails(withText(whole.replace(rowText, rowText.replace(d.raw, d.raw.replace(String(d.value), 'about a fifth more')))), /no longer reads "/);
  fails(withText(whole.replace(rowText, rowText.replace(d.raw, d.raw.replace(String(d.value), other)))), /the two lines of the file differ/);
  fails(withText(whole.replace(d.alsoRaw, d.alsoRaw.replace(String(d.value), other))), /the two lines of the file differ/);
  fails(withText(whole.replace(d.alsoRaw, d.alsoRaw.replace(String(d.value), 'a little more than one'))), /0 lines of .* read "/);
  fails(withText(whole.replace(d.alsoRaw, `${d.alsoRaw}\n${d.alsoRaw}`)), /2 lines of .* read "/);
  const cells = rowText.split('|'); cells.splice(2, 1);
  fails(withText(whole.replace(rowText, cells.join('|'))), /cells, the table's header/);
  const where = whereText.split('\n'), first = where[1].split('\t');
  const row = (cellsOf) => [where[0], cellsOf.join('\t'), ...where.slice(2)].join('\n');
  fails(recordText, /has no one column "of no table" after its first/, row([first[0], first[1], 'of no table', first[3], first[4]]));
  fails(recordText, /the row holds a number; a value is never written here/, row([first[0], first[1], first[2], first[3].replace('<n>', String(d.value)), first[4]]));
  fails(recordText, /must hold <n> once/, row([first[0], first[1], first[2], first[3].replace('<n>', 'a number'), first[4]]));
  fails(recordText, /must hold <n> once/, row([first[0], first[1], first[2], first[3], `${first[4]} <n>`]));
  fails(recordText, new RegExp(`the key ${key} stands twice`), [where[0], where[1], where[1], ...where.slice(2)].join('\n'));
  fails(recordText, /the header must be/, whereText.replace(WHERE_HEADER, WHERE_HEADER.replace('column', 'col')));
  fails(recordText, /five columns are needed/, row(first.slice(0, 4)));
  fails(recordText, /no row/, `${where[0]}\n`);
  // a file the clone and the plan commit do not hold: the reader's fault comes through
  assert.throws(() => made(() => { throw new Error('not in this clone'); }), /not in this clone/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('compose defaults: the files read are told each once; a row with an empty cell among five stops the reader, and the lines that say it twice are named', () => {
  const view = views.composeDefaults, p = prov.composeDefaults;
  const m = made();
  assert.deepEqual(m.files, [...new Set(view.order.map((k) => p.keys[k].file))]);
  assert.deepEqual(Object.keys(p.sha256).sort(), [...m.files].sort());
  const fails = (read, re, where = whereText) => assert.throws(() => made(read, where), (e) => e instanceof ComposeDefaultError && re.test(e.message), String(re));
  const where = whereText.split('\n'), first = where[1].split('\t');
  fails(recordText, /five columns are needed/, [where[0], [first[0], first[1], '', first[3], first[4]].join('\t'), ...where.slice(2)].join('\n'));
  const key = view.order[0], d = view.defaults[key], file = p.keys[key].file, whole = recordText(file);
  const withText = (t) => (f) => (f === file ? t : recordText(f));
  const at = p.keys[key].alsoLine;
  fails(withText(whole.replace(d.alsoRaw, `${d.alsoRaw}\n${d.alsoRaw}`)), new RegExp(`2 lines of .* read ".*" \\(lines ${at}, ${at + 1}\\); one is needed`));
  fails(withText(whole.replace(d.alsoRaw, 'A line of other words.')), /0 lines of .* read "[^"]*"; one is needed/);
});
