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

test('no file that src/data/index.ts imports, itself or through its modules, holds an outside address, and none imports the provenance', () => {
  const seen = new Set(), data = [];
  const follow = (name) => {
    if (seen.has(name)) return;
    seen.add(name);
    const text = fs.readFileSync(path.join(DATA, name), 'utf8');
    assert.ok(!ADDRESS.test(text), `${name} holds an outside address`);
    if (!name.endsWith('.ts')) { data.push(name); return; }
    for (const m of text.matchAll(/from '\.\/([^']+)'/g)) {
      assert.ok(!m[1].startsWith('provenance/'), `${name} imports ${m[1]}`);
      follow(m[1].endsWith('.json') ? m[1] : `${m[1]}.ts`);
    }
  };
  follow('index.ts');
  assert.ok(data.length > 0);
  const made = walk(DATA).map(rel).filter((n) => n.endsWith('.json') && !n.startsWith('provenance/') && !n.startsWith('ui/'));
  // What only the packs read: the one module index.ts does not name holds the files index.ts must not reach.
  const packs = JSON.parse(fs.readFileSync(path.join(DATA, 'MANIFEST.json'), 'utf8')).onlyThePacksRead;
  assert.ok(packs.files.length > 0);
  for (const n of packs.files) assert.ok(!seen.has(n), `${n} is reached from index.ts; only ${packs.module} may import it`);
  assert.ok(!seen.has(packs.module), `${packs.module} is reached from index.ts`);
  const packsText = fs.readFileSync(path.join(DATA, packs.module), 'utf8');
  for (const n of packs.files) assert.ok(packsText.includes(`from './${n}';`), `${packs.module} does not import ${n}`);
  for (const n of made) assert.ok(seen.has(n) || packs.files.includes(n), `${n} is a data file no module imports`);
});

test('the typed access: index.ts only gives the modules\' names again; a module imports its own data and, of another module, types only; no name stands twice', () => {
  const index = fs.readFileSync(path.join(DATA, 'index.ts'), 'utf8');
  const code = index.split('\n').filter((l) => l.trim() && !l.startsWith('//'));
  assert.ok(code.length > 0 && code.every((l) => /^export \* from '\.\/[a-z-]+';$/.test(l)), 'index.ts holds more than export * lines');
  const modules = code.map((l) => /'\.\/([a-z-]+)'/.exec(l)[1]);
  const packsModule = JSON.parse(fs.readFileSync(path.join(DATA, 'MANIFEST.json'), 'utf8')).onlyThePacksRead.module;
  assert.deepEqual([...modules].sort(), fs.readdirSync(DATA).filter((n) => n.endsWith('.ts') && n !== 'index.ts' && n !== packsModule).map((n) => n.replace(/\.ts$/, '')).sort());
  const names = new Map(), jsonOf = new Map();
  for (const m of modules) {
    const text = fs.readFileSync(path.join(DATA, `${m}.ts`), 'utf8');
    for (const l of text.split('\n').filter((x) => /^import /.test(x))) {
      const json = /^import \w+ from '\.\/([^']+\.json)';$/.exec(l);
      if (json) { assert.ok(!jsonOf.has(json[1]), `${json[1]} is imported by ${jsonOf.get(json[1])} and ${m}`); jsonOf.set(json[1], m); continue; }
      assert.ok(/^import type \{ [\w, ]+ \} from '\.\/[a-z-]+';$/.test(l), `${m}.ts: "${l}" is no import of its own data and no import of types`);
    }
    for (const x of text.matchAll(/^export (?:const|function|type|interface|class) (\w+)/gm)) {
      assert.ok(!names.has(x[1]), `${x[1]} stands in ${names.get(x[1])} and ${m}`);
      names.set(x[1], m);
    }
  }
  assert.ok(names.size > 0);
  const manifest = JSON.parse(fs.readFileSync(path.join(DATA, 'MANIFEST.json'), 'utf8'));
  assert.deepEqual(Object.keys(manifest.typedModulesSha256).sort(), [...modules.map((m) => `${m}.ts`), packsModule].sort());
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

test('the typed access: a module imports no type whose name it holds only inside a quoted string (a card\'s heading in a union of names is no use of a type)', () => {
  // views.lordNumbers names the card "Fight, space and warnings" and the levels' module gives the type Fight:
  // the maker took the word in the heading for a use, laid an import nothing used, and tsc stopped (TS6196).
  let imports = 0;
  for (const n of fs.readdirSync(DATA).filter((x) => x.endsWith('.ts'))) {
    const lines = fs.readFileSync(path.join(DATA, n), 'utf8').split('\n');
    const body = lines.filter((l) => !/^import /.test(l)).join('\n').replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, "''");
    for (const l of lines) {
      const m = /^import type \{ ([\w, ]+) \} from /.exec(l);
      if (!m) continue;
      for (const name of m[1].split(', ')) {
        imports++;
        assert.ok(new RegExp(`\\b${name}\\b`).test(body), `${n} imports the type ${name} and uses it nowhere outside a quoted string`);
      }
    }
  }
  assert.ok(imports > 0);
});
