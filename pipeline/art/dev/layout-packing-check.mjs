// Run after npm run build. This checks the real generated JS by module identity,
// not the input to the packer or a second implementation of its decoder.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LIST_WORD, SCRIPT_MOST, layoutScript } from '../boot-list.mjs';
import { layoutGroups } from '../layout-packing.mjs';

const root = resolve(import.meta.dirname, '../../..');
const dist = resolve(root, process.argv[2] ?? 'dist');
const assets = join(dist, 'assets');
const scripts = readdirSync(assets).filter(f => f.endsWith('.js')).sort();
const bytes = f => statSync(join(assets, f)).size;
const page = readFileSync(join(dist, 'index.html'), 'utf8');
const boot = JSON.parse(page.split(" " + LIST_WORD + "='")[1].split("'")[0].replaceAll('&#39;', "'").replaceAll('&amp;', '&'));
assert.equal(boot.page, Buffer.byteLength(page));
for (const [name, size] of Object.entries(boot.first)) assert.equal(statSync(join(dist, name)).size, size);
const groups = layoutGroups(root);
const largest = Math.max(...scripts.map(bytes));
assert(largest <= SCRIPT_MOST);
const files = scripts.filter(f => groups.has(f.slice(0, -12)));
assert.deepEqual(files.map(f => f.slice(0, -12)).sort(), [...groups.keys()].sort());
const owners = new Map();
const url = f => pathToFileURL(join(assets, f)).href;
for (const f of files) {
  assert(!Object.hasOwn(boot.first, 'assets/' + f), 'eager layout: ' + f);
  const group = f.slice(0, -12);
  const exports = await import(url(f));
  const rows = 'default' in exports ? [exports.default] : Object.values(exports).map(m => m.default);
  assert.equal(rows.length, groups.get(group).length, group);
  for (const layout of rows) {
    assert(!owners.has(layout), 'reused root in ' + group);
    owners.set(layout, group);
  }
}

// Node has no DOM. Supply only the link inventory consulted by Vite's preload
// helper: these chunks are already imported above. No substitution for any
// import, map entry, layout, or file; this is not a browser timing test.
const links = scripts.map(f => ({ href: url(f) }));
globalThis.document = {
  createElement: () => ({ relList: { supports: () => true } }),
  querySelector: () => null,
  getElementsByTagName: () => links,
};
const seen = new WeakSet();
function fresh(value) {
  if (!value || typeof value !== 'object') return;
  assert(!seen.has(value), 'mutable object reused');
  seen.add(value);
  for (const child of Object.values(value)) fresh(child);
}
const digest = createHash('sha256');
let count = 0;
const maps = scripts.filter(f => f.startsWith('map_'));
for (const file of maps) {
  const map = await import(url(file));
  for (const [kind, table] of Object.entries(map)) {
    assert(kind === 'default' || kind === 'teaching');
    for (const path of Object.keys(table).sort()) {
      const key = kind === 'default' ? path : path.replace('../layouts/', '../laid/').replace(/_(ipad|sideways_phone)/, '_touch_$1');
      const source = resolve(root, 'src/ui/layout-maps', key);
      const original = JSON.parse(readFileSync(source, 'utf8'));
      const actual = await table[path]();
      assert.equal(owners.get(actual), layoutScript(source), key);
      assert(owners.delete(actual), key);
      assert.deepStrictEqual(actual, original, key);
      assert.equal(JSON.stringify(actual), JSON.stringify(original), 'key order: ' + key);
      fresh(actual);
      digest.update(key + '\n' + JSON.stringify(actual) + '\n');
      count++;
    }
  }
}
delete globalThis.document;
assert.equal(owners.size, 0);
assert(count > 0);
console.log({
  count, maps: maps.length, groups: files.length, layoutBytes: files.reduce((n, f) => n + bytes(f), 0),
  largestLayout: Math.max(...files.map(bytes)), largest, page: boot.page,
  first: Object.keys(boot.first).length, firstBytes: Object.values(boot.first).reduce((a, b) => a + b, 0),
  sha256: digest.digest('hex'),
});
