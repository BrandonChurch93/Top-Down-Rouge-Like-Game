// No outside address in the made data: the page may name no outside address (the build's own check), and it
// may import any made file but the provenance. A link of the plan keeps its words; the whole text with its
// address is kept in provenance/outside-addresses.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DATA, loadData } from './helpers.mjs';
import { dropAddresses, withoutAddresses, ADDRESS } from '../lib/util.mjs';

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const rel = (p) => path.relative(DATA, p).split(path.sep).join('/');

test('no file that src/data/index.ts imports holds an outside address, and index.ts imports no provenance', () => {
  const index = fs.readFileSync(path.join(DATA, 'index.ts'), 'utf8');
  assert.ok(!ADDRESS.test(index), 'index.ts holds an outside address');
  const imports = [...index.matchAll(/from '(\.\/[^']+)'/g)].map((m) => m[1]);
  assert.ok(imports.length > 0);
  for (const i of imports) {
    assert.ok(!i.startsWith('./provenance/'), `index.ts imports ${i}`);
    assert.ok(!ADDRESS.test(fs.readFileSync(path.join(DATA, i), 'utf8')), `${i} holds an outside address`);
  }
});

test('no made file of src/data/ outside provenance/ holds an outside address', () => {
  const made = walk(DATA).map(rel).filter((n) => !n.startsWith('provenance/'));
  assert.ok(made.length > 0);
  for (const n of made) assert.ok(!ADDRESS.test(fs.readFileSync(path.join(DATA, n), 'utf8')), `${n} holds an outside address`);
});

test('every text an address was dropped from is kept whole in the provenance, and differs only by its addresses', () => {
  const kept = loadData('provenance/outside-addresses.json');
  const manifest = loadData('MANIFEST.json');
  let n = 0;
  for (const [file, list] of Object.entries(kept)) {
    const data = loadData(file);
    for (const { at, text } of list) {
      assert.ok(ADDRESS.test(text), `${file} ${at}: the kept text holds no address`);
      if (!at.endsWith('/(key)')) {
        let v = data;
        for (const k of at.split('/').slice(1)) v = v[k.replace(/~1/g, '/').replace(/~0/g, '~')];
        assert.equal(v, dropAddresses(text), `${file} ${at}`);
      }
      n++;
    }
  }
  assert.equal(manifest.counts.textsWithAnOutsideAddressDropped, n);
  assert.ok(n > 0);
});

test('dropping an address keeps the words of the link and everything about it', () => {
  const found = [];
  const text = 'as the guide says ([The Guide (2nd)](https://example.invalid/w/Page_(item))) and [another](http://example.invalid/x).';
  assert.equal(withoutAddresses({ a: [text], b: 'no link' }, found).a[0], 'as the guide says (The Guide (2nd)) and another.');
  assert.deepEqual(found, [{ at: '/a/0', text }]);
});
