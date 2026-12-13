// The typed modules of the data folder (pipeline/lib/indexts.mjs): made again here from the data as made, they
// are the folder's own files, letter for letter; and the writer stops by name when a name of the data would
// make two modules carry one data file, when the function of a name inside a sentence was not read, and when
// a line would open a part before the part due is opened. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DATA, loadData } from './helpers.mjs';
import { makeIndexTs } from '../lib/indexts.mjs';
import { readNameInSentence } from '../lib/nameinsentence.mjs';

const manifest = loadData('MANIFEST.json'), text = loadData('text.json'), sound = loadData('sound.json');
const packsSlug = manifest.onlyThePacksRead.files.find((f) => f.startsWith('plan-tables/')).replace(/^plan-tables\//, '').replace(/\.json$/, '');
const inName = readNameInSentence(loadData('provenance/text.json'));
const opt = (o = {}) => ({
  soundTriggers: loadData('sound-triggers.json'), attackCards: loadData('attack-cards.json'), ownTables: loadData('tables.json'), views: loadData('views.json'),
  kitCardCodes: loadData('kit-cards.json').order, relicIds: loadData('relics.json').order,
  planTableSlugs: fs.readdirSync(path.join(DATA, 'plan-tables')).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')).filter((n) => n !== packsSlug),
  packs: { slug: packsSlug }, settings: loadData('settings.json'), strings: text.strings, rankCards: text.rankCards, cues: sound.cueOrder, music: sound.musicOrder, nameInSentence: inName, ...o,
});
const onDisk = (n) => fs.readFileSync(path.join(DATA, n), 'utf8');
const stops = (o, message) => assert.throws(() => makeIndexTs(opt(o)), (e) => { assert.equal(e.message, message); return true; });

test('typed modules: made again from the data as made they are the files of the data folder, and the folder holds no other module; without the packs no module of the packs is made', () => {
  const files = makeIndexTs(opt());
  for (const [n, t] of Object.entries(files)) assert.equal(t, onDisk(n), n);
  assert.deepEqual(fs.readdirSync(DATA).filter((f) => f.endsWith('.ts')).sort(), Object.keys(files).sort());
  assert.equal(files[manifest.onlyThePacksRead.module], onDisk(manifest.onlyThePacksRead.module));
  // index.ts names every module but the one only the packs read, and that module's two files are imported by it alone
  const named = [...files['index.ts'].matchAll(/^export \* from '\.\/(.*)';$/gm)].map((m) => `${m[1]}.ts`);
  assert.deepEqual(named.sort(), Object.keys(files).filter((n) => n !== 'index.ts' && n !== manifest.onlyThePacksRead.module).sort());
  for (const f of manifest.onlyThePacksRead.files) for (const [n, t] of Object.entries(files)) assert.equal(t.includes(`'./${f}'`), n === manifest.onlyThePacksRead.module, `${n}: ${f}`);
  const without = makeIndexTs(opt({ packs: undefined }));
  assert.deepEqual(Object.keys(without), Object.keys(files).filter((n) => n !== manifest.onlyThePacksRead.module));
  for (const n of Object.keys(without)) assert.equal(without[n], files[n], n);
});

test('typed modules: the writer stops by name without the function of a name inside a sentence, and when a name of the data is the name another module imports its file by', () => {
  const said = 'index.ts: the function of a name inside a sentence was not read (pipeline/lib/nameinsentence.mjs)';
  stops({ nameInSentence: undefined }, said);
  stops({ nameInSentence: { ...inName, ts: undefined } }, said);
  stops({ nameInSentence: { ...inName, ts: [inName.ts] } }, said);
  // a setting that bears the name a module imports its data file by: two modules would carry that file
  const files = makeIndexTs(opt()), settings = loadData('settings.json'), any = Object.keys(settings)[0];
  const imports = Object.entries(files).flatMap(([n, t]) => (n === 'settings.ts' || n === manifest.onlyThePacksRead.module ? [] : [...t.matchAll(/^import (\w+) from '\.\/.*\.json';$/gm)].map((m) => m[0])));
  assert.ok(imports.length > 0);
  for (const line of imports) stops({ settings: { ...settings, [/^import (\w+) /.exec(line)[1]]: settings[any] } }, `index.ts: two modules import ${line}`);
});

test('typed modules: a line that opens as a part past the next one opens stops the writer by the name of the part that is due; a line that opens as an earlier line of its own module is a line of that module', () => {
  const files = makeIndexTs(opt());
  const [home] = Object.keys(files).filter((n) => files[n].includes(inName.ts));
  assert.ok(home, 'the function stands in one module');
  const order = [...files['index.ts'].matchAll(/^export \* from '\.\/(.*)';$/gm)].map((m) => `${m[1]}.ts`);
  const opening = (n) => files[n].split('\n\n')[1].split('\n')[0];
  // every module past the one that follows the function's own: its opening line, laid as a line of the function
  const later = order.slice(order.indexOf(home) + 2);
  assert.ok(later.length > 0);
  for (const n of later) {
    assert.throws(() => makeIndexTs(opt({ nameInSentence: { ...inName, ts: `${opening(n)}\n${inName.ts}` } })), (e) => /^index\.ts: the part ".*" is not where the list of parts says$/.test(e.message), n);
  }
  // every comment line above the function in its module, laid again: taken as a line, and the others stand as they stood
  const above = files[home].slice(0, files[home].indexOf(inName.ts)).split('\n\n').slice(1).join('\n\n').split('\n').filter((l) => /^(\/\/|\/\*\*)/.test(l));
  assert.ok(above.length > 0);
  for (const l of [...new Set(above)]) {
    const again = makeIndexTs(opt({ nameInSentence: { ...inName, ts: `${l}\n${inName.ts}` } }));
    assert.equal(again[home], files[home].replace(inName.ts, `${l}\n${inName.ts}`), l);
    for (const n of Object.keys(files)) if (n !== home) assert.equal(again[n], files[n], n);
  }
});
