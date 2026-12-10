// A setting of the plan's words that is a value a land (a row of pipeline/settings.prose.tsv with <lands>):
// the map is what the reader makes of the plan's own words, and the reader and the build stop by name when a
// land is named twice, left out, or is no land of the rosters. No number and no word of the game is typed
// here: every fault is made from the plan's own text and the made data.
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOT, DATA, OVERRIDES, loadData, recordText, tmpDir } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readProseSettings, holdLandsOfProseSettings, ProseSettingError } from '../lib/prosesettings.mjs';
import { verifyData } from '../lib/verify.mjs';

const where = 'pipeline/settings.prose.tsv', whereTxt = fs.readFileSync(path.join(ROOT, where), 'utf8');
const settings = loadData('settings.json'), settingsProv = loadData('provenance/settings.json');
const codes = loadData('rosters.json').lands.map((land) => land.code);
const [header, ...lines] = whereTxt.trimEnd().split('\n');
const rows = lines.map((l) => l.split('\t')).filter((r) => r[2].includes('<lands>'));
const stops = (f, re) => assert.throws(f, (e) => e instanceof ProseSettingError && re.test(e.message));

test('a value a land: the map is what the reader makes of the plan\'s words, a number under every land of the rosters', () => {
  assert.ok(rows.length > 0, 'a row with <lands>');
  for (const row of rows) {
    const [name, file] = row, p = settingsProv[name], planFile = p.file, planText = recordText(planFile);
    const planDir = planFile.slice(0, planFile.length - file.length - 1);
    const read = (text = planText, r = row) => readProseSettings(new Map([[planFile, parseMd(text)]]), planDir, {}, { path: where, text: `${header}\n${r.join('\t')}\n` });
    const made = read();
    assert.deepEqual(JSON.parse(JSON.stringify(made.values[name])), settings[name], name);
    assert.equal(made.provenance[name].aValueALand, true, name);
    assert.equal(made.provenance[name].line, p.line, name);
    assert.equal(settings[name].kind, 'map', name);
    assert.deepEqual(Object.keys(settings[name].value).sort(), codes.slice().sort(), name);
    const raw = settings[name].raw;
    assert.ok(planText.split('\n')[p.line - 1].includes(raw), name);
    // each land's number is the one its clause writes: with the clauses' numbers changed places in the plan's
    // words, the lands of each clause change their numbers with them
    const clauses = [...raw.matchAll(/(\d+(?:\.\d+)?) on /g)];
    assert.ok(clauses.length > 1, `${name}: two clauses or more`);
    const first = clauses[0][1], last = clauses[clauses.length - 1][1];
    assert.notEqual(first, last, name);
    const turnedRaw = raw.slice(0, clauses[0].index) + last + raw.slice(clauses[0].index + first.length, clauses[clauses.length - 1].index) + first + raw.slice(clauses[clauses.length - 1].index + last.length);
    const turned = read(planText.replace(raw, turnedRaw)).values[name].value;
    const ofFirst = codes.filter((c) => settings[name].value[c] === Number(first)), ofLast = codes.filter((c) => settings[name].value[c] === Number(last));
    assert.ok(ofFirst.length > 0 && ofLast.length > 0, name);
    for (const c of ofFirst) assert.equal(turned[c], Number(last), `${name}: ${c}`);
    for (const c of ofLast) assert.equal(turned[c], Number(first), `${name}: ${c}`);

    // two clauses joined by a comma alone or by "and" alone read the same map
    const joint = new RegExp(`, and (?=${last} on )`);
    assert.ok(joint.test(raw), `${name}: the last clause is joined by ", and "`);
    for (const j of [', ', ' and ']) assert.deepEqual(JSON.parse(JSON.stringify(read(planText.replace(raw, raw.replace(joint, j))).values[name].value)), settings[name].value, `${name}: joined by "${j}"`);

    // a land named twice
    stops(() => read(planText.replace(raw, `${raw} and ${codes[0]}`)), new RegExp(`give the land ${codes[0]} a value twice`));
    // the words moved; figures asked where the lands stand
    stops(() => read(planText.replace(raw, raw.replace(' on ', ' for '))), /stand 0 times/);
    stops(() => read(planText, [row[0], row[1], row[2].replace('<lands>', '<n>'), row[3]]), /stand 0 times/);
    // the name must be the plan's own on that line: a row of another name and no PICK
    stops(() => read(planText, [`x_${row[0]}`, row[1], row[2], row[3]]), /must be the plan's own/);

    // the build's hold against the rosters: a land left out, a code that is no land
    holdLandsOfProseSettings(made.provenance, made.values, codes);
    holdLandsOfProseSettings(settingsProv, settings, codes);
    const more = `${codes[codes.length - 1]}${codes.length}`;
    stops(() => holdLandsOfProseSettings(made.provenance, made.values, [...codes, more]), new RegExp(`the setting ${name} gives a value a land and none to ${more}`));
    stops(() => holdLandsOfProseSettings(made.provenance, made.values, codes.slice(1)), new RegExp(`gives a value to ${codes[0]}, no land of the rosters`));
    const short = read(planText.replace(raw, raw.replace(new RegExp(`(?:, | and )${codes[1]}(?![0-9])`), '')));
    assert.equal(Object.hasOwn(short.values[name].value, codes[1]), false, `${name}: the words without ${codes[1]}`);
    stops(() => holdLandsOfProseSettings(short.provenance, short.values, codes), new RegExp(`none to ${codes[1]}`));
  }
});

test('a value a land: the check of the made data reads each land\'s number anew from the plan\'s words and names the setting when the data holds another', () => {
  const out = tmpDir('landsvalue');
  try {
    fs.cpSync(DATA, out, { recursive: true });
    const file = path.join(out, 'settings.json');
    const differsWith = (change) => {
      const made = JSON.parse(JSON.stringify(settings));
      change(made);
      fs.writeFileSync(file, JSON.stringify(made));
      return verifyData(out, ROOT, OVERRIDES).differ.map((d) => d.name);
    };
    assert.deepEqual(differsWith(() => {}), []);
    for (const [name] of rows) {
      const value = settings[name].value;
      const other = codes.find((c) => value[c] !== value[codes[0]]);
      assert.ok(other, `${name}: two lands with two numbers`);
      // one land with another land's number; a land gone; a land more; the text another than the plan's words
      assert.deepEqual(differsWith((m) => { m[name].value[codes[0]] = value[other]; }), [name]);
      assert.deepEqual(differsWith((m) => { delete m[name].value[other]; }), [name]);
      assert.deepEqual(differsWith((m) => { m[name].value[`${codes[0]}${codes.length}`] = value[other]; }), [name]);
      assert.deepEqual(differsWith((m) => { m[name].raw = m[name].raw.replace(' on ', ' for '); }), [name]);
      assert.deepEqual(differsWith((m) => { m[name].kind = 'list'; }), [name]);
      // a text and numbers that agree with each other and are not the plan's words: the two numbers changed places in both
      const a = String(value[codes[0]]), b = String(value[other]);
      assert.deepEqual(differsWith((m) => {
        m[name].raw = m[name].raw.split(' on ').map((part) => (part.endsWith(b) ? part.slice(0, part.length - b.length) + a : part)).join(' on ');
        for (const c of codes) if (m[name].value[c] === value[other]) m[name].value[c] = value[codes[0]];
      }), [name]);
    }
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});
