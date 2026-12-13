// The reader of the plan's settings (pipeline/lib/settings.mjs), ridden alone on a made-up plan. Found by a sweep
// of one-line changes (the lead's pb51, Dec 10, 2026): no test called its tables or its choice of owner but through
// the whole build, and the plan as it stands does not meet every side of them. Every name, header row and figure
// below is made here: no setting, file or number of the game. What the reader makes of each line is written out by hand.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMd } from '../lib/md.mjs';
import { parseValue } from '../lib/value.mjs';
import { readSettingOccurrences, chooseOwners } from '../lib/settings.mjs';

const FILE = 'made-up/A.md';
const PLAN = [
  '# Made-up settings',
  '## One',
  '| Setting name | Start value | Unit | Notes |',
  '| --- | --- | --- | --- |',
  '| `plain_one` | 3 | s | a note |',
  '| `with_note` (said aside) | 1.5 x | | |',
  '| `pair_a`, `pair_b` | 4, 5 | s | by commas |',
  '| `semi_a`, `semi_b` / Words | 6; 7 | | |',
  '| `uncut_a`, `uncut_b` | 8 | rule | |',
  '| `one_of_many` | 1, 2; 3, 4 | | |',
  '| `told_in_words` | the first that lands | rule | |',
  '| `a_word` | auto | enum | |',
  '| `a_number_rule` | 9 | rule | |',
  '| `words_no_rule` | the first that lands | s | |',
  '| plain words | 1 | | |',
  '| `fam_*` | 1 | | |',
  '| `good_one`, `bad one` | 1, 2 | | |',
  '| `group`: `in_a`, `in_b` | 10, 11 | | |',
  '| `mirror_one` | 2 | | Mirror: the other file. |',
  '| `owned_one` | 2 | | This file owns it. |',
  '## Two',
  '| Group | Setting name | Value |',
  '| --- | --- | --- |',
  '| first | `second_col` | yes |',
  '',
  '| Setting | Setting name | Value |',
  '| --- | --- | --- |',
  '| `not_this` | `name_wins` | 12 |',
  '',
  '| Setting | Key | Default |',
  '| --- | --- | --- |',
  '| `not_this_either` | `key_wins` | 13 |',
  '',
  '| Setting | Key | Value |',
  '| --- | --- | --- |',
  '| `setting_wins` | `no_key` | 14 |',
  '',
  '| Setting / relic | Default |',
  '| --- | --- |',
  '| `of_relic` | 15 |',
  '',
  '| Spill setting | Count per spill |',
  '| --- | --- |',
  '| `of_spill` | 16 |',
  '',
  '| Default | Setting name |',
  '| --- | --- |',
  '| 17 | `value_first` |',
  '',
  '| Unit | Setting name | Value |',
  '| --- | --- | --- |',
  '| s | `unit_first` | 18 |',
  '### Ranks',
  '| Land 1 | Setting name | Rank 2 | Unit | Notes |',
  '| --- | --- | --- | --- | --- |',
  '| 1 | `by_rank` | 2 | HP | grows |',
  '| 3 | `rank_a`, `rank_b` | some words | | |',
  '',
  '| Setting name | Rank 1 | Rank 2 |',
  '| --- | --- | --- |',
  '| `no_unit_rank` | 5 | 6 |',
  '## None',
  '| Setting | Meaning |',
  '| --- | --- |',
  '| `no_value` | words |',
  '',
  '| Key | Default |',
  '| --- | --- |',
  '| `key_alone` | 1 |',
  '',
  '| Thing | Setting |',
  '| --- | --- |',
  '| a | `setting_second` |',
  '',
  '| Settings | Value |',
  '| --- | --- |',
  '| `other_word` | 1 |',
];
/** The line of the made-up plan that starts with this text, counted from one. */
const at = (start) => { const i = PLAN.findIndex((l) => l.startsWith(start)); assert.ok(i >= 0, start); assert.equal(PLAN.filter((l) => l.startsWith(start)).length, 1, start); return i + 1; };
/** As the data holds it: what is not set is not there. */
const written = (v) => JSON.parse(JSON.stringify(v));
const read = () => readSettingOccurrences([{ path: FILE, md: parseMd(PLAN.join('\n')) }]);
const number = (raw, value, more = {}) => ({ raw, kind: 'number', value, parsed: true, ...more });

test('settings, on a made-up plan: a table is a setting table by its first header or by a "Setting name" column; its name column, value column and unit column are found by their headers, wherever they stand', () => {
  const r = read();
  const tables = [
    ['| Setting name | Start value', ['Made-up settings', 'One'], ['Setting name', 'Start value', 'Unit', 'Notes'], 'scalar', 17],
    ['| Group | Setting name', ['Made-up settings', 'Two'], ['Group', 'Setting name', 'Value'], 'scalar', 1],
    ['| Setting | Setting name', ['Made-up settings', 'Two'], ['Setting', 'Setting name', 'Value'], 'scalar', 1],
    ['| Setting | Key | Default', ['Made-up settings', 'Two'], ['Setting', 'Key', 'Default'], 'scalar', 1],
    ['| Setting | Key | Value', ['Made-up settings', 'Two'], ['Setting', 'Key', 'Value'], 'scalar', 1],
    ['| Setting / relic', ['Made-up settings', 'Two'], ['Setting / relic', 'Default'], 'scalar', 1],
    ['| Spill setting', ['Made-up settings', 'Two'], ['Spill setting', 'Count per spill'], 'scalar', 1],
    ['| Default | Setting name', ['Made-up settings', 'Two'], ['Default', 'Setting name'], 'scalar', 1],
    ['| Unit | Setting name', ['Made-up settings', 'Two'], ['Unit', 'Setting name', 'Value'], 'scalar', 1],
    ['| Land 1 | Setting name', ['Made-up settings', 'Two', 'Ranks'], ['Land 1', 'Setting name', 'Rank 2', 'Unit', 'Notes'], 'columns', 3],
    ['| Setting name | Rank 1', ['Made-up settings', 'Two', 'Ranks'], ['Setting name', 'Rank 1', 'Rank 2'], 'columns', 1],
  ];
  // the tables read, each with the count of its settings; a table whose first header is "Key", whose "Setting" is
  // not first, or whose first header is another word is no setting table and is not among them
  assert.deepEqual(r.tablesRead, tables.map(([start, section, header, mode, settings]) => ({ file: FILE, line: at(start), section, header, mode, settings })));
  const one = (name) => { const all = r.occurrences.filter((o) => o.name === name); assert.equal(all.length, 1, name); return written(all[0]); };
  const row = (start, tableStart, section, name, entry, columns = {}) => ({ file: FILE, line: at(start), source: 'table', tableLine: at(tableStart), section, mirror: false, owns: false, columns, name, entry });
  const two = ['Made-up settings', 'Two'];
  // the name column in second place; the first column is kept beside the setting
  assert.deepEqual(one('second_col'), row('| first |', '| Group | Setting name', two, 'second_col', { raw: 'yes', kind: 'boolean', value: true, parsed: true }, { Group: 'first' }));
  // "Setting name" before "Setting"; "Key" before "Setting" where the table has a "Default"; "Setting" where it has none
  assert.deepEqual(one('name_wins'), row('| `not_this` |', '| Setting | Setting name', two, 'name_wins', number('12', 12), { Setting: '`not_this`' }));
  assert.deepEqual(one('key_wins'), row('| `not_this_either` |', '| Setting | Key | Default', two, 'key_wins', number('13', 13), { Setting: '`not_this_either`' }));
  assert.deepEqual(one('setting_wins'), row('| `setting_wins` |', '| Setting | Key | Value', two, 'setting_wins', number('14', 14), { Key: '`no_key`' }));
  assert.deepEqual(one('of_relic'), row('| `of_relic` |', '| Setting / relic', two, 'of_relic', number('15', 15)));
  assert.deepEqual(one('of_spill'), row('| `of_spill` |', '| Spill setting', two, 'of_spill', number('16', 16)));
  // the value column first; the unit column first
  assert.deepEqual(one('value_first'), row('| 17 |', '| Default | Setting name', two, 'value_first', number('17', 17)));
  assert.deepEqual(one('unit_first'), row('| s | `unit_first`', '| Unit | Setting name', two, 'unit_first', number('18', 18, { unit: 's' }), { Unit: 's' }));
  // no name of a table that is no setting table, and none of a column that is not the name column
  const names = new Set(r.occurrences.map((o) => o.name));
  for (const none of ['not_this', 'not_this_either', 'no_key', 'no_value', 'key_alone', 'setting_second', 'other_word']) assert.ok(!names.has(none), none);
  // a setting table with no value column this reader knows is told, with its header row
  assert.deepEqual(r.skipped.filter((s) => s.line === at('| Setting | Meaning')), [{ file: FILE, line: at('| Setting | Meaning'), why: 'a setting table with no value column this reader knows', text: 'Setting | Meaning' }]);
});

test('settings, on a made-up plan: a row gives one setting for each name at the head of its name cell, with its value cut by commas or semicolons, its unit, its note and label, and the other columns that hold words; a row that names none or a pattern is told', () => {
  const r = read(), section = ['Made-up settings', 'One'], tableLine = at('| Setting name | Start value');
  const row = (start, name, entry, more = {}) => ({ file: FILE, line: at(start), source: 'table', tableLine, section, mirror: false, owns: false, columns: {}, ...more, name, entry });
  const group = ['uncut_a', 'uncut_b'].map((name) => row('| `uncut_a`', name, { kind: 'text', raw: '8', value: null, parsed: false, groupOf: ['uncut_a', 'uncut_b'], why: 'the row names 2 settings and its value cell does not cut into 2 values', unit: 'rule' }, { columns: { Unit: 'rule' } }));
  assert.deepEqual(written(r.occurrences.filter((o) => o.tableLine === tableLine)), [
    // one name; the unit column and the notes are kept; an empty cell is not
    row('| `plain_one`', 'plain_one', number('3', 3, { unit: 's' }), { columns: { Unit: 's', Notes: 'a note' } }),
    // what follows the name in its cell is its note; the value's own unit stays with the value
    row('| `with_note`', 'with_note', number('1.5 x', 1.5, { unitInValue: 'x' }), { nameNote: '(said aside)' }),
    // two names, the value cut by commas; each keeps the whole cell beside its own part
    row('| `pair_a`', 'pair_a', number('4', 4, { cell: '4, 5', unit: 's' }), { columns: { Unit: 's', Notes: 'by commas' } }),
    row('| `pair_a`', 'pair_b', number('5', 5, { cell: '4, 5', unit: 's' }), { columns: { Unit: 's', Notes: 'by commas' } }),
    // two names, the value cut by semicolons
    row('| `semi_a`', 'semi_a', number('6', 6, { cell: '6; 7' }), { nameNote: '/ Words' }),
    row('| `semi_a`', 'semi_b', number('7', 7, { cell: '6; 7' }), { nameNote: '/ Words' }),
    // two names and a value that does not cut in two: the cell's text for both, not parsed, though the unit says "rule"
    ...group,
    // one name: its value is never cut, whatever commas and semicolons it holds
    row('| `one_of_many`', 'one_of_many', { raw: '1, 2; 3, 4', kind: 'text', value: null, numbers: [1, 2, 3, 4], parsed: false }),
    // the unit column says the value is words: the words are the value; a word or a number stays what it is
    row('| `told_in_words`', 'told_in_words', { raw: 'the first that lands', kind: 'words', value: 'the first that lands', parsed: true, unit: 'rule' }, { columns: { Unit: 'rule' } }),
    row('| `a_word`', 'a_word', { raw: 'auto', kind: 'word', value: 'auto', parsed: true, unit: 'enum' }, { columns: { Unit: 'enum' } }),
    row('| `a_number_rule`', 'a_number_rule', number('9', 9, { unit: 'rule' }), { columns: { Unit: 'rule' } }),
    // words under another unit are not parsed
    row('| `words_no_rule`', 'words_no_rule', { raw: 'the first that lands', kind: 'text', value: null, numbers: [], parsed: false, unit: 's' }, { columns: { Unit: 's' } }),
    // a label before the names is no setting
    row('| `group`:', 'in_a', number('10', 10, { cell: '10, 11' }), { label: 'group' }),
    row('| `group`:', 'in_b', number('11', 11, { cell: '10, 11' }), { label: 'group' }),
    // a row that says its value is another file's; a row that says this file owns it
    row('| `mirror_one`', 'mirror_one', number('2', 2), { mirror: true, columns: { Notes: 'Mirror: the other file.' } }),
    row('| `owned_one`', 'owned_one', number('2', 2), { owns: true, columns: { Notes: 'This file owns it.' } }),
  ]);
  assert.deepEqual(r.skipped.filter((s) => s.line < at('## Two')), [
    { file: FILE, line: at('| plain words'), why: 'the row names no setting in code marks', text: 'plain words' },
    { file: FILE, line: at('| `fam_*`'), why: 'the name is a pattern, not one setting', text: '`fam_*`' },
    { file: FILE, line: at('| `good_one`'), why: 'the name is a pattern, not one setting', text: '`good_one`, `bad one`' },
  ]);
  assert.equal(r.skipped.length, 4);
  // every row here is a row of a table: no sentence of the made-up plan states a setting
  assert.ok(r.occurrences.every((o) => o.source === 'table'));
});

test('settings, on a made-up plan: a table of ranks gives each setting one value for each rank column by its header; a cell that does not read makes the whole not parsed; the columns that are no rank and not the name are kept', () => {
  const r = read(), section = ['Made-up settings', 'Two', 'Ranks'], tableLine = at('| Land 1 | Setting name');
  const row = (start, name, entry, columns = {}) => ({ file: FILE, line: at(start), source: 'table', tableLine, section, mirror: false, owns: false, columns, name, entry });
  const broken = { kind: 'columns', value: { 'Land 1': 3, 'Rank 2': null }, raw: { 'Land 1': '3', 'Rank 2': 'some words' }, parsed: false };
  assert.deepEqual(written(r.occurrences.filter((o) => o.entry.kind === 'columns')), [
    row('| 1 | `by_rank`', 'by_rank', { kind: 'columns', value: { 'Land 1': 1, 'Rank 2': 2 }, raw: { 'Land 1': '1', 'Rank 2': '2' }, parsed: true, unit: 'HP' }, { Unit: 'HP', Notes: 'grows' }),
    row('| 3 | `rank_a`', 'rank_a', broken),
    row('| 3 | `rank_a`', 'rank_b', broken),
    { ...row('| `no_unit_rank`', 'no_unit_rank', { kind: 'columns', value: { 'Rank 1': 5, 'Rank 2': 6 }, raw: { 'Rank 1': '5', 'Rank 2': '6' }, parsed: true }), tableLine: at('| Setting name | Rank 1') },
  ]);
  // each setting of the made-up plan once, but the pairs of one row
  assert.equal(r.occurrences.length, 29);
});

// The choice of the owner, on places made here: `o(file, line, source, raw, more)` is one place of a name.
const o = (file, line, source, raw, more = {}) => ({ file, line, source, mirror: false, owns: false, ...(source === 'table' ? { columns: {} } : {}), ...more, entry: typeof raw === 'string' ? parseValue(raw) : raw });
const ranks = (a, b) => ({ kind: 'columns', value: { 'Rank 1': a, 'Rank 2': b }, raw: { 'Rank 1': String(a), 'Rank 2': b === null ? 'words' : String(b) }, parsed: b !== null });
const PLACES = {
  // a row that says it owns the setting, before every other row; not a mirror that says so, not a row that does not parse
  own_first: [o('b', 5, 'table', '1'), o('c', 2, 'table', '2', { owns: true, section: ['S'], tableLine: 1, nameNote: '(n)', label: 'L', columns: { Notes: 'kept' } }), o('a', 1, 'table', '3', { mirror: true, owns: true }), o('a', 2, 'table', 'some words', { owns: true })],
  // the first row in the order of the plan (file, then line) that is no mirror
  plain_row: [o('b', 8, 'table', '7'), o('a', 9, 'table', '7', { mirror: true }), o('b', 3, 'table', '7')],
  // sentences that agree, before a mirror row; the mirror row that says another value is told as a difference
  said_twice: [o('c', 1, 'sentence', '5'), o('a', 4, 'sentence', '5'), o('a', 1, 'table', '6', { mirror: true })],
  // a sentence that does not parse is no say in whether the sentences agree
  said_badly: [o('a', 2, 'sentence', '(x y, z)'), o('b', 1, 'sentence', '3')],
  // sentences that do not agree, and no row: no setting
  said_apart: [o('a', 6, 'sentence', '4'), o('b', 2, 'sentence', '5')],
  // a list and a number are not one value, whichever is said first
  said_list_and_one: [o('a', 1, 'sentence', '(1, 2)'), o('a', 2, 'sentence', '1')],
  said_one_and_list: [o('a', 1, 'sentence', '1'), o('a', 2, 'sentence', '(1, 2)')],
  // a mirror row that parses, before the rows that do not
  mirror_only: [o('a', 1, 'table', 'words here', { mirror: true }), o('a', 2, 'table', 'more words'), o('a', 3, 'table', '8', { mirror: true })],
  // a row that does not parse, before a mirror row that does not; then a mirror row that does not, alone
  no_parse: [o('a', 1, 'table', 'words here', { mirror: true }), o('a', 2, 'table', 'other words')],
  mirror_no_parse: [o('a', 5, 'table', 'words here', { mirror: true })],
  // a row owns; a sentence that says another value beside it is kept and is no difference
  row_over_words: [o('b', 1, 'sentence', '2'), o('a', 1, 'table', '1')],
  // values of two kinds are not compared; two of one kind that are the same are no difference
  two_kinds: [o('a', 1, 'table', '1'), o('a', 2, 'table', 'yes')],
  two_yes: [o('a', 1, 'table', 'yes'), o('a', 2, 'table', 'yes')],
  // two of one kind that begin with no number and are not the same are a difference
  yes_and_no: [o('a', 1, 'table', 'yes'), o('a', 2, 'table', 'no')],
  // a number and a list are of two kinds, whichever owns
  one_over_list: [o('a', 1, 'table', '1'), o('a', 2, 'table', '(1, 2)')],
  list_over_one: [o('a', 1, 'table', '(1, 2)'), o('a', 2, 'table', '3')],
  // a value with its unit in it is not compared, on either side
  with_unit: [o('a', 1, 'table', '5'), o('a', 2, 'table', '6 s')],
  unit_owner: [o('a', 1, 'table', '5 s'), o('a', 2, 'table', '6')],
  // a row of ranks beside rows of ranks and lists: the same values are no difference, other values are, a row that does not parse is not compared
  ranks: [o('a', 1, 'table', ranks(1, 2)), o('a', 2, 'table', ranks(1, 2)), o('a', 3, 'table', ranks(1, 3)), o('a', 4, 'table', ranks(1, null)), o('a', 5, 'table', '1, 2'), o('a', 6, 'table', '1, 3')],
  // a list beside lists and rows of ranks; two lists that begin alike are still two values
  list_owned: [o('a', 1, 'table', '(1, 2)'), o('a', 2, 'table', '(1, 2)'), o('a', 3, 'table', '(1, 3)'), o('a', 4, 'table', ranks(1, 2)), o('a', 5, 'table', ranks(1, 5))],
};
const place = (p, more = {}) => ({ file: p.file, line: p.line, source: p.source, ...(p.mirror ? { mirror: true } : {}), raw: p.entry.raw, ...more });

test('settings, on places made here: one owner for each name, by the order of trust the reader writes down; every other place is kept beside it; a name whose sentences alone do not agree is no setting', () => {
  const all = Object.entries(PLACES).flatMap(([name, places]) => places.map((p) => ({ ...p, name })));
  // the places are handed over from the last name to the first: the settings come out in the order of their names
  const r = written(chooseOwners(all.slice().reverse()));
  const P = PLACES, by = ['a row that says it owns the setting', 'a setting row that is not a mirror', 'sentences that agree', 'a mirror row', 'a row that does not parse', 'a mirror row that does not parse'];
  const owners = {
    own_first: [P.own_first[1], by[0], [P.own_first[2], P.own_first[3], P.own_first[0]], { section: ['S'], tableLine: 1, nameNote: '(n)', label: 'L', columns: { Notes: 'kept' } }],
    plain_row: [P.plain_row[2], by[1], [P.plain_row[1], P.plain_row[0]]],
    said_twice: [P.said_twice[1], by[2], [P.said_twice[2], P.said_twice[0]]],
    said_badly: [P.said_badly[1], by[2], [P.said_badly[0]]],
    mirror_only: [P.mirror_only[2], by[3], [P.mirror_only[0], P.mirror_only[1]]],
    no_parse: [P.no_parse[1], by[4], [P.no_parse[0]]],
    mirror_no_parse: [P.mirror_no_parse[0], by[5], []],
    row_over_words: [P.row_over_words[1], by[1], [P.row_over_words[0]]],
    two_kinds: [P.two_kinds[0], by[1], [P.two_kinds[1]]],
    two_yes: [P.two_yes[0], by[1], [P.two_yes[1]]],
    yes_and_no: [P.yes_and_no[0], by[1], [P.yes_and_no[1]]],
    one_over_list: [P.one_over_list[0], by[1], [P.one_over_list[1]]],
    list_over_one: [P.list_over_one[0], by[1], [P.list_over_one[1]]],
    with_unit: [P.with_unit[0], by[1], [P.with_unit[1]]],
    unit_owner: [P.unit_owner[0], by[1], [P.unit_owner[1]]],
    ranks: [P.ranks[0], by[1], P.ranks.slice(1)],
    list_owned: [P.list_owned[0], by[1], P.list_owned.slice(1)],
  };
  const names = Object.keys(owners).sort();
  assert.deepEqual(Object.keys(r.settings), names);
  assert.deepEqual(Object.keys(r.provenance), names);
  for (const name of names) {
    const [owner, ownerBy, also, more = {}] = owners[name];
    assert.deepEqual(r.settings[name], written(owner.entry), name);
    assert.deepEqual(r.provenance[name], written({ file: owner.file, line: owner.line, source: owner.source, ...more, ownerBy, ...(also.length ? { also: also.map((p) => place(p)) } : {}) }), name);
  }
  // the values written by hand for three of them, as the data would hold them
  assert.deepEqual(r.settings.own_first, { raw: '2', kind: 'number', value: 2, parsed: true });
  assert.deepEqual(r.settings.no_parse, { raw: 'other words', kind: 'text', value: null, numbers: [], parsed: false });
  assert.deepEqual(r.provenance.said_twice, { file: 'a', line: 4, source: 'sentence', ownerBy: 'sentences that agree', also: [{ file: 'a', line: 1, source: 'table', mirror: true, raw: '6' }, { file: 'c', line: 1, source: 'sentence', raw: '5' }] });
  // the differences inside the made-up places: a place is held against the owner when both parse and are of one kind
  // (or a row of ranks beside a list), a sentence only against a sentence that owns, and no value with its unit in it
  const differ = (name, others) => ({ name, owner: { file: owners[name][0].file, line: owners[name][0].line, raw: owners[name][0].entry.raw }, others: others.map((p) => place(p)) });
  assert.deepEqual(r.disagreements, written([
    differ('list_owned', [P.list_owned[2], P.list_owned[4]]),
    differ('own_first', [P.own_first[2], P.own_first[0]]),
    differ('ranks', [P.ranks[2], P.ranks[5]]),
    differ('said_twice', [P.said_twice[2]]),
    differ('yes_and_no', [P.yes_and_no[1]]),
  ]));
  assert.deepEqual(r.disagreements[1], { name: 'own_first', owner: { file: 'c', line: 2, raw: '2' }, others: [{ file: 'a', line: 1, source: 'table', mirror: true, raw: '3' }, { file: 'b', line: 5, source: 'table', raw: '1' }] });
  // the names with no setting, each with every place that says it
  assert.deepEqual(r.sentenceOnlyDisagree.map((s) => s.name), ['said_apart', 'said_list_and_one', 'said_one_and_list']);
  const inOrder = (places) => places.slice().sort((x, y) => (x.file < y.file ? -1 : x.file > y.file ? 1 : x.line - y.line));
  for (const s of r.sentenceOnlyDisagree) assert.deepEqual(inOrder(s.at), PLACES[s.name].map((p) => ({ file: p.file, line: p.line, raw: p.entry.raw })), s.name);
  assert.deepEqual(inOrder(r.sentenceOnlyDisagree[0].at), [{ file: 'a', line: 6, raw: '4' }, { file: 'b', line: 2, raw: '5' }]);
});
