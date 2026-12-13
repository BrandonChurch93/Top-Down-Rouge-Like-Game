// ANOTHER'S HEAD'S src/ SERVED OVER THIS TREE'S, FOR A STILL (the keeper's row O3094 of Dec 11, 2026). The
// files are those tests/world/floors/dev/overlay-fetch.sh wrote to out/work/floors/overlay/<sha>/. A still's
// tool hands `overlay(dir)` to its own page server: where the folder holds a file of the path a module is
// asked by, the folder's file is served in its place, and what such a file asks for is looked up as from its
// own place in this tree. No file of this tree is written; the page is the source-served one, there is no build.
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { at } from '../../../../tools/lib.mjs';

/** The plugin, or nothing where no folder is named. `dir` is from the tree's root. */
export function overlay(dir) {
  if (typeof dir !== 'string') return [];
  const root = at('.'), over = at(dir);
  if (!existsSync(over)) throw new Error(`overlay: there is no folder ${dir}`);
  const clean = (id) => id.split('?')[0];
  const inOver = (id) => !relative(over, clean(id)).startsWith('..');
  /** The overlay's file of a file of this tree, where it holds one. */
  const swap = (id) => {
    const file = clean(id);
    const rel = relative(root, file);
    if (rel.startsWith('..') || inOver(file)) return null;
    const there = resolve(over, rel);
    return existsSync(there) ? there + id.slice(file.length) : null;
  };
  return [{
    name: 'another-head-over-this-tree',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      // What an overlay's file asks for is asked as from its own place in this tree.
      const from = importer && inOver(importer) ? resolve(root, relative(over, clean(importer))) : importer;
      const hit = await this.resolve(source, from, { ...options, skipSelf: true });
      if (!hit || hit.external) return from === importer ? null : hit;
      const there = swap(hit.id);
      return there ? { ...hit, id: there } : from === importer ? null : hit;
    },
  }];
}

/** What a still's facts say of the overlay: the folder, the list the host gave, the files served. */
export function overlayFacts(dir) {
  if (typeof dir !== 'string') return null;
  const list = at(`${dir}/LIST.txt`);
  const lines = existsSync(list) ? readFileSync(list, 'utf8').trim().split('\n') : [];
  return { folder: dir, sharedHead: (lines[0] ?? '').replace(/^base /, ''), files: lines.slice(2).map((l) => l.split(' ')[1]) };
}
