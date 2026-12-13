// THE FILES THAT NAME A STORED RIDE THE TREE DOES NOT HOLD, AND THE LIST THAT HOLDS THEM (the lead's word of
// Dec 12, 2026, 7:38 AM MT, cap82: "one list of every file that still names a removed ride, and a test that
// holds it"). When a set stores its rides anew under other seeds, the old names stay in tools, tests and
// proofs of many owners; two of them went red in the whole test of the eighth round. The list
// (tests/capture/removed-rides.list.json) is written by `node tools/judged.mjs --names --write` and by no
// hand; this file holds it against the tree, so a set that moves a name is red here, on the seat that moved
// it, with every reader of the old name said by its path.
//
// It reads the text files git holds (from the disk, or from git's own store for a file a narrowed tree does
// not lay, fetching nothing) and the list. It reads no stored ride and writes nothing.
// It loads the setup by its own line, as every file of this folder that names a command of the capture
// (tests/capture/data-on-disk.test.ts): where the data on disk is turned it says NOT JUDGED, though no name
// hangs on the data (PICK: the folder's rule kept whole; to undo, the list's two cases in a file that names
// no command).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { RIDE_FOLDERS } from '../../tools/lib/judged-data.mjs';
import { LIST_WORDS, NAMES_LIST, NAMES_WRITE, NOT_WALKED, TEXT_ENDINGS, isWalked, kindOfFile, listFaults, listOf, namesOf, namesWords, removedNames, rideNamesIn, storedNow } from '../../tools/lib/judged-names.mjs';

const ROOT = join(import.meta.dirname, '..', '..');
/** The whole tree is walked and git asked twice: seconds on a quiet machine, held far under this beside others. */
const TREE_TIME_LIMIT_MS = 120_000;
// Every case and hook of this file stands on it, never on the runner's own limit (tests/capture/time-limits.test.ts).
vi.setConfig({ testTimeout: TREE_TIME_LIMIT_MS, hookTimeout: TREE_TIME_LIMIT_MS });

type Row = { file: string; kind: string; rides: string[] };
type FileOf = { path: string; id: string | null };

// Names of the cases' own, made of parts so that this file names no ride: a level's word, a rider, a seed.
const folders = RIDE_FOLDERS as readonly string[];
const ride = (seed: number, folder = folders[0]!, window = ''): string => `${folder}/${'zz'}${9}-${4}-rider-seed-${seed}${window}.json`;
const fake = (laid: Record<string, string>, stored: Record<string, string> = {}) => ({
  exists: (path: string) => Object.hasOwn(laid, path),
  read: (path: string) => laid[path] as string,
  stored: (id: string) => stored[id] ?? null,
});
const files = (...paths: string[]): FileOf[] => paths.map((path) => ({ path, id: `id-of-${path}` }));

describe('the names of stored rides in a text', () => {
  it('are the paths in a folder of stored rides whose file begins with a level\'s word, each once, sorted', () => {
    const text = `reads ${ride(2)} and "${ride(1)}", then ${ride(2)} again; \`${ride(3, folders.at(-1))}\`.`;
    expect(rideNamesIn(text)).toEqual([ride(1), ride(2), ride(3, folders.at(-1))].sort());
    for (const folder of folders) expect(rideNamesIn(`(${ride(5, folder)})`)).toEqual([ride(5, folder)]);
  });
  it('are not a name without a level\'s word, a name in another folder, or a folder that only ends as a ride\'s does', () => {
    expect(rideNamesIn(`${folders[0]}/a.json ${folders[0]}/README.md elsewhere/${ride(1).split('/').at(-1)}`)).toEqual([]);
    expect(rideNamesIn(`x${ride(1)} my-${ride(1)}`)).toEqual([]);
    // A longer path that ends in a ride's folder is named whole by its text and is another file.
    expect(rideNamesIn(`out/work/${ride(1)}`)).toEqual([]);
  });
});

describe('the files the walk reads', () => {
  it('are texts by their ending, outside the folders left out, and no stored ride and not the list', () => {
    for (const ending of TEXT_ENDINGS as readonly string[]) expect(isWalked(`a-folder/a-file${ending}`), ending).toBe(true);
    expect(isWalked('a-folder/a-picture.png')).toBe(false);
    for (const folder of Object.keys(NOT_WALKED)) expect(isWalked(`${folder}a-file.md`), folder).toBe(false);
    for (const folder of folders) {
      expect(isWalked(ride(1, folder)), folder).toBe(false);
      expect(isWalked(`${folder}/README.md`), folder).toBe(true);
    }
    expect(isWalked(NAMES_LIST)).toBe(false);
  });
  it('each say why a folder is left out', () => {
    for (const [folder, why] of Object.entries(NOT_WALKED)) {
      expect(folder.endsWith('/'), folder).toBe(true);
      expect(String(why).length, folder).toBeGreaterThan(0);
    }
  });
  it('are a test, a tool, a record or data by their path', () => {
    expect(kindOfFile('tests/a/b.test.ts')).toBe('test');
    expect(kindOfFile('tests/a/b.ts')).toBe('tool');
    expect(kindOfFile('a/dev/b.mjs')).toBe('tool');
    expect(kindOfFile('a/b.py')).toBe('tool');
    expect(kindOfFile('a/proof/b.json')).toBe('record');
    expect(kindOfFile('a/b.md')).toBe('record');
    expect(kindOfFile('a/b.json')).toBe('data');
  });
});

describe('the rows of the files that name a ride the tree does not hold', () => {
  const held = ride(1);
  const gone = ride(2);
  it('hold a file read from the disk, and one a narrowed tree does not lay, read from git\'s store', () => {
    const all = [...files('a/laid.mjs', 'a/stored.md', 'a/clean.ts'), { path: held, id: 'id-ride' }];
    const { rows, notRead } = removedNames(all, fake(
      { 'a/laid.mjs': `open('${gone}') and ${held}`, 'a/clean.ts': `${held}`, [held]: '{}' },
      { 'id-of-a/stored.md': `measured on ${gone}` },
    )) as { rows: Row[]; notRead: string[] };
    expect(rows).toEqual([
      { file: 'a/laid.mjs', kind: 'tool', rides: [gone] },
      { file: 'a/stored.md', kind: 'record', rides: [gone] },
    ]);
    expect(notRead).toEqual([]);
  });
  it('take a ride for held where git holds its path, though the seat\'s disk does not lay it', () => {
    const all = [...files('a/laid.mjs'), { path: held, id: 'id-ride' }];
    const { rows } = removedNames(all, fake({ 'a/laid.mjs': `${held}` })) as { rows: Row[] };
    expect(rows).toEqual([]);
  });
  it('say which files this seat cannot read, and nothing of them', () => {
    const { rows, notRead } = removedNames(files('a/far.md', 'a/near.md'), fake({ 'a/near.md': 'no ride' })) as { rows: Row[]; notRead: string[] };
    expect(rows).toEqual([]);
    expect(notRead).toEqual(['a/far.md']);
  });
  it('read no stored ride and no file of a folder left out', () => {
    const read: string[] = [];
    const disk = { exists: () => true, read: (path: string) => { read.push(path); return gone; }, stored: () => null };
    const out = Object.keys(NOT_WALKED)[0]!;
    removedNames(files(ride(7), `${out}a.md`, 'a/b.md'), disk);
    expect(read).toEqual(['a/b.md']);
  });
});

describe('the rides the tree holds in the place of one it does not', () => {
  it('are those of the same folder, level, rider and window on another seed', () => {
    const paths = [ride(3), ride(4, folders[0], '-wide'), ride(5, folders.at(-1)), ride(6), `${folders[0]}/README.md`];
    expect(storedNow(ride(2), paths)).toEqual([ride(3), ride(6)].sort());
    expect(storedNow(ride(2, folders[0], '-wide'), paths)).toEqual([ride(4, folders[0], '-wide')]);
    expect(storedNow(ride(2, folders[0], '-tall'), paths)).toEqual([]);
    expect(storedNow(`${folders[0]}/no-seed.json`, paths)).toEqual([]);
  });
});

describe('the list held against what is found', () => {
  const gone = ride(2);
  const paths = ['a/one.mjs', 'a/two.md', 'a/far.md', ride(3)];
  const found: Row[] = [{ file: 'a/one.mjs', kind: 'tool', rides: [gone] }, { file: 'a/two.md', kind: 'record', rides: [gone] }];
  const whole = listOf(found, [], paths) as { what: string; notWalked: object; storedNow: Record<string, string[]>; rows: Row[] };

  it('is written with its words, the folders not walked, its rows by file, and the rides stored now', () => {
    expect(whole.what).toBe(LIST_WORDS);
    expect(whole.what).toContain(NAMES_WRITE);
    expect(whole.notWalked).toEqual(NOT_WALKED);
    expect(whole.rows).toEqual(found);
    expect(whole.storedNow).toEqual({ [gone]: [ride(3)] });
    expect(listFaults(whole, found, [], paths)).toEqual([]);
  });
  it('carries the row of a file this seat cannot read, and no fault is said of it', () => {
    const far: Row = { file: 'a/far.md', kind: 'record', rides: [gone] };
    const list = listOf(found, [far], paths) as { rows: Row[] };
    expect(list.rows.map((r) => r.file)).toEqual(['a/far.md', 'a/one.mjs', 'a/two.md']);
    expect(listFaults(list, found, ['a/far.md'], paths)).toEqual([]);
  });
  it('names a file that names a ride the tree lacks and stands in no row', () => {
    const faults = listFaults(listOf(found.slice(0, 1), [], paths), found, [], paths) as string[];
    expect(faults).toHaveLength(1);
    expect(faults[0]).toContain('a/two.md');
    expect(faults[0]).toContain(gone);
    expect(faults[0]).toContain(NAMES_WRITE);
  });
  it('names a row whose rides are other than the file\'s, and a row whose file names none any longer', () => {
    const other = listFaults(whole, [{ ...found[0]!, rides: [gone, ride(9)].sort() }, found[1]!], [], paths) as string[];
    expect(other.some((f) => f.includes('a/one.mjs') && f.includes(ride(9)))).toBe(true);
    const cured = listFaults(whole, found.slice(1), [], paths) as string[];
    expect(cured.some((f) => f.includes('a/one.mjs') && /names no ride the tree lacks any longer/.test(f))).toBe(true);
  });
  it('names a row of a file that is no file of the repo, rows out of order, and a list not written by the tool', () => {
    expect((listFaults(whole, found, [], paths.filter((p) => p !== 'a/one.mjs')) as string[]).some((f) => /a\/one\.mjs, which is no file of the repo/.test(f))).toBe(false);
    expect((listFaults(whole, found.slice(1), [], paths.filter((p) => p !== 'a/one.mjs')) as string[]).some((f) => /a\/one\.mjs, which is no file of the repo/.test(f))).toBe(true);
    expect((listFaults({ ...whole, rows: [...whole.rows].reverse() }, found, [], paths) as string[]).some((f) => /not in the order/.test(f))).toBe(true);
    expect((listFaults({ ...whole, what: 'by hand' }, found, [], paths) as string[]).some((f) => /first words/.test(f))).toBe(true);
    expect((listFaults({ ...whole, notWalked: {} }, found, [], paths) as string[]).some((f) => /not walked/.test(f))).toBe(true);
    expect((listFaults({ ...whole, storedNow: {} }, found, [], paths) as string[]).some((f) => /stored now/.test(f))).toBe(true);
  });
  it('holds the ride a row names against the tree when another ride takes its place', () => {
    // A ride stored anew on another seed: the rides stored now move, and the list is written again.
    expect((listFaults(whole, found, [], [...paths, ride(8)]) as string[]).some((f) => /stored now/.test(f))).toBe(true);
  });
});

describe('what a reading says of itself', () => {
  it('counts the files by their kinds, and says what the seat could not read as UNKNOWN', () => {
    const rows: Row[] = [{ file: 'a/one.mjs', kind: 'tool', rides: [ride(2)] }, { file: 'a/two.md', kind: 'record', rides: [ride(2)] }, { file: 'a/three.md', kind: 'record', rides: [ride(2)] }];
    expect(namesWords({ rows, notRead: [], carried: [] })).toBe('3 files name a stored ride the tree does not hold (2 record, 1 tool)');
    const far = namesWords({ rows: [], notRead: ['a/far.md', 'a/farther.md'], carried: [rows[0]] }) as string;
    expect(far).toMatch(/^no file names a stored ride the tree does not hold; 2 text files/);
    expect(far).toContain('UNKNOWN');
    expect(far).toContain('1 row of the list carried');
    expect(far).toContain('a/far.md');
  });
});

describe('the list of this repo', () => {
  it('holds every file that names a stored ride the tree does not hold, and no other, as the tool writes it', () => {
    const read = namesOf(ROOT) as { rows: Row[]; notRead: string[]; faults: string[]; written: string } | null;
    expect(read, 'git does not answer for the files of the repo').not.toBeNull();
    expect(read!.faults).toEqual([]);
    expect(existsSync(join(ROOT, NAMES_LIST))).toBe(true);
    expect(readFileSync(join(ROOT, NAMES_LIST), 'utf8')).toBe(read!.written);
  }, TREE_TIME_LIMIT_MS);
});

describe('the command\'s words for the names', () => {
  it('refuses --write without --names, and --names beside a word of another mode, before anything is read', async () => {
    const { main } = await import('../../tools/judged.mjs');
    await expect(main({ _: [], write: true })).rejects.toThrow(/--write goes with --names alone/);
    await expect(main({ _: [], names: true, check: true })).rejects.toThrow(/--names goes with --write alone, and --check was given/);
    await expect(main({ _: [], names: true, set: 'a-unit' })).rejects.toThrow(/--names goes with --write alone, and --set was given/);
  }, TREE_TIME_LIMIT_MS);
});
