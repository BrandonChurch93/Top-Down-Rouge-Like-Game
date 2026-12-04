// The build's composed files (pipeline/compose/layouts/) name a picture from the repo or by the kit's part, never
// by a path from the root of the machine that laid them: such a path rides the carry into the build, where
// hostcheck faults it. Every string of every file is read here; no name of a folder of any machine is typed.
// And an icon is the id of a row of the kit (the painter draws the row), never the file of the row's picture.
import './fit/limit-files';
import { readFileSync, readdirSync } from 'node:fs';
import { posix, win32 } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { G2_READS_FILES_MS } from './binders/g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const LAID = new URL('../../pipeline/compose/layouts/', import.meta.url);
const HERE = fileURLToPath(import.meta.url);
/** A path from a root: of a disk, of a home, or by the scheme of a file. */
const SCHEME = new URL(import.meta.url).protocol;
const HOME = '~';
const rooted = (s: string): boolean => posix.isAbsolute(s) || win32.isAbsolute(s) || s.startsWith(SCHEME) || s.startsWith(HOME + posix.sep) || s.startsWith(HOME + win32.sep);
/** Every string of a parsed file, with where it stands. */
function* strings(value: unknown, at: string): Generator<{ at: string; s: string }> {
  if (typeof value === 'string') yield { at, s: value };
  else if (Array.isArray(value)) for (const [i, v] of value.entries()) yield* strings(v, `${at}[${i}]`);
  else if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) yield* strings(v, `${at}.${k}`);
}
const screens = readdirSync(LAID, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const files = screens.flatMap((screen) => readdirSync(new URL(`${screen}/`, LAID)).filter((f) => f.endsWith('.json')).map((f) => ({ name: `${screen}/${f}`, url: new URL(`${screen}/${f}`, LAID) })));

describe('the build\'s composed files name no path from a machine\'s root', () => {
  it('the check knows such a path: this file\'s own, bare and by its scheme, and not a path from the repo', () => {
    expect(rooted(HERE)).toBe(true);
    expect(rooted(import.meta.url)).toBe(true);
    expect(rooted(posix.relative(posix.dirname(HERE), HERE))).toBe(false);
  });

  it('no string of a composed file is a path from a root, and none holds the root this clone stands in', () => {
    expect(files.length).toBeGreaterThan([].length);
    const repo = fileURLToPath(new URL('../../', import.meta.url));
    const home = posix.dirname(posix.dirname(repo.replace(/[\\/]$/, '')));
    const faults: string[] = [];
    for (const { name, url } of files) {
      const text = readFileSync(url, 'utf8');
      for (const { at, s } of strings(JSON.parse(text), '')) if (rooted(s) || s.includes(home + posix.sep)) faults.push(`${name}${at}: ${s}`);
    }
    expect(faults).toEqual([]);
  });

  it('an icon of a composed file is a row of the kit by its id, never a file: it holds no step of a path', () => {
    const ICON = 'icon';
    const faults: string[] = [];
    let icons = [].length;
    for (const { name, url } of files) {
      for (const { at, s } of strings(JSON.parse(readFileSync(url, 'utf8')), '')) {
        if (at.split('.').pop() !== ICON) continue;
        icons += [name].length;
        if (s.includes(posix.sep) || s.includes(win32.sep)) faults.push(`${name}${at}: ${s}`);
      }
    }
    expect(icons).toBeGreaterThan([].length);
    expect(faults).toEqual([]);
  });
});
