// What only the purchase code may hold (game-plan/PACKS.md, "What a build with the setting off must not
// contain"): no made file that index.ts or one of its modules imports holds a plugin's name, a product of the
// pack list or a sample pack's name. The names are read from the plan here; none is typed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, CONFIG, loadData } from './helpers.mjs';

const DATA = path.join(ROOT, CONFIG.paths.data);
const packs = loadData('MANIFEST.json').onlyThePacksRead;
const planFile = /^(\S+\.md):/.exec(packs.why)[1], plan = fs.readFileSync(path.join(ROOT, planFile), 'utf8').split('\n');

test('packs: the names the plan\'s test searches a packs-off build for stand in no file index.ts reaches', () => {
  // The plugins' names: the code marks of the plan's line of the test that open with @.
  const testLine = plan.find((l) => l.includes('the plugins\' names'));
  assert.ok(testLine, `${planFile} no longer has the line of the plugins' names`);
  const plugins = [...testLine.matchAll(/`(@[^`]+)`/g)].map((m) => m[1]);
  assert.ok(plugins.length > 0);
  // The sample packs' names: the first cell of each row of the plan's table whose header opens with Sample.
  const tables = loadData(packs.files.find((f) => f.startsWith('plan-tables/'))).tables;
  const sampleTable = tables.find((t) => t.header[0] === 'Sample');
  assert.ok(sampleTable, `${planFile} no longer has the table of the sample packs`);
  const samples = sampleTable.rows.map((r) => /^`([^`]+)`$/.exec(r[0])?.[1]).filter(Boolean);
  assert.equal(samples.length, sampleTable.rows.length);
  const longest = Object.values(loadData(packs.files.find((f) => !f.startsWith('plan-tables/'))).placeholders).map((p) => p.longest);
  assert.ok(longest.length > 0);
  const names = [...new Set([...plugins, ...samples, ...longest])];

  const seen = new Set();
  const follow = (name) => {
    if (seen.has(name)) return;
    seen.add(name);
    const text = fs.readFileSync(path.join(DATA, name), 'utf8');
    for (const n of names) assert.ok(!text.includes(n), `${name} holds "${n}"`);
    if (!name.endsWith('.ts')) return;
    for (const m of text.matchAll(/from '\.\/([^']+)'/g)) follow(m[1].endsWith('.json') ? m[1] : `${m[1]}.ts`);
  };
  follow('index.ts');
  for (const f of fs.readdirSync(path.join(DATA, 'ui'))) follow(`ui/${f}`);
  assert.ok(seen.size > 0);
  for (const f of packs.files) assert.ok(!seen.has(f), f);
  // And the two files only the packs read do hold them: the search above is no empty one.
  const own = packs.files.map((f) => fs.readFileSync(path.join(DATA, f), 'utf8')).join('\n');
  for (const n of names) assert.ok(own.includes(n), `the packs' own files no longer hold "${n}"`);
  console.log(`packs: ${names.length} names (${plugins.length} plugins, ${samples.length} sample packs, ${longest.length} longest value) in none of ${seen.size} files index.ts reaches or src/data/ui/ holds`);
});

test('packs: the module only the packs read gives the tables of the packs file and the placeholder, and index.ts does not name it', () => {
  const index = fs.readFileSync(path.join(DATA, 'index.ts'), 'utf8');
  assert.ok(!index.includes(packs.module.replace(/\.ts$/, '')));
  const text = fs.readFileSync(path.join(DATA, packs.module), 'utf8');
  assert.ok(/^export const packsPlanTable\b/m.test(text) && /^export const packsPlaceholders\b/m.test(text));
  const game = loadData('text.json').placeholders, own = loadData('packs-text.json').placeholders;
  for (const n of Object.keys(own)) assert.ok(!Object.hasOwn(game, n), n);
  const prov = loadData('provenance/text.json');
  for (const n of [...Object.keys(game), ...Object.keys(own)]) assert.ok(prov[`{${n}}`], n);
});
