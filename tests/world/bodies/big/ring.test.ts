// THE BUILT PAGE OPENS WITH THIS FOLDER IN IT: no file of the big bodies reaches the bodies' list while the big
// bodies' own index is still being read.
// The fault this holds (the effects painter's finding of Dec 10, measured again by this folder's painter on the
// built site): src/world/index.ts reads ./bodies/big/index BEFORE ./bodies/index. The bodies' list
// (src/world/bodies/index.ts) reads this folder's index through a glob and asks it for `BODIES`. Where a file of
// this folder reaches the bodies' list by another road than the door, the list is read while this folder's index
// is still open, the glob holds nothing yet, and the built page stops at its start ("Cannot read properties of
// undefined (reading 'BODIES')"). No test and no dev page showed it: they read the files in another order.
// What is held: followed from this folder's index by every import that is not of types alone, and not through
// the door (which is open already when it reads this folder), the bodies' list is not reached.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { ROOT } from '../../../../pipeline/art/pack.mjs';

const DOOR = 'src/world/index.ts';
const LIST = 'src/world/bodies/index.ts';
const START = 'src/world/bodies/big/index.ts';

/** The files a file reads when it is read: its imports and its exports from another file, those of types alone left out. */
function reads(file: string): string[] {
  const text = readFileSync(join(ROOT, file), 'utf8');
  const out: string[] = [];
  for (const m of text.matchAll(/^[ \t]*(import|export)\b([^;'"]*?)\bfrom\s+['"]([^'"]+)['"]/gm)) {
    if (/^\s+type\b/.test(m[2])) continue;
    out.push(m[3]);
  }
  for (const m of text.matchAll(/^[ \t]*import\s+['"]([^'"]+)['"]/gm)) out.push(m[1]);
  const found: string[] = [];
  for (const spec of out) {
    if (!spec.startsWith('.')) continue;
    const base = resolve(join(ROOT, dirname(file)), spec);
    const hit = [base, `${base}.ts`, `${base}.mjs`, join(base, 'index.ts')].find((p) => existsSync(p) && /\.(ts|mjs)$/.test(p));
    if (hit !== undefined) found.push(relative(ROOT, hit).split('\\').join('/'));
  }
  return found;
}

/** The road from one file to another by such readings, never through the files of `closed`; null where there is none. */
function road(from: string, to: string, closed: readonly string[]): string[] | null {
  const came = new Map<string, string | null>([[from, null]]);
  const queue = [from];
  while (queue.length > 0) {
    const file = queue.shift() as string;
    if (file === to) {
      const back: string[] = [];
      for (let f: string | null = file; f !== null; f = came.get(f) ?? null) back.unshift(f);
      return back;
    }
    for (const next of reads(file)) {
      if (came.has(next) || closed.includes(next)) continue;
      came.set(next, file);
      queue.push(next);
    }
  }
  return null;
}

describe('the big bodies in the built page', () => {
  it('are read by the door before the bodies\' list, and the list asks this folder\'s index for its lines', () => {
    // the two facts the fault stands on: were either to change, this file is to be read again
    const door = reads(DOOR);
    expect(door.indexOf(START)).toBeGreaterThanOrEqual(0);
    expect(door.indexOf(START)).toBeLessThan(door.indexOf(LIST));
    expect(readFileSync(join(ROOT, LIST), 'utf8')).toMatch(/import\.meta\.glob<[^>]*>\('\.\/big\/index\.ts', \{ eager: true \}\)/);
  });

  it('reach the door from their index (the walk below is not an empty one)', () => {
    expect(road(START, DOOR, [])).not.toBeNull();
  });

  it('reach the bodies\' list by no road but the door', () => {
    const found = road(START, LIST, [DOOR]);
    expect(found === null ? '' : found.join(' -> ')).toBe('');
  });
});
