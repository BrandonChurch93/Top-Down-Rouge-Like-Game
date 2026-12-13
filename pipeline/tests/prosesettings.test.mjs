// The reader of the settings the plan states only in its words (pipeline/lib/prosesettings.mjs) on a made-up
// plan file and made-up rows: each mark of a row (<n>, <w>, <c>, <k>, <v>, <lands>, <any>), what is kept of where
// the value stood, and each stop by its own words. No value of the game is typed here: every name, word and
// number below is made up for the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMd } from '../lib/md.mjs';
import { parseValue } from '../lib/value.mjs';
import { readProseSettings, ProseSettingError } from '../lib/prosesettings.mjs';

const WHERE = 'made.prose.tsv', FILE = 'made/PLAN.md', HEAD = 'setting\tplan_file\tpattern\twhy_this_name\n';
const plan = [
  '# Made plan',
  'The page weighs at most 12 MB on a phone.',
  'It asks at most once a second, never more.',
  'The ink is #A1B2C3 on paper.',
  'A slap is a Hit of the hand.',
  'The mode is `made_mode = slow_walk` here, and `made_flag = yes`.',
  'The share is 8% height of the page, `made_height_share`.',
  'It costs 1,250 coins and 3 gems.',
  'The tide is 2 on A1, B2 and C3, and 5 on D4.',
  'A slap that fails is a Miss by the hand.',
].join('\n');
const PICK = 'PICK: a made name', OWN = 'the name is the plan\'s own';
const ROWS = {
  made_weight: ['PLAN.md', 'weighs at most <n> MB', PICK],
  made_rate: ['PLAN.md', 'at most once <w> second', PICK],
  made_ink: ['PLAN.md', 'ink is <c> on', PICK],
  made_class: ['PLAN.md', 'is a <k> of the hand', PICK],
  made_mode: ['PLAN.md', '`made_mode = <v>`', OWN],
  made_height_share: ['PLAN.md', 'is <n>% height', OWN],
  made_cost: ['PLAN.md', 'costs <n> coins and <any> gems', PICK],
  made_tide: ['PLAN.md', 'tide is <lands>.', PICK],
};
const whereOf = (rows) => HEAD + rows.map((r) => r.join('\t') + '\n').join('');
const read = (rows = Object.entries(ROWS).map(([n, r]) => [n, ...r]), settings = { hit: {} }, text = plan) => readProseSettings(new Map([[FILE, parseMd(text)]]), 'made', settings, { path: WHERE, text: whereOf(rows) });
const says = (f, message) => assert.throws(f, (e) => { assert.ok(e instanceof ProseSettingError, e.stack); assert.equal(e.message, message); return true; }, message);
const row = (name, o = {}) => { const [file, pattern, why] = ROWS[name]; return [o.name ?? name, o.file ?? file, o.pattern ?? pattern, o.why ?? why]; };

test('prose settings: on a made plan each mark of a row reads its value from the plan\'s words, and what is kept says how', () => {
  const got = read();
  assert.equal(got.count, 8);
  assert.deepEqual(Object.keys(got.values), Object.keys(ROWS));
  assert.deepEqual(got.values, {
    made_weight: parseValue('12 MB'),
    made_rate: { ...parseValue('1'), raw: 'a' },
    made_ink: parseValue('#A1B2C3'),
    made_class: parseValue('Hit'),
    made_mode: parseValue('slow_walk'),
    made_height_share: parseValue('8%'),
    made_cost: parseValue('1,250'),
    made_tide: { raw: '2 on A1, B2 and C3, and 5 on D4', kind: 'map', value: { A1: 2, B2: 2, C3: 2, D4: 5 }, parsed: true },
  });
  assert.deepEqual([got.values.made_weight.value, got.values.made_rate.value, got.values.made_cost.value, got.values.made_class.kind, got.values.made_mode.kind, got.values.made_ink.kind], [12, 1, 1250, 'word', 'word', 'colour']);
  const pick = { ownerBy: 'the plan\'s words; the plan gives the value no name in code marks', nameIsAPick: PICK };
  const own = { ownerBy: 'the plan\'s words; the name is the plan\'s own, in code marks on the same line', nameIsThePlans: OWN };
  const at = (name, line, words, more = {}, naming = pick) => ({ file: FILE, line, source: 'prose', words, ...more, ...naming, where: { file: WHERE, line: Object.keys(ROWS).indexOf(name) + 2 } });
  assert.deepEqual(got.provenance, {
    made_weight: at('made_weight', 2, 'weighs at most 12 MB'),
    made_rate: at('made_rate', 3, 'at most once a second', { numberInAWord: true }),
    made_ink: at('made_ink', 4, 'ink is #A1B2C3 on'),
    made_class: at('made_class', 5, 'is a Hit of the hand', { namedValue: 'hit' }),
    made_mode: at('made_mode', 6, '`made_mode = slow_walk`', { wordInCodeMarks: true }, own),
    made_height_share: at('made_height_share', 7, 'is 8% height', {}, own),
    made_cost: at('made_cost', 8, 'costs 1,250 coins and 3 gems'),
    made_tide: at('made_tide', 9, 'tide is 2 on A1, B2 and C3, and 5 on D4.', { aValueALand: true }),
  });
  assert.deepEqual(read([]), { values: {}, provenance: {}, count: 0 });
});

test('prose settings: on a made plan the reader stops by name on a row that is not whole, a name that is none, a row of no place or several, a file not read, and a value of another kind', () => {
  says(() => readProseSettings(new Map([[FILE, parseMd(plan)]]), 'made', {}, { path: WHERE, text: whereOf([]).replace('pattern', 'words') }), `${WHERE}: the header must be setting, plan_file, pattern, why_this_name`);
  // each of the four columns alone left empty
  for (const key of ['name', 'file', 'pattern', 'why']) says(() => read([row('made_weight'), row('made_ink', { [key]: '' })]), `${WHERE} line 3: four columns are needed`);
  for (const bad of ['1made', 'made-ink', 'made..ink', 'made.', 'made ink']) says(() => read([row('made_ink', { name: bad })]), `${WHERE} line 2: ${bad} is no name of a setting`);
  assert.deepEqual(Object.keys(read([row('made_ink', { name: 'Made.ink_2.x' })]).values), ['Made.ink_2.x']);
  says(() => read([row('made_ink')], { made_ink: {} }), `${WHERE} line 2: made_ink is a setting already; the plan's own stands and no second one is made`);
  says(() => read([row('made_ink'), row('made_ink')]), `${WHERE} line 3: made_ink is a setting already; the plan's own stands and no second one is made`);
  // the places of a value: none, one mark three times, two marks
  const places = (n) => `${WHERE} line 2: the words name ${n} places of a value; one <n> (figures), one <w> (a number in a word), one <c> (a colour) one <k> (a named value in a word) or one <v> (a word in the code marks of its setting) is needed`;
  says(() => read([row('made_weight', { pattern: 'weighs at most' })]), places(0));
  says(() => read([row('made_weight', { pattern: '<n> to <n> of <n>' })]), places(3));
  says(() => read([row('made_weight', { pattern: 'weighs <w> at most <n> MB' })]), places(2));
  says(() => read([row('made_weight', { pattern: '<c> <k> <n> <n>' })]), places(3));
  says(() => read([row('made_mode', { pattern: 'mode is `made_mode = <v>`' })]), `${WHERE} line 2: a row with <v> reads the code mark of its own setting; its words must be \`made_mode = <v>\``);
  says(() => read([row('made_weight', { pattern: 'at most <n> MB on 1 phone' })]), `${WHERE} line 2: the words hold a number; a number of the plan is never typed here`);
  says(() => read([row('made_weight', { file: 'OTHER.md' })]), `${WHERE} line 2: the plan file made/OTHER.md is not read`);
  says(() => read([row('made_weight', { pattern: 'weighs at least <n> MB' })]), `${WHERE} line 2: the words "weighs at least <n> MB" stand 0 times in ${FILE}; once is needed`);
  says(() => read([row('made_weight', { pattern: 'is <n>' })]), `${WHERE} line 2: the words "is <n>" stand 2 times in ${FILE}; once is needed`);
  // a named value that is no setting of the plan; a word in code marks that reads as another kind
  says(() => read([row('made_class', { pattern: 'is a <k> by the hand' })]), `${WHERE} line 2: "Miss" of ${FILE} line 10 is no named value of the plan (no setting miss)`);
  assert.equal(parseValue('yes').kind === 'word', false);
  says(() => read([row('made_mode', { name: 'made_flag', pattern: '`made_flag = <v>`' })]), `${WHERE} line 2: "yes" of ${FILE} line 6 does not read as one word`);
  // the name: a PICK with <v>; no PICK and the line does not hold the name in code marks
  says(() => read([row('made_mode', { why: PICK })]), `${WHERE} line 2: a row with <v> reads the plan's own name; it gives no PICK`);
  says(() => read([row('made_weight', { why: OWN })]), `${WHERE} line 2: the row gives no PICK, so the name made_weight must be the plan's own, yet line 2 of ${FILE} does not hold it in code marks`);
  says(() => read([row('made_tide', { pattern: 'tide is <lands>.' })], {}, plan.replace('5 on D4', '5 on D4 and A1')), `${WHERE} line 2: ${FILE} line 9: the words give the land A1 a value twice`);
});
