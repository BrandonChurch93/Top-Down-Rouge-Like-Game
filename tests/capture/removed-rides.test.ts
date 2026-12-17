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
//
// A RIDE'S FILE NAME WITH NO FOLDER BEFORE IT (row O4415; the lead's pr434 (1) (iii), as pr443 (2) gives it, Dec 16, 2026:
// "a file that names a stored ride by its bare name is either a row of the list or is printed by the tool as a
// name not taken, so that no such name passes in silence"). The list holds a ride by its path; a bare name is
// no row, and the cases marked O4415 hold that the tool says each one no folder of stored rides holds.
//
// A STORED RIDE NAMED BY A PLACE THAT CLIMBS (row O4420; the lead's pr447 (1), Dec 16, 2026: "The tool takes a
// stored ride named by a climbing place, or prints it as a name not taken, so that no name of a stored ride
// passes in silence"). The cases marked O4420 hold that a climb before a folder of stored rides is read as that
// folder's path from the root: a row of the list where the tree does not hold the ride.
//
// WHAT THE TREE HOLDS (row O3881; the lead's lb283 (4), Dec 14, 2026: a failing test first). The tool took a
// ride for held where the index held its path, so a ride that had left the disk and was not yet staged was
// held, and the list written then came short. The cases marked O3881 make a small store of their own and tell
// apart what the standing case of a narrowed tree cannot: a path of the index the tree lays and the disk lacks
// (gone), and one a narrowed tree does not lay (held, as it was).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { RIDE_FOLDERS } from '../../tools/lib/judged-data.mjs';
import { LIST_WORDS, NAMES_LIST, NAMES_WRITE, NOT_WALKED, TEXT_ENDINGS, bareNamesIn, isWalked, kindOfFile, listFaults, listOf, namesOf, namesWords, notTakenWords, removedNames, repoFiles, rideNamesIn, storedNow } from '../../tools/lib/judged-names.mjs';

const ROOT = join(import.meta.dirname, '..', '..');
/**
 * The whole tree is walked and git asked three times for its lists of files (those it holds, those beside them
 * and those gone from the disk), and once more for the texts of files a narrowed tree does not lay: seconds on a
 * quiet machine, held far under this beside others.
 */
const TREE_TIME_LIMIT_MS = 120_000;
// Every case and hook of this file stands on it, never on the runner's own limit (tests/capture/time-limits.test.ts).
vi.setConfig({ testTimeout: TREE_TIME_LIMIT_MS, hookTimeout: TREE_TIME_LIMIT_MS });

type Row = { file: string; kind: string; rides: string[] };
type FileOf = { path: string; id: string | null };
type Taken = { file: string; kind: string; names: string[] };

// Names of the cases' own, made of parts so that this file names no ride: a level's word, a rider, a seed.
const folders = RIDE_FOLDERS as readonly string[];
const ride = (seed: number, folder = folders[0]!, window = ''): string => `${folder}/${'zz'}${9}-${4}-rider-seed-${seed}${window}.json`;
const fake = (laid: Record<string, string>, stored: Record<string, string> = {}) => ({
  exists: (path: string) => Object.hasOwn(laid, path),
  read: (path: string) => laid[path] as string,
  stored: (id: string) => stored[id] ?? null,
});
const files = (...paths: string[]): FileOf[] => paths.map((path) => ({ path, id: `id-of-${path}` }));
/** A ride's file name with no folder before it: the last part of its path. */
const bare = (path: string): string => path.split('/').at(-1)!;
/** A path as a file writes it that climbs out of its own folder: so many steps up, then the path. */
const up = (steps: number, path: string): string => `${'../'.repeat(steps)}${path}`;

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
  it('are not a ride\'s file name with no folder before it: that is given apart, each once, sorted (O4415)', () => {
    const text = `--ride ${bare(ride(2))} and '${bare(ride(1))}', then \`${bare(ride(2))}\`; ${ride(3)}; elsewhere/${bare(ride(4))}; out/work/${ride(5)}`;
    expect(rideNamesIn(text)).toEqual([ride(3)]);
    expect(bareNamesIn(text)).toEqual([bare(ride(1)), bare(ride(2))].sort());
    // A name that is the end of a longer word or of a path is another file's, and a name without a level's word is no ride's.
    expect(bareNamesIn(`my-${bare(ride(1))} a.${bare(ride(1))} a_${bare(ride(1))} A${bare(ride(1))} ${folders[0]}/${bare(ride(1))} a.json`)).toEqual([]);
  });
  it('are a path behind a climb, read as the folder\'s path from the root, each once, sorted; and that is no bare name (O4420)', () => {
    const last = ride(3, folders.at(-1));
    const text = `resolve(here, '${up(2, ride(2))}') and "./${ride(1)}", then ${up(1, ride(2))} and ${ride(2)} again; \`${up(3, last)}\`.`;
    expect(rideNamesIn(text)).toEqual([ride(1), ride(2), last].sort());
    for (const folder of folders) expect(rideNamesIn(`('${up(2, ride(5, folder))}')`)).toEqual([ride(5, folder)]);
    // The folder is said, so nothing of it is a bare name.
    expect(bareNamesIn(text)).toEqual([]);
    // A climb behind another folder or behind a word, and dots that are no step, are another place, as before.
    expect(rideNamesIn(`elsewhere/${up(1, ride(1))} x${up(1, ride(1))} .${up(1, ride(1))} ..${ride(1)} .${ride(1)}`)).toEqual([]);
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
  it('take no bare file name for a ride, and say apart each file that gives one no folder of stored rides holds (O4415)', () => {
    const last = ride(4, folders.at(-1));
    const all = [...files('a/bare.md', 'a/both.ts', 'a/far.md', 'a/held.mjs', 'a/last.md'), { path: held, id: 'id-ride' }, { path: last, id: 'id-last' }];
    const { rows, notRead, notTaken } = removedNames(all, fake({
      'a/bare.md': `measured on \`${bare(gone)}\``,
      'a/both.ts': `${gone} and '${bare(gone)}' and '${bare(ride(7))}'`,
      'a/held.mjs': `at('${folders[0]}', '${bare(held)}')`,
      'a/last.md': `the ride ${bare(last)}`,
    })) as { rows: Row[]; notRead: string[]; notTaken: Taken[] };
    // The rows are as they were: the path alone makes one.
    expect(rows).toEqual([{ file: 'a/both.ts', kind: 'tool', rides: [gone] }]);
    expect(notRead).toEqual(['a/far.md']);
    // A bare name some folder of stored rides holds a file of is said of no file; of a file not read nothing is said.
    expect(notTaken).toEqual([
      { file: 'a/bare.md', kind: 'record', names: [bare(gone)] },
      { file: 'a/both.ts', kind: 'tool', names: [bare(gone), bare(ride(7))].sort() },
    ]);
  });
  it('take a ride named behind a climb for the ride of that folder: a row where the tree does not hold it, none where it does (O4420)', () => {
    const all = [...files('a/b/climbs.test.ts', 'a/held.ts', 'a/near.md'), { path: held, id: 'id-ride' }];
    const { rows, notRead, notTaken } = removedNames(all, fake({
      'a/b/climbs.test.ts': `readFileSync(resolve(here, '${up(2, gone)}')) and '${up(2, held)}'`,
      'a/held.ts': `open('${up(1, held)}') and "./${held}"`,
      'a/near.md': `measured on ./${gone}`,
    })) as { rows: Row[]; notRead: string[]; notTaken: Taken[] };
    expect(rows).toEqual([
      { file: 'a/b/climbs.test.ts', kind: 'test', rides: [gone] },
      { file: 'a/near.md', kind: 'record', rides: [gone] },
    ]);
    expect(notRead).toEqual([]);
    // The folder is said: no name of these is one not taken.
    expect(notTaken).toEqual([]);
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
  it('counts the files that give a ride\'s file name bare, and says of each which names are NOT TAKEN and what the tree holds of their kind (O4415)', () => {
    const tall = bare(ride(2, folders[0], '-tall'));
    const entry: Taken = { file: 'a/bare.md', kind: 'record', names: [bare(ride(2)), tall].sort() };
    const paths = ['a/bare.md', ride(3), ride(6, folders.at(-1))];
    const words = notTakenWords(entry, paths) as string;
    expect(words).toMatch(/^NOT TAKEN {2}a\/bare\.md \(record\)/);
    expect(words).toContain(`${bare(ride(2))} (the tree holds of its level, rider and window: ${[ride(3), ride(6, folders.at(-1))].join(', ')})`);
    expect(words).toContain(`${tall} (the tree holds no ride of its level, rider and window)`);
    for (const folder of folders) expect(words, folder).toContain(`${folder}/`);
    expect(words).toMatch(/no row of the list and no fault/);
    const one = namesWords({ rows: [], notRead: [], carried: [], notTaken: [entry] }) as string;
    expect(one).toMatch(/^no file names a stored ride the tree does not hold; 1 file gives /);
    expect(one).toContain('NOT TAKEN');
    expect(namesWords({ rows: [], notRead: [], carried: [], notTaken: [entry, { ...entry, file: 'a/other.md' }] })).toMatch(/; 2 files give /);
    // Where no file gives one, the line is as it was, to the letter.
    expect(namesWords({ rows: [], notRead: [], carried: [], notTaken: [] })).toBe('no file names a stored ride the tree does not hold');
  });
});

describe('the files of a tree, as git and the disk hold them (O3881)', () => {
  // Each case makes a small store of its own under the machine's scratch folder: files laid and taken into the
  // index, nothing committed, no remote, no config but its own. All are removed behind the cases.
  const made: string[] = [];
  const quiet = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_NO_LAZY_FETCH: '1' };
  const git = (dir: string, ...words: string[]): string => {
    const res = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-c', 'core.quotePath=false', ...words], { cwd: dir, encoding: 'utf8', env: quiet });
    expect(res.status, `git ${words.join(' ')}: ${res.stderr}`).toBe(0);
    return res.stdout;
  };
  const store = (laid: Record<string, string>): string => {
    const dir = mkdtempSync(join(tmpdir(), 'removed-rides-'));
    made.push(dir);
    git(dir, 'init', '-q');
    for (const [path, text] of Object.entries(laid)) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    }
    git(dir, 'add', '-A');
    return dir;
  };
  afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
  const pathsOf = (dir: string): string[] => (repoFiles(dir) as FileOf[]).map((f) => f.path);
  const indexOf = (dir: string): string[] => git(dir, 'ls-files').split('\n').filter((line) => line !== '');
  const reading = (dir: string) => namesOf(dir) as { paths: string[]; rows: Row[]; notRead: string[]; written: string };

  it('take a ride that left the disk for gone before it is staged: the list written then is the list written behind the staging', () => {
    const [stays, leaves, leavesToo] = [ride(1), ride(2), ride(3)];
    const all = ['a/clean.ts', 'a/left.md', 'a/names.md', stays, leaves, leavesToo].sort();
    const dir = store({ [stays]: '{}', [leaves]: '{}', [leavesToo]: '{}', 'a/names.md': `measured on ${stays} and ${leaves}`, 'a/left.md': `measured on ${leavesToo}`, 'a/clean.ts': 'no ride' });
    expect(pathsOf(dir)).toEqual(all);
    expect(reading(dir).rows).toEqual([]);
    // Two rides and a file that names one leave the disk and nothing is staged: the index holds all six still.
    for (const path of [leaves, leavesToo, 'a/left.md']) rmSync(join(dir, path));
    expect(indexOf(dir).sort()).toEqual(all);
    const before = reading(dir);
    expect(before.paths).toEqual(['a/clean.ts', 'a/names.md', stays].sort());
    expect(before.rows).toEqual([{ file: 'a/names.md', kind: 'record', rides: [leaves] }]);
    expect(before.notRead).toEqual([]);
    // The rides the tree holds in the place of the one that left are those of the disk, not one that left with it.
    expect((JSON.parse(before.written) as { storedNow: Record<string, string[]> }).storedNow).toEqual({ [leaves]: [stays] });
    // Staged, it is the same tree and the same list, to the byte.
    git(dir, 'add', '-A');
    expect(indexOf(dir).sort()).toEqual(before.paths);
    expect(pathsOf(dir)).toEqual(before.paths);
    expect(reading(dir).written).toBe(before.written);
  });
  it('take a path a narrowed tree does not lay for a file of the tree still: its ride is held, its text read from the store', () => {
    const [far, gone] = [ride(1), ride(2)];
    const dir = store({ [far]: '{}', 'a/far.md': `measured on ${gone}`, 'a/near.md': `measured on ${far}` });
    // The mark a narrowed tree sets on a path it does not lay; then the two are off the disk, as on such a seat.
    git(dir, 'update-index', '--skip-worktree', '--', far, 'a/far.md');
    for (const path of [far, 'a/far.md']) rmSync(join(dir, path));
    const read = reading(dir);
    expect(read.paths).toEqual(['a/far.md', 'a/near.md', far].sort());
    expect(read.rows).toEqual([{ file: 'a/far.md', kind: 'record', rides: [gone] }]);
    expect(read.notRead).toEqual([]);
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
  it('is moved by no bare name, and the command prints each file that gives one before its last line (O4415)', async () => {
    const read = namesOf(ROOT) as { paths: string[]; rows: Row[]; faults: string[]; notTaken: Taken[] } | null;
    expect(read, 'git does not answer for the files of the repo').not.toBeNull();
    const lines = read!.notTaken.map((entry) => `judged: ${notTakenWords(entry, read!.paths)}`);
    // What is not taken is of files of the repo, each once, in their order, and every name is held by no folder.
    const givers = read!.notTaken.map((entry) => entry.file);
    expect(givers).toEqual([...new Set(givers)].sort());
    for (const entry of read!.notTaken) {
      expect(read!.paths, entry.file).toContain(entry.file);
      expect(entry.names.length, entry.file).toBeGreaterThan(0);
      for (const name of entry.names) for (const folder of folders) expect(read!.paths, `${entry.file}: ${name}`).not.toContain(`${folder}/${name}`);
    }
    const { names } = await import('../../tools/judged.mjs');
    const said: string[] = [];
    const log = vi.spyOn(console, 'log').mockImplementation((line?: unknown) => { said.push(String(line)); });
    let exit: number;
    try { exit = names(false) as number; } finally { log.mockRestore(); }
    // The exit is the list's alone: a bare name makes no fault.
    expect(exit).toBe(read!.faults.length === 0 ? 0 : 1);
    expect(said.filter((line) => line.startsWith('judged: NOT TAKEN'))).toEqual(lines);
    expect(said.at(-1)).toMatch(read!.faults.length === 0 ? /^judged: PASS / : /^judged: FAIL /);
    if (lines.length > 0) expect(said.at(-1)).toContain('NOT TAKEN');
    expect(said.slice(0, lines.length)).toEqual(lines);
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
