import './fit/limit-files';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { heldLayout, heldTeaching, layoutPath, loadedLayout, loadLayout, loadLayoutPath } from '../../src/ui/layouts';
import type { Family } from '../../src/ui/window-rule';

type Key = [moment: string, family: Family, pct: number];
const screen = 'teach_captions', first = 'teach_first_hand', second = 'teach_second_hand';
const tablet: Key = [first, 'ipad', 150];
const spent: Key = [second, 'sideways_phone', 125];
const opening: Key = [first, 'sideways_phone', 125];
const rest: Key[] = [
  [first, 'sideways_phone', 100], [second, 'sideways_phone', 100],
  [first, 'sideways_phone', 150], [second, 'sideways_phone', 150],
];
const all = [tablet, spent, opening, ...rest];
const path = (key: Key) => layoutPath(screen, ...key);

// As in laid-cold: look in the runner's book without importing either file.
// Every cold check below has a positive check at the very same path later.
function live(file: string): unknown {
  type Entry = { evaluated?: boolean; exports?: Record<string, unknown> };
  type Book = { getModulesByFile(file: string): Iterable<Entry> | undefined };
  const worker = (globalThis as { __vitest_worker__?: { evaluatedModules: Book } }).__vitest_worker__;
  if (!worker) throw new Error('Missing test runner module book');
  const entries = worker.evaluatedModules.getModulesByFile(resolve('src/ui', file).split('\\').join('/'));
  return Array.from(entries ?? []).find(m => m.evaluated !== false && m.exports?.default !== undefined)?.exports?.default;
}

const side = (key: Key) => path(key).replace('./layouts/', './laid/').replace(key[0], key[0] + '_touch');
function cold(key: Key) {
  expect(heldTeaching(...key), side(key)).toBeNull();
  expect(heldLayout(path(key)), path(key)).toBeNull();
  expect(live(side(key)), side(key)).toBeUndefined();
}

// One cold module, no reset or mock. Each API must admit a pair on its own,
// before the other API can see that key, even when both race on another key.
it('holds only the requested touch teaching beside its native caption through both public loaders', async () => {
  all.forEach(cold);
  const alias: Key = [first + '_touch', 'ipad', 150];
  await expect(loadLayoutPath(path(alias))).rejects.toThrow(/There is no layout/);
  expect(heldTeaching(...alias)).toBeNull();
  expect(heldLayout(path(alias))).toBeNull();
  const unrelated: Key[] = [[first, 'computer', 150], [first, 'ipad', 125], [second, 'ipad', 150]];
  for (const key of unrelated) {
    expect(await loadLayout(screen, ...key)).toBe(loadedLayout(screen, ...key));
    expect(heldTeaching(...key)).toBeNull();
  }
  all.forEach(cold);

  const byPath = (key: Key) => loadLayoutPath(path(key));
  const byName = (key: Key) => loadLayout(screen, ...key);
  function check(key: Key, native: unknown) {
    expect(native, path(key)).toBeDefined();
    expect(native).toBe(live(path(key)));
    expect(loadedLayout(screen, ...key)).toBe(native);
    expect(heldLayout(path(key))).toBe(native);
    const touch = heldTeaching(...key);
    expect(touch).toMatchObject({ moment: key[0], device: 'touch', shape: key[1], text_scale: key[2] / 100 });
    expect(touch, side(key)).toBe(live(side(key)));
    expect(touch).not.toBe(native);
  }
  const a = byPath(tablet), b = byName(spent);
  expect(heldTeaching(...tablet)).toBeNull();
  expect(heldTeaching(...spent)).toBeNull();
  expect(loadedLayout(screen, ...tablet)).toBeNull();
  expect(heldLayout(path(spent))).toBeNull();
  await Promise.all([a.then(file => check(tablet, file)), b.then(file => check(spent, file))]);
  expect(heldTeaching(...spent)).toMatchObject({ keys: [], elements: [] });
  [opening, ...rest].forEach(cold);

  const [one, two] = await Promise.all([byName(opening), byPath(opening)]);
  expect(one).toBe(two);
  check(opening, one);
  rest.forEach(cold);
  await Promise.all(rest.map(async key => check(key, await byPath(key))));
  for (const key of all) {
    check(key, await byName(key));
    check(key, await byPath(key));
  }
  expect(new Set(all.map(key => heldTeaching(...key))).size).toBe(all.length);
  for (const key of [...unrelated, alias]) expect(heldTeaching(...key)).toBeNull();
});
