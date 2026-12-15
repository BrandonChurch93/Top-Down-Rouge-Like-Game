// KIT 191, THE MAKE WRITES ONLY WHAT DIFFERS (the keeper's row O3514; the lead's kt114 of Dec 12, 2026: "The make
// writes only the files that differ and removes only the files it no longer makes. A row of its own, a failing test
// first: a file the make did not change keeps its bytes and its time; a file it no longer makes is gone; a second
// make right after the first writes nothing.").
//
// WHAT WAS WRONG (the kit builder's find of KIT 189): `write` of pipeline/art/ui_kit.mjs removed public/assets/ui
// WHOLE before it wrote it anew, 281 files for a change of two. On a seat whose tree leaves pictures out, or beside
// a reader of the folder, that is a removal nobody asked for; and every file's time moved though its bytes did not.
//
// HOW IT IS HELD: the script's own `write(root, out, made)` is given a `made` of a few small files by hand and a
// folder of its own under the system's temp folder. NO BUILD of the kit, no browser, no stills tool, and never
// public/assets/ui. A file's time is set to a day long past before the make runs again, so a file written anew is
// told from one left alone by its time, and by its inode where the system gives one.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { ROOT, check, write } from '../../../pipeline/art/ui_kit.mjs';

/** The limit of a test that reads carried files (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** A day long past, the time every laid file is given before the make runs again. */
const PAST = new Date('2001-02-03T04:05:06Z');

type Made = Parameters<typeof write>[2];
/** What the make says it did (KIT 191): the paths it wrote and the paths it removed, each sorted. */
type Said = { wrote?: string[]; removed?: string[]; faults: string[] };

const bytes = (s: string) => new Uint8Array(Buffer.from(s, 'utf8'));
/** A `made` as the build gives it, of the files alone: the make reads `files` and `faults` and nothing else. */
const madeOf = (files: Record<string, string>, faults: string[] = []): Made => ({ files: new Map(Object.entries(files).map(([p, s]) => [p, bytes(s)])), faults }) as unknown as Made;
const make = (out: string, made: Made): Said => write(ROOT, out, made) as unknown as Said;

const folders: string[] = [];
const folder = (): string => { const d = mkdtempSync(join(tmpdir(), 'ui_kit_make_differs_')); folders.push(d); return join(d, 'ui'); };
afterAll(() => { for (const d of folders) rmSync(d, { recursive: true, force: true }); });

/** Every file under `dir`, sorted, by its path from `dir`; and every folder likewise. */
const walk = (dir: string, under = ''): { files: string[]; dirs: string[] } => {
  const got = { files: [] as string[], dirs: [] as string[] };
  for (const n of existsSync(dir) ? readdirSync(dir).sort() : []) {
    if (statSync(join(dir, n)).isDirectory()) {
      got.dirs.push(`${under}${n}`);
      const below = walk(join(dir, n), `${under}${n}/`);
      got.files.push(...below.files);
      got.dirs.push(...below.dirs);
    } else got.files.push(`${under}${n}`);
  }
  return got;
};
/** Sets every file under `out` to the day long past and says each file's inode. */
const age = (out: string): Map<string, number> => new Map(walk(out).files.map((p) => { utimesSync(join(out, p), PAST, PAST); return [p, statSync(join(out, p)).ino]; }));
const timeOf = (out: string, path: string) => statSync(join(out, path)).mtimeMs;
const text = (out: string, path: string) => readFileSync(join(out, path), 'utf8');

const FIRST = { 'pack.json': 'the pack, one', 'kit/a.webp': 'picture a', 'kit/b.webp': 'picture b', 'old/d.json': 'made no longer' };
const SECOND = { 'pack.json': 'the pack, two', 'kit/a.webp': 'picture a', 'kit/b.webp': 'picture b', 'new/e.json': 'made anew' };

describe('the make of the kit writes only the files that differ and removes only the files it no longer makes (KIT 191)', { timeout: READS_MS }, () => {
  it('a file the make did not change keeps its bytes and its time', () => {
    const out = folder();
    make(out, madeOf(FIRST));
    const inodes = age(out);
    make(out, madeOf(SECOND));
    for (const path of ['kit/a.webp', 'kit/b.webp']) {
      expect(text(out, path), path).toBe(FIRST[path as keyof typeof FIRST]);
      expect(timeOf(out, path), `${path}: its time`).toBe(PAST.getTime());
      expect(statSync(join(out, path)).ino, `${path}: its inode`).toBe(inodes.get(path));
    }
    // The control: a file that differs IS written, so the time read above tells one from the other.
    expect(text(out, 'pack.json')).toBe(SECOND['pack.json']);
    expect(timeOf(out, 'pack.json'), 'pack.json: written anew').toBeGreaterThan(PAST.getTime());
  });

  it('a file it no longer makes is gone, with the folder it leaves empty; a file nobody made is gone; a new file is there; and the folder is what the check calls whole', () => {
    const out = folder();
    make(out, madeOf(FIRST));
    writeFileSync(join(out, 'kit', 'stray.txt'), 'laid by hand');
    make(out, madeOf(SECOND));
    expect(existsSync(join(out, 'old', 'd.json'))).toBe(false);
    expect(existsSync(join(out, 'old')), 'the folder it emptied').toBe(false);
    expect(existsSync(join(out, 'kit', 'stray.txt'))).toBe(false);
    expect(text(out, 'new/e.json')).toBe(SECOND['new/e.json']);
    expect(walk(out)).toEqual({ files: Object.keys(SECOND).sort(), dirs: ['kit', 'new'] });
    expect(check(ROOT, out, madeOf(SECOND)).faults).toEqual([]);
  });

  it('a second make right after the first writes nothing', () => {
    const out = folder();
    make(out, madeOf(SECOND));
    const inodes = age(out);
    const said = make(out, madeOf(SECOND));
    for (const path of Object.keys(SECOND)) {
      expect(timeOf(out, path), `${path}: its time`).toBe(PAST.getTime());
      expect(statSync(join(out, path)).ino, `${path}: its inode`).toBe(inodes.get(path));
    }
    expect(said.wrote, 'what the second make says it wrote').toEqual([]);
    expect(said.removed, 'what the second make says it removed').toEqual([]);
  });

  it('the make says what it wrote and what it removed, by path, sorted; a first make into no folder writes every file', () => {
    const out = folder();
    const first = make(out, madeOf(FIRST));
    expect(first.wrote).toEqual(Object.keys(FIRST).sort());
    expect(first.removed).toEqual([]);
    writeFileSync(join(out, 'kit', 'stray.txt'), 'laid by hand');
    const second = make(out, madeOf(SECOND));
    expect(second.wrote).toEqual(['new/e.json', 'pack.json']);
    expect(second.removed).toEqual(['kit/stray.txt', 'old/d.json']);
  });

  it('a path that was a file and is a folder now, and one that was a folder and is a file now, are laid as made', () => {
    const out = folder();
    make(out, madeOf({ 'x': 'a file named x', 'y/z.json': 'a file under y', 'pack.json': 'the pack' }));
    const inodes = age(out);
    const turned = { 'x/w.json': 'a file under x', 'y': 'a file named y', 'pack.json': 'the pack' };
    make(out, madeOf(turned));
    expect(walk(out)).toEqual({ files: ['pack.json', 'x/w.json', 'y'], dirs: ['x'] });
    for (const [path, said] of Object.entries(turned)) expect(text(out, path), path).toBe(said);
    expect(timeOf(out, 'pack.json')).toBe(PAST.getTime());
    expect(statSync(join(out, 'pack.json')).ino).toBe(inodes.get('pack.json'));
  });

  it('a build at fault writes nothing and removes nothing', () => {
    const out = folder();
    make(out, madeOf(FIRST));
    const inodes = age(out);
    const said = make(out, madeOf(SECOND, ['a fault of the build']));
    expect(said.faults).toEqual(['a fault of the build']);
    expect(walk(out).files).toEqual(Object.keys(FIRST).sort());
    for (const path of Object.keys(FIRST)) {
      expect(text(out, path), path).toBe(FIRST[path as keyof typeof FIRST]);
      expect(timeOf(out, path), `${path}: its time`).toBe(PAST.getTime());
      expect(statSync(join(out, path)).ino, `${path}: its inode`).toBe(inodes.get(path));
    }
    // And into a folder that is not there it makes none.
    const none = folder();
    make(none, madeOf(FIRST, ['a fault of the build']));
    expect(existsSync(none)).toBe(false);
    expect(existsSync(dirname(none))).toBe(true);
  });

  it('an empty folder nobody made is not the make\'s to remove: the make removes a folder only where its own removal of a file left it empty', () => {
    const out = folder();
    make(out, madeOf(SECOND));
    mkdirSync(join(out, 'kit', 'empty'), { recursive: true });
    mkdirSync(join(out, 'bare', 'deep'), { recursive: true });
    const said = make(out, madeOf(SECOND));
    expect(walk(out)).toEqual({ files: Object.keys(SECOND).sort(), dirs: ['bare', 'bare/deep', 'kit', 'kit/empty', 'new'] });
    expect(said.wrote).toEqual([]);
    expect(said.removed).toEqual([]);
  });
});
