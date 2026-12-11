// The words of the plan that a ruling changed (pipeline/WORDS-OVERRIDES.tsv, read by pipeline/lib/wordoverrides.mjs):
// the sister of pipeline/OVERRIDES.tsv for a string. Each row against the plan's own line, read here again from the
// plan's file, and the reader stopping by name. No key and no word of the game is typed here: both are the table's
// rows and the plan's lines. The made rows below hold words of no game.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, DATA, OVERRIDES, loadData, tmpDir } from './helpers.mjs';
import { verifyData } from '../lib/verify.mjs';
import { WORD_OVERRIDES_HEADER, WordOverrideError, readWordOverrides, applyWordOverrides, readLengthModel, atLongest, fitOf } from '../lib/wordoverrides.mjs';

const whereName = 'pipeline/WORDS-OVERRIDES.tsv';
const whereText = fs.readFileSync(path.join(ROOT, whereName), 'utf8');
const text = loadData('text.json'), prov = loadData('provenance/text.json'), manifest = loadData('MANIFEST.json');
const refuses = (f, re) => assert.throws(f, (e) => e instanceof WordOverrideError && re.test(e.message), String(re));
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l, i) => ({ cells: l.split('\t'), line: i + 2 }));

test('word overrides: the table has its header and at least the row the ruling asked', () => {
  assert.deepEqual(whereText.split('\n')[0].split('\t'), WORD_OVERRIDES_HEADER);
  assert.ok(rows.length > 0);
});

test('word overrides: each row stands against the plan\'s own line, and the data holds the new words with the plan\'s line and the row', () => {
  for (const r of rows) {
    const [key, planFile, planLine, planWords, newWords, reason, date, whoAsked] = r.cells;
    const line = fs.readFileSync(path.join(ROOT, planFile), 'utf8').split('\n')[Number(planLine) - 1];
    // the plan's line still names the key and the words the row was written against, each in code marks
    assert.ok(line.includes(`| \`${key}\` | \`${planWords}\` |`), `${planFile}:${planLine} no longer reads ${key} = ${planWords}`);
    assert.notEqual(newWords, planWords);
    assert.equal(text.strings[key], newWords, key);
    assert.equal(prov[key].file, planFile);
    assert.equal(prov[key].line, Number(planLine));
    const { fit, ...said } = prov[key].overridden;
    assert.deepEqual(said, { date, new_words: newWords, overridesFile: whereName, overridesLine: r.line, plan_words: planWords, reason, who_asked: whoAsked });
    // the fit the build judged: read here again from the text file's own line of its model, the string's own Room
    // and the longest value of each blank; the new words stay inside the Room
    const model = readLengthModel(planFile, fs.readFileSync(path.join(ROOT, planFile), 'utf8'));
    assert.deepEqual(fit.model, model);
    assert.match(fs.readFileSync(path.join(ROOT, model.file), 'utf8').split('\n')[model.line - 1], /Characters per line = floor\(/);
    for (const [n, v] of Object.entries(fit.blanks)) assert.ok(newWords.includes(`{${n}`) && String(v).length > 0, `${key}: {${n}}`);
    assert.equal(fit.longest, atLongest(newWords, fit.blanks));
    assert.ok(!/[{}]/.test(fit.longest), `${key}: a bracket is left in ${fit.longest}`);
    const again = fitOf(fit.longest, prov[key].room, model);
    assert.equal(again.fits, true);
    assert.deepEqual({ charsPerLine: fit.charsPerLine, lines: fit.lines, longestLine: fit.longestLine, roomLines: fit.roomLines }, { charsPerLine: again.charsPerLine, lines: again.lines, longestLine: again.longestLine, roomLines: prov[key].room.lines });
    assert.ok(fit.lines <= fit.roomLines && fit.longestLine <= fit.charsPerLine);
    // every blank of the new words is a blank of the plan's own table of blanks
    for (const m of newWords.matchAll(/\{\s*(\w+)\s*[},]/g)) assert.ok(Object.hasOwn(text.placeholders, m[1]), `${key}: {${m[1]}}`);
  }
  assert.deepEqual(manifest.counts.wordOverrideRows, rows.length);
  // and no other string of the data says it was changed
  assert.deepEqual(Object.keys(prov).filter((k) => prov[k].overridden).sort(), rows.map((r) => r.cells[0]).sort());
});

// made rows over made strings
const head = WORD_OVERRIDES_HEADER.join('\t') + '\n';
const row = (o = {}) => ['zz.test.words', 'plan/text.md', '7', 'Old words', 'New {n}', 'a reason', '2026-01-01', 'someone', ...[]].map((c, i) => o[WORD_OVERRIDES_HEADER[i]] ?? c).join('\t') + '\n';
const ROOM = { widthPt: 100, sizePt: 10, lines: 2 };
const plan = () => ({
  strings: { 'zz.test.words': 'Old words', 'zz.test.drawn': 'Drawn', 'zz.test.bare': 'Bare' },
  provenance: {
    'zz.test.words': { file: 'plan/text.md', line: 7, status: 'PROPOSAL (someone)', room: ROOM, fills: '' },
    'zz.test.drawn': { file: 'plan/text.md', line: 8, status: 'MEASURED UI1-1', room: ROOM, fills: '' },
    'zz.test.bare': { file: 'plan/text.md', line: 9, status: 'PROPOSAL', room: null, fills: '' },
  },
});
const blanks = { n: { longest: '99' }, amount: { longest: '999,999' } };
// a made model: half the width, a letter as wide as its size, capitals twice as wide: 5 letters a line in ROOM, 2 in capitals
const MODEL = { file: 'plan/text.md', line: 3, widthShare: 0.5, kMixed: 1, kCapitals: 2 };
const lay = (tsv, p = plan(), other = {}, model = MODEL) => { const rs = readWordOverrides({ path: 'made.tsv', text: tsv }); return { p, laid: applyWordOverrides(p.strings, p.provenance, rs, blanks, other, 'made.tsv', model) }; };

test('word overrides: a row lays its new words over the plan\'s and keeps the plan\'s file and line beside the row', () => {
  const { p, laid } = lay(head + row());
  assert.equal(p.strings['zz.test.words'], 'New {n}');
  const { fit, ...said } = p.provenance['zz.test.words'].overridden;
  assert.deepEqual({ ...p.provenance['zz.test.words'], overridden: said }, { file: 'plan/text.md', line: 7, status: 'PROPOSAL (someone)', room: ROOM, fills: '', overridden: { date: '2026-01-01', new_words: 'New {n}', overridesFile: 'made.tsv', overridesLine: 2, plan_words: 'Old words', reason: 'a reason', who_asked: 'someone' } });
  // the fit said: the blank at its longest value, two lines of five letters in a room of two
  assert.deepEqual({ ...fit, at: undefined }, { at: undefined, longest: 'New 99', blanks: { n: '99' }, charsPerLine: 5, lines: 2, longestLine: 3, roomLines: 2, model: MODEL });
  assert.equal(typeof fit.at, 'string');
  assert.equal(p.strings['zz.test.drawn'], 'Drawn');
  assert.deepEqual(laid, ['zz.test.words']);
  // a plural form's blank is read as a blank, and the form judged is its longest whole one
  const plural = lay(head + row({ new_words: '{n, plural, one {# a} other {# as}}' })).p;
  assert.equal(plural.strings['zz.test.words'], '{n, plural, one {# a} other {# as}}');
  assert.equal(plural.provenance['zz.test.words'].overridden.fit.longest, '99 as');
  // the model is asked for only when a row is laid, and may be given as a function
  assert.deepEqual(lay(head, plan(), {}, () => { throw new Error('not asked'); }).laid, []);
  assert.deepEqual(lay(head + row(), plan(), {}, () => MODEL).laid, ['zz.test.words']);
});

test('word overrides: new words that do not fit the string\'s Room at the longest value of each blank stop the build, the figure said', () => {
  // three lines where the room holds two
  refuses(() => lay(head + row({ new_words: 'New {n} two' })), /the new words of zz\.test\.words do not fit its Room 100\/10\/2 \(plan\/text\.md:7\) at Text 100: "New 99 two", with \{n\} at "99", takes 3 lines of 5 letters \(its longest line 3\), the room holds 2 \(the length model of plan\/text\.md:3\)/);
  // a word longer than a line: no word is broken
  refuses(() => lay(head + row({ new_words: 'Newest' })), /"Newest", with no blank, takes 1 lines of 5 letters \(its longest line 6\)/);
  // the blank's longest value is what is judged, not the blank's name: {amount} at 999,999 is 7 letters
  refuses(() => lay(head + row({ new_words: '{amount}' })), /"999,999", with \{amount\} at "999,999", takes 1 lines of 5 letters/);
  // a bound the plan's row states for itself comes before the blank's
  const own = plan(); own.provenance['zz.test.words'].fills = 'A sum. Longest: `{amount}` `9,999`';
  assert.equal(lay(head + row({ new_words: '{amount}' }), own).p.provenance['zz.test.words'].overridden.fit.longest, '9,999');
  // capitals are wider: 2 letters a line
  refuses(() => lay(head + row({ new_words: 'NEW' })), /"NEW", with no blank, takes 1 lines of 2 letters/);
  // a no-break space joins two words into one that is not broken
  assert.equal(lay(head + row({ new_words: 'A b c' })).p.provenance['zz.test.words'].overridden.fit.lines, 1);
  refuses(() => lay(head + row({ new_words: 'Ab\u00a0cde' })), /takes 1 lines of 5 letters \(its longest line 6\)/);
  // no Room, no model: the fit cannot be judged and nothing is laid
  refuses(() => lay(head + row({ key: 'zz.test.bare', plan_line: '9', plan_words: 'Bare', new_words: 'New' })), /zz\.test\.bare has no Room written as width\/size\/lines on plan\/text\.md:9/);
  refuses(() => lay(head + row(), plan(), {}, null), /the length model of the text file is not read/);
  refuses(() => readLengthModel('plan/text.md', 'No model here.\n'), /stands 0 times; once is needed/);
  const line = '- Characters per line = floor(0.5 x width / (font size x k)). k = 1 for mixed case and 2 for a string in capitals. More words.';
  refuses(() => readLengthModel('plan/text.md', `${line}\n${line}\n`), /stands 2 times/);
  assert.deepEqual(readLengthModel('plan/text.md', `One\n\n${line}\n`), MODEL);
});

test('word overrides: the reader stops by name and never falls back', () => {
  refuses(() => lay(head.replace('plan_words', 'words') + row()), /the header must be exactly/);
  refuses(() => lay(head + 'zz.test.words\tplan/text.md\t7\tOld words\tNew words\n'), /5 columns, 8 wanted/);
  refuses(() => lay(head + row({ reason: '' }).replace('a reason', '')), /the column reason is empty/);
  refuses(() => lay(head + row({ key: 'Words' })), /"Words" is no text key/);
  refuses(() => lay(head + row({ plan_line: 'seven' })), /plan_line is not a line number/);
  refuses(() => lay(head + row({ date: 'Dec 6' })), /the date is not written as year-month-day/);
  refuses(() => lay(head + row() + row()), /the key zz\.test\.words has two lines/);
  refuses(() => lay(head + row({ key: 'zz.test.gone' })), /the key zz\.test\.gone is gone from the plan's text/);
  refuses(() => lay(head + row({ key: 'zz.test.other' }), plan(), { 'zz.test.other': 'Words of another file' }), /is a string of another file of the plan, not of the text file/);
  refuses(() => lay(head + row({ plan_line: '9' })), /the plan's words of zz\.test\.words have moved: the line says plan\/text\.md:9 = "Old words", the plan holds plan\/text\.md:7 = "Old words"/);
  refuses(() => lay(head + row({ plan_file: 'plan/other.md' })), /have moved/);
  refuses(() => lay(head + row({ plan_words: 'Older words' })), /have moved: the line says plan\/text\.md:7 = "Older words", the plan holds plan\/text\.md:7 = "Old words"/);
  refuses(() => lay(head + row({ new_words: 'Old words' })), /the new words of zz\.test\.words are the plan's own; the row changes nothing and is taken out/);
  refuses(() => lay(head + row({ new_words: 'New `n`' })), /hold a code mark/);
  refuses(() => lay(head + row({ new_words: ' New' })), /open or end with a space/);
  refuses(() => lay(head + row({ new_words: 'New {level}' })), /the blank \{level\} of zz\.test\.words is no blank of the plan's table of blanks/);
  refuses(() => lay(head + row({ new_words: 'New {n' })), /a curly bracket of zz\.test\.words stands open/);
  refuses(() => lay(head + row({ key: 'zz.test.drawn', plan_line: '8', plan_words: 'Drawn' })), /zz\.test\.drawn is MEASURED \(MEASURED UI1-1\): a word drawn on a picture Brandon passed is kept as drawn/);
});

test('word overrides: on the data as it stands, a row written against other words than the plan\'s stops the build\'s reader', () => {
  const r = rows[0];
  const { overridden, ...plans } = prov[r.cells[0]];
  const p = { strings: Object.fromEntries(rows.map((x) => [x.cells[0], x.cells[3]])), provenance: Object.fromEntries(rows.map((x) => { const { overridden: o, ...rest } = prov[x.cells[0]]; return [x.cells[0], rest]; })) };
  const model = () => readLengthModel(plans.file, fs.readFileSync(path.join(ROOT, plans.file), 'utf8'));
  const moved = whereText.split('\n').map((l, i) => (i === r.line - 1 ? l.split('\t').map((c, j) => (j === 3 ? c + ' once' : c)).join('\t') : l)).join('\n');
  refuses(() => applyWordOverrides(p.strings, p.provenance, readWordOverrides({ path: whereName, text: moved }), text.placeholders, {}, whereName, model), /have moved/);
  // a row whose new words are too long for the string's own Room stops, on the plan's own model and Room
  const long = whereText.split('\n').map((l, i) => (i === r.line - 1 ? l.split('\t').map((c, j) => (j === 4 ? Array(40).fill(c).join(' ') : c)).join('\t') : l)).join('\n');
  refuses(() => applyWordOverrides(structuredClone(p.strings), structuredClone(p.provenance), readWordOverrides({ path: whereName, text: long }), text.placeholders, {}, whereName, model), /do not fit its Room/);
  // and as written it lays
  assert.deepEqual(applyWordOverrides(p.strings, p.provenance, readWordOverrides({ path: whereName, text: whereText }), text.placeholders, {}, whereName, model), rows.map((x) => x.cells[0]));
});

test('word overrides: the data equals the plan plus the rows: the check names a string whose changed words no longer stand on their row or on the plan\'s line', () => {
  const key = rows[0].cells[0];
  const tamper = (tag, f) => {
    const dir = tmpDir(tag);
    fs.cpSync(DATA, dir, { recursive: true });
    const t = JSON.parse(fs.readFileSync(path.join(dir, 'text.json'), 'utf8')), p = JSON.parse(fs.readFileSync(path.join(dir, 'provenance/text.json'), 'utf8'));
    f(t, p);
    fs.writeFileSync(path.join(dir, 'text.json'), JSON.stringify(t));
    fs.writeFileSync(path.join(dir, 'provenance/text.json'), JSON.stringify(p));
    const names = verifyData(dir, ROOT, OVERRIDES).differ.map((d) => `${d.name}: ${d.why}`);
    fs.rmSync(dir, { recursive: true, force: true });
    return names;
  };
  // as made, nothing differs
  assert.deepEqual(tamper('wo-same', () => {}), []);
  // the plan's words the data says the row was written against are not the plan line's
  const moved = tamper('wo-moved', (t, p) => { p[key].overridden.plan_words += ' once'; });
  assert.equal(moved.length, 1);
  assert.match(moved[0], new RegExp(`^${key.replaceAll('.', '\\.')}: the words were changed against .* the plan line does not hold the key and those words any more`));
  // the data's words are not the row's new words
  const other = tamper('wo-other', (t) => { t.strings[key] += ' once'; });
  assert.equal(other.length, 1);
  assert.match(other[0], /the row of the changed words does not hold the key, the plan's place, the plan's words and the new words/);
  // the data holds the new words and does not say a row changed them: the plan's line does not hold them, and the row is not answered
  const silent = tamper('wo-silent', (t, p) => { delete p[key].overridden; });
  assert.deepEqual(silent.map((x) => x.split(': ')[0]), [key, key]);
  assert.ok(silent.some((x) => /the plan line does not hold the key and the string/.test(x)) && silent.some((x) => /changes the words and the data does not say so/.test(x)));
});

test('word overrides: on made words each fault of a curly bracket is told by its own words; a Room with a measure of nought or less is no Room; the longest form and the fit are said as they are', () => {
  const says = (f, message) => assert.throws(f, (e) => { assert.ok(e instanceof WordOverrideError, e.stack); assert.equal(e.message, message); return true; }, message);
  // the bracket that holds no name: the words from it on are said, 24 letters of them
  const open = 'A {12 and many more words that run on}';
  says(() => lay(head + row({ new_words: open })), `made.tsv:2: a curly bracket of zz.test.words stands open or holds no blank's name: ${JSON.stringify(open.slice(2, 26))}`);
  says(() => lay(head + row({ new_words: 'A } b' })), 'made.tsv:2: a curly bracket of zz.test.words closes what was not opened');
  says(() => lay(head + row({ new_words: '{n} } {n}' })), 'made.tsv:2: a curly bracket of zz.test.words closes what was not opened');
  says(() => lay(head + row({ new_words: '{n, plural, one {a}' })), 'made.tsv:2: a curly bracket of zz.test.words stands open');
  // a Room: each of its three measures alone at nought, under nought, or gone
  for (const name of Object.keys(ROOM)) {
    for (const v of [0, -1, undefined]) {
      const p = plan(); p.provenance['zz.test.words'].room = { ...ROOM, [name]: v };
      says(() => lay(head + row(), p), 'made.tsv:2: zz.test.words has no Room written as width/size/lines on plan/text.md:7, so the fit of its new words cannot be judged');
    }
  }
  // the string at its longest: a blank at its value, a plural at the first of its longest whole forms, nothing after the last bracket
  assert.equal(atLongest('A {n}', { n: '99' }), 'A 99');
  assert.equal(atLongest('{n}', { n: '99' }), '99');
  assert.equal(atLongest('{ n } b', { n: '99' }), '99 b');
  assert.equal(atLongest('{n, plural, one {ab} other {cd}}', { n: '9' }), 'ab');
  assert.equal(atLongest('{n, plural, one {ab} other {cde} few {xyz}}', { n: '9' }), 'cde');
  assert.equal(atLongest('{n, plural, one {# {m}} other {#}} z', { n: '9', m: 'mm' }), '9 mm z');
  assert.equal(atLongest('', {}), '');
  // the fit: no words are one empty line; a word longer than a line does not fit though the lines are few
  assert.deepEqual(fitOf('', ROOM, MODEL), { capitals: false, charsPerLine: 5, lines: 1, longestLine: 0, fits: true });
  assert.deepEqual(fitOf('  ', ROOM, MODEL), { capitals: false, charsPerLine: 5, lines: 1, longestLine: 0, fits: true });
  assert.deepEqual(fitOf('abcdefgh i', ROOM, MODEL), { capitals: false, charsPerLine: 5, lines: 2, longestLine: 8, fits: false });
  assert.deepEqual(fitOf('i abcdefgh', ROOM, MODEL), { capitals: false, charsPerLine: 5, lines: 2, longestLine: 8, fits: false });
  assert.deepEqual(fitOf('ab cd efg', ROOM, MODEL), { capitals: false, charsPerLine: 5, lines: 2, longestLine: 5, fits: true });
  assert.deepEqual(fitOf('ab cd efg h', ROOM, MODEL), { capitals: false, charsPerLine: 5, lines: 2, longestLine: 5, fits: true });
  assert.deepEqual(fitOf('ab cd efg hij', ROOM, MODEL), { capitals: false, charsPerLine: 5, lines: 3, longestLine: 5, fits: false });
  assert.deepEqual(fitOf('AB 12', ROOM, MODEL), { capitals: true, charsPerLine: 2, lines: 2, longestLine: 2, fits: true });
  assert.deepEqual(fitOf('12 34', ROOM, MODEL), { capitals: false, charsPerLine: 5, lines: 1, longestLine: 5, fits: true });
});
