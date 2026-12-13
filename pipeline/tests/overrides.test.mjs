// The reader of pipeline/OVERRIDES.tsv (pipeline/lib/overrides.mjs) on made-up settings and made-up lines: what a
// line lays over a plain setting, over one column of a setting of columns and over a number of the prose, and each
// stop by its own words. No value of the game is typed here: every name, file, line and number below is made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { OVERRIDES_HEADER, OverrideError, readOverrides, applyOverrides, applyProseOverrides } from '../lib/overrides.mjs';
import { parseValue } from '../lib/value.mjs';

const FILE = 'made.tsv', HEAD = OVERRIDES_HEADER.join('\t') + '\n';
const row = (o = {}) => OVERRIDES_HEADER.map((h) => ({ setting: 'made_wait', plan_file: 'plan/made.md', plan_line: '7', plan_value: '1.5 s', new_value: '2.5 s', reason: 'a reason', date: '2026-01-01', who_asked: 'someone', ...o })[h]).join('\t') + '\n';
const says = (f, message) => assert.throws(f, (e) => { assert.ok(e instanceof OverrideError, e.stack); assert.equal(e.message, message); return true; }, message);
const record = (o, line = 2) => ({ plan_value: o.plan_value, new_value: o.new_value, reason: 'a reason', date: '2026-01-01', who_asked: 'someone', overridesLine: line });

test('overrides: on made lines the reader gives each line with its number, and stops by name on a short line, a line number that is none, and a setting with two lines', () => {
  assert.deepEqual(readOverrides(HEAD + row() + '\n' + row({ setting: 'made_other' }), FILE), [
    { setting: 'made_wait', plan_file: 'plan/made.md', plan_line: 7, plan_value: '1.5 s', new_value: '2.5 s', reason: 'a reason', date: '2026-01-01', who_asked: 'someone', tsvLine: 2 },
    { setting: 'made_other', plan_file: 'plan/made.md', plan_line: 7, plan_value: '1.5 s', new_value: '2.5 s', reason: 'a reason', date: '2026-01-01', who_asked: 'someone', tsvLine: 4 },
  ]);
  assert.deepEqual(readOverrides(HEAD, FILE), []);
  says(() => readOverrides(HEAD + row().replace('\tsomeone\n', '\n'), FILE), `${FILE}:2: 7 columns, 8 wanted`);
  says(() => readOverrides(HEAD + row().replace('\n', '\tmore\n'), FILE), `${FILE}:2: 9 columns, 8 wanted`);
  for (const h of OVERRIDES_HEADER) says(() => readOverrides(HEAD + row({ [h]: '' }), FILE), `${FILE}:2: the column ${h} is empty`);
  for (const bad of ['seven', '7.5', '-7', '7 ']) says(() => readOverrides(HEAD + row({ plan_line: bad }), FILE), `${FILE}:2: plan_line is not a line number`);
  says(() => readOverrides(HEAD + row() + row({ setting: 'made_other' }) + row({ new_value: '3.5 s' }), FILE), `${FILE}:4: the setting made_wait has two lines`);
  says(() => readOverrides(HEAD.replace('reason', 'why') + row(), FILE), `${FILE}: the header must be exactly: ${OVERRIDES_HEADER.join(' <tab> ')}`);
});

const plan = () => ({
  settings: { made_wait: { ...parseValue('1.5 s'), unit: 'made unit' }, made_bare: parseValue('4'), made_ranks: { kind: 'columns', raw: { 'Rank 1': '10', 'Rank 2': '20' }, value: { 'Rank 1': 10, 'Rank 2': 20 } } },
  provenance: { made_wait: { file: 'plan/made.md', line: 7 }, made_bare: { file: 'plan/made.md', line: 8 }, made_ranks: { file: 'plan/made.md', line: 9 } },
});
const lay = (rows, p = plan(), opt = {}) => ({ p, n: applyOverrides(p.settings, p.provenance, readOverrides(HEAD + rows.map(row).join(''), FILE), FILE, opt) });

test('overrides: on made settings a line lays its new value over a plain setting, the plan\'s unit kept, or over the one column it names, the others as they stood', () => {
  const ranks = { setting: 'made_ranks#Rank 2', plan_line: '9', plan_value: '20', new_value: '25' }, bare = { setting: 'made_bare', plan_line: '8', plan_value: '4', new_value: '6' };
  const { p, n } = lay([{}, ranks, bare]);
  assert.equal(n, 3);
  assert.deepEqual(p.settings.made_wait, { ...parseValue('2.5 s'), unit: 'made unit', overridden: true });
  assert.deepEqual(p.settings.made_bare, { ...parseValue('6'), overridden: true });
  assert.equal('unit' in p.settings.made_bare, false);
  assert.deepEqual(p.settings.made_ranks, { kind: 'columns', raw: { 'Rank 1': '10', 'Rank 2': '25' }, value: { 'Rank 1': 10, 'Rank 2': 25 }, overridden: true });
  assert.deepEqual(p.provenance, {
    made_wait: { file: 'plan/made.md', line: 7, overridden: record({ plan_value: '1.5 s', new_value: '2.5 s' }, 2) },
    made_bare: { file: 'plan/made.md', line: 8, overridden: record(bare, 4) },
    made_ranks: { file: 'plan/made.md', line: 9, overridden: { 'Rank 2': record(ranks, 3) } },
  });
  // no line: nothing moves
  const none = lay([]);
  assert.equal(none.n, 0);
  assert.deepEqual(none.p, plan());
  // a name that is no setting waits for the prose when the caller keeps a list for it, a name with a column never
  const later = [];
  assert.deepEqual(lay([{ setting: 'made_prose' }], plan(), { later }).p, plan());
  assert.deepEqual(later.map((o) => [o.setting, o.tsvLine]), [['made_prose', 2]]);
  says(() => lay([{ setting: 'made_prose#Rank 1' }], plan(), { later: [] }), `${FILE}:2: the setting made_prose is gone from the plan (no setting of that name is read from it)`);
  says(() => lay([{ setting: 'made_prose' }]), `${FILE}:2: the setting made_prose is gone from the plan (no setting of that name is read from it)`);
});

test('overrides: on made settings a line stops by name when it names no column of a setting of columns, a column of a plain setting, a plan value that has moved, or a new value that is no value', () => {
  const columns = `${FILE}:2: made_ranks has the columns Rank 1, Rank 2; name one as made_ranks#Column`;
  says(() => lay([{ setting: 'made_ranks', plan_line: '9', plan_value: '20', new_value: '25' }]), columns);
  says(() => lay([{ setting: 'made_ranks#Rank 3', plan_line: '9', plan_value: '20', new_value: '25' }]), columns);
  says(() => lay([{ setting: 'made_wait#Rank 1' }]), `${FILE}:2: made_wait has no column Rank 1`);
  const moved = (o, holds) => `${FILE}:2: the plan value of made_wait has moved: the line says ${o.plan_file ?? 'plan/made.md'}:${o.plan_line ?? 7} = ${JSON.stringify(o.plan_value ?? '1.5 s')}, the plan holds plan/made.md:7 = "1.5 s"`;
  for (const o of [{ plan_file: 'plan/other.md' }, { plan_line: '8' }, { plan_value: '1.5' }]) says(() => lay([o]), moved(o));
  says(() => lay([{ setting: 'made_ranks#Rank 1', plan_line: '9', plan_value: '20', new_value: '25' }]), `${FILE}:2: the plan value of made_ranks has moved: the line says plan/made.md:9 = "20", the plan holds plan/made.md:9 = "10"`);
  assert.equal(parseValue('as the painter measures').parsed, false);
  says(() => lay([{ new_value: 'as the painter measures' }]), `${FILE}:2: the new value "as the painter measures" is not a shape this reader reads`);
  // a line that stops lays nothing
  const p = plan();
  says(() => lay([{ new_value: 'as the painter measures' }], p), `${FILE}:2: the new value "as the painter measures" is not a shape this reader reads`);
  assert.deepEqual(p, plan());
});

const prose = () => ({
  prose: { made_count: { value: 5 }, made_twin: { value: 5 }, made_pair: { value: [1, 2] }, made_tied: { value: 4 } },
  prov: {
    made_count: { file: 'plan/made.md', line: 3, words: 'It waits 5 s, then 12.5 more.', agreesWith: 'made_twin' },
    made_twin: { file: 'plan/made.md', line: 4, words: 'Again 5 s.' },
    made_pair: { file: 'plan/made.md', line: 5, words: 'From 1 to 2.' },
    made_tied: { file: 'plan/made.md', line: 6, words: 'The 4 of the setting.', agreesWith: 'setting:made_bare' },
  },
  settings: { made_bare: parseValue('4') },
});
const count = (o = {}) => ({ setting: 'made_count', plan_line: '3', plan_value: '5', new_value: '6', ...o });
const twin = (o = {}) => ({ setting: 'made_twin', plan_line: '4', plan_value: '5', new_value: '6', ...o });
const layProse = (rows, p = prose()) => ({ p, n: applyProseOverrides(p.prose, p.prov, p.settings, readOverrides(HEAD + rows.map(row).join(''), FILE), FILE) });

test('overrides: on made prose a line lays one plain number over the number its words hold; two places of one number take a line each or none', () => {
  const { p, n } = layProse([count(), twin()]);
  assert.equal(n, 2);
  assert.deepEqual(p.prose.made_count, { value: 6, overridden: true });
  assert.deepEqual(p.prose.made_twin, { value: 6, overridden: true });
  assert.deepEqual(p.prov.made_count.overridden, record(count(), 2));
  assert.deepEqual(p.prov.made_twin.overridden, record(twin(), 3));
  // no line: nothing moves, though two places of one number differ as the plan wrote them
  const differ = prose(); differ.prose.made_twin.value = 9; differ.settings.made_bare = parseValue('9');
  const before = structuredClone(differ);
  assert.equal(layProse([], differ).n, 0);
  assert.deepEqual(differ, before);
  // a line for one place alone, on either side; a line for both with two values; the other place gone
  const pair = `${FILE}: made_count and made_twin are two places of one number of the plan; a line for one needs a line for the other with the same new value`;
  says(() => layProse([count()]), pair);
  says(() => layProse([twin()]), pair);
  says(() => layProse([count(), twin({ new_value: '7' })]), pair);
  const gone = prose(); delete gone.prose.made_twin; delete gone.prov.made_twin;
  says(() => layProse([count()], gone), pair);
  // a place that agrees with a setting: the setting changed alone, the place changed alone, both to one value
  const tied = `${FILE}: made_tied and setting:made_bare are two places of one number of the plan; a line for one needs a line for the other with the same new value`;
  const setAlone = prose(); setAlone.settings.made_bare = { ...parseValue('6'), overridden: true };
  says(() => layProse([], setAlone), tied);
  says(() => layProse([{ setting: 'made_tied', plan_line: '6', plan_value: '4', new_value: '6' }]), tied);
  const both = prose(); both.settings.made_bare = { ...parseValue('6'), overridden: true };
  assert.equal(layProse([{ setting: 'made_tied', plan_line: '6', plan_value: '4', new_value: '6' }], both).p.prose.made_tied.value, 6);
  // a setting of the name of a place of the prose is not the place: made_twin as a setting, overridden, does not stand for the prose
  const named = prose(); named.settings.made_twin = { ...parseValue('6'), overridden: true };
  says(() => layProse([count()], named), pair);
});

test('overrides: on made prose a line stops by name when its name is gone, its value is several numbers, the plan\'s number has moved, or the new value is no plain number', () => {
  const gone = (name) => `${FILE}:2: the setting ${name} is gone from the plan (no setting of that name is read from it, and no value of its prose)`;
  says(() => layProse([{ setting: 'made_none' }]), gone('made_none'));
  const noProv = prose(); delete noProv.prov.made_twin;
  says(() => layProse([twin()], noProv), gone('made_twin'));
  const noValue = prose(); delete noValue.prose.made_twin;
  says(() => layProse([twin()], noValue), gone('made_twin'));
  says(() => layProse([{ setting: 'made_pair', plan_line: '5', plan_value: '1', new_value: '3' }]), `${FILE}:2: made_pair holds several numbers of the prose; a line changes a value that is one number`);
  const moved = (o, value = 5, words = 'Again 5 s.') => `${FILE}:2: the plan value of made_twin has moved: the line says ${o.plan_file ?? 'plan/made.md'}:${o.plan_line} = ${JSON.stringify(o.plan_value)}, the plan holds plan/made.md:4 = ${value} in the words ${JSON.stringify(words)}`;
  // each of the four alone: the file, the line, the number in the words, the number read
  for (const o of [twin({ plan_file: 'plan/other.md' }), twin({ plan_line: '3' }), twin({ plan_value: '5 s' }), twin({ plan_value: '6' })]) says(() => layProse([o]), moved(o));
  const inWords = (words, value = 5) => { const p = prose(); p.prov.made_twin.words = words; p.prose.made_twin.value = value; return p; };
  // the words hold the number as a part of another, or not at all, though the value read is the line's
  for (const words of ['Again five s.', 'Again 15 s.', 'Again 55 s.', 'Again 5.5 s.', 'Again 0.5 s.']) says(() => layProse([twin()], inWords(words)), moved(twin(), 5, words));
  // the words hold the line's number and the value read is another
  says(() => layProse([twin()], inWords('Again 5 s.', 7)), moved(twin(), 7));
  // a number at the end of a sentence stands
  assert.equal(layProse([count({ plan_value: '5' }), twin()], inWords('Again 5.')).p.prose.made_twin.value, 6);
  for (const bad of ['6 s', 'six', '6.', '.6', '1e3']) says(() => layProse([count(), twin({ new_value: bad })]), `${FILE}:3: the new value ${JSON.stringify(bad)} is not one plain number (the unit of made_twin stays the plan's)`);
  assert.equal(layProse([count({ new_value: '-0.5' }), twin({ new_value: '-0.5' })]).p.prose.made_count.value, -0.5);
});
