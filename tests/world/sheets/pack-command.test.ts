// THE PACK'S COMMAND AS IT IS TYPED (pipeline/art/pack.mjs, `main` and its flags): tests/world/sheets/
// pack.test.ts and its fellows hold what the pack MAKES by its functions; no test typed the command. Here it
// is typed, always with `--src` and `--out` at folders the test makes (the test part, pipeline/art/test-part),
// so that no clause can write the game's own folder; the game's folder is read by `--check` alone.
//
// THE FAULT THIS FILE WAS WRITTEN RED FOR (the sheets builder's own slip of Dec 10, 2026, 11:05 to 11:18 AM
// MT, said in his record): the command took a word it does not know (`--help`) for nothing and PACKED. A flag
// typed wrong (`--chek`) wrote where the check was meant. `flagsOf` reads the words now and refuses by name.
// No number of the game is typed: every count here is read from the pack the command wrote.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { ITEMS, checkItems } from '../../../pipeline/art/items.mjs';
import { blank } from '../../../pipeline/art/lib/image.mjs';
import { decodePng, encodePng } from '../../../pipeline/art/lib/png.mjs';
import { webpEncoder } from '../../../pipeline/art/lib/webp.mjs';
import { LIST, ROOT, checkAll, flagsOf } from '../../../pipeline/art/pack.mjs';
import { PICTURES, checkPictures } from '../../../pipeline/art/pictures.mjs';

/** The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's time, not an expect of the game. */
const FILE_LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });
/**
 * The time a typed command is given, a limit of the machine's and no expect of the game. It is also THE GUARD
 * of the game's folder: the command writes only after the whole pack is built in memory, and the game's whole
 * pack takes many times this; a command that a broken script sent at the game's own folder is stopped long
 * before it writes. The test part packs in a few seconds.
 */
const TYPED_LIMIT_MS = 30_000;

const SCRIPT = 'pipeline/art/pack.mjs';
const TEST_PART = 'pipeline/art/test-part';
const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const posix = (p: string): string => p.split('\\').join('/');
const rel = (p: string): string => posix(relative(ROOT, p));

const made: string[] = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
/** A folder of the test's own, away from the game's tree. */
const scratch = (): string => { const dir = realpathSync(mkdtempSync(join(tmpdir(), 'pack-command-'))); made.push(dir); return dir; };
const within = (limitMs: number, ...words: string[]): { status: number | null; out: string; err: string } => {
  const ran = spawnSync(process.execPath, [SCRIPT, ...words], { cwd: ROOT, encoding: 'utf8', timeout: limitMs, maxBuffer: 16_000_000 });
  return { status: ran.status, out: ran.stdout, err: ran.stderr };
};
const run = (...words: string[]): { status: number | null; out: string; err: string } => within(TYPED_LIMIT_MS, ...words);
/**
 * The time `--check` ALONE is given on the game's own folder, a limit of the machine's and no expect of the game.
 * That command writes nothing (its clause holds the folders' stamps before and after) and reads every file of
 * assets-src/ once for its hashes, so the guard above is not its limit: the disk's speed is. MEASURED Dec 10,
 * 2026, 11:25 PM MT on the builder's machine, with assets-src/ not in the disk's cache: the command alone took
 * 37.6 s and 38.6 s (31.6 s of them in the reading of the files, by a profile), and under the guard's limit the
 * clause was red twice with an empty answer, once beside another file and once alone. The clause's own limit
 * holds the same checks made in the test (as long again) and the command.
 */
const CHECK_LIMIT_MS = 240_000;
const CHECK_CLAUSE_MS = 2 * CHECK_LIMIT_MS;
/** The game's own folders and list as they stand: nothing of the game's may move by a clause of this file. */
const game = (): string => JSON.stringify([LIST as string, 'public/assets', 'assets-src'].map((p) => [p, statSync(join(ROOT, p)).mtimeMs]));

type Sheet = { file: string; width: number; height: number; bytes: number; sha256: string };
type PackJson = { pack: string; sheets: Sheet[]; frames: Record<string, unknown>; memoryBytes: number };
const packOf = (out: string, name: string): PackJson => JSON.parse(readFileSync(join(out, name, 'pack.json'), 'utf8')) as PackJson;
/** The lines the command says of a pack it wrote, by the pack's own pack.json. */
const said = (out: string, name: string): string[] => {
  const json = packOf(out, name);
  return [
    ...json.sheets.map((s) => `pack: ${rel(join(out, name, s.file))}  ${s.width}x${s.height}  ${s.bytes} bytes  ${s.sha256.slice(0, 12)}`),
    `pack: ${name}: ${Object.keys(json.frames).length} frames, ${json.sheets.length} sheets, ${json.sheets.reduce((n, s) => n + s.bytes, 0)} bytes in files, ${json.memoryBytes} bytes of picture memory once loaded`,
  ];
};

const USE = 'the flags are --check, --src <dir>, --out <dir> and --format webp|png';
type Flags = { src: string | null; out: string | null; format: string | null; check: boolean; fault: string | null };
const flags = (...words: string[]): Flags => flagsOf(words) as Flags;

describe('the words of the command, read before anything is done', () => {
  it('with no word: the game\'s sources into the game\'s folder, lossless WebP, a pack and no check', () => {
    expect(flags()).toEqual({ src: 'assets-src', out: 'public/assets', format: 'webp', check: false, fault: null });
  });

  it('takes each flag, with its word after it, in any order', () => {
    expect(flags('--check')).toEqual({ src: 'assets-src', out: 'public/assets', format: 'webp', check: true, fault: null });
    expect(flags('--src', 'a/b')).toEqual({ src: 'a/b', out: 'public/assets', format: 'webp', check: false, fault: null });
    expect(flags('--out', '/c/d')).toEqual({ src: 'assets-src', out: '/c/d', format: 'webp', check: false, fault: null });
    expect(flags('--format', 'png')).toEqual({ src: 'assets-src', out: 'public/assets', format: 'png', check: false, fault: null });
    expect(flags('--format', 'webp')).toEqual({ src: 'assets-src', out: 'public/assets', format: 'webp', check: false, fault: null });
    const all = { src: 'a', out: 'b', format: 'png', check: true, fault: null };
    expect(flags('--src', 'a', '--out', 'b', '--format', 'png', '--check')).toEqual(all);
    expect(flags('--check', '--format', 'png', '--out', 'b', '--src', 'a')).toEqual(all);
    expect(flags('--out', 'b', '--check', '--src', 'a', '--format', 'png')).toEqual(all);
  });

  it('refuses a word that is no flag of the pack, by the word, and says the flags', () => {
    for (const word of ['--help', '-h', '-check', '-src', '--chek', '--Check', '--write', '--src=a', '--toString', '--constructor', '--', 'check', 'src', 'assets-src', '']) {
      expect(flags(word).fault, word).toBe(`"${word}" is no flag of the pack: ${USE}`);
      expect(flags('--check', word).fault, word).toBe(`"${word}" is no flag of the pack: ${USE}`);
      expect(flags('--src', 'a', word, '--out', 'b').fault, word).toBe(`"${word}" is no flag of the pack: ${USE}`);
    }
    // a word after a flag that takes none
    expect(flags('--check', 'public/assets').fault).toBe(`"public/assets" is no flag of the pack: ${USE}`);
    // a second word after a flag that takes one
    expect(flags('--out', 'a', 'b').fault).toBe(`"b" is no flag of the pack: ${USE}`);
  });

  it('refuses a flag whose word is not there: at the end, before another flag, or empty', () => {
    for (const key of ['src', 'out']) {
      expect(flags(`--${key}`).fault, key).toBe(`--${key} wants a folder after it`);
      expect(flags(`--${key}`, '--check').fault, key).toBe(`--${key} wants a folder after it`);
      expect(flags('--check', `--${key}`, '').fault, key).toBe(`--${key} wants a folder after it`);
    }
    expect(flags('--src', '--out', 'b').fault).toBe('--src wants a folder after it');
    expect(flags('--format').fault).toBe('--format wants webp or png after it');
    expect(flags('--format', '--check').fault).toBe('--format wants webp or png after it');
  });

  it('refuses a flag that stands twice', () => {
    expect(flags('--check', '--check').fault).toBe('--check stands twice');
    expect(flags('--src', 'a', '--src', 'a').fault).toBe('--src stands twice');
    expect(flags('--out', 'a', '--check', '--out', 'b').fault).toBe('--out stands twice');
    expect(flags('--format', 'png', '--format', 'webp').fault).toBe('--format stands twice');
  });

  it('refuses a format that is neither of the two, by the word it always said', () => {
    for (const word of ['jpg', 'PNG', 'webp2', 'lossy']) expect(flags('--format', word).fault, word).toBe(`--format is webp or png, not ${word}`);
  });

  it('says the first fault alone, in the order typed', () => {
    expect(flags('--help', '--src').fault).toBe(`"--help" is no flag of the pack: ${USE}`);
    expect(flags('--src', '--help').fault).toBe('--src wants a folder after it');
    expect(flags('--format', 'jpg', '--help').fault).toBe('--format is webp or png, not jpg');
    expect(flags('--help', '--format', 'jpg').fault).toBe(`"--help" is no flag of the pack: ${USE}`);
    expect(flags('--check', '--format', 'jpg', '--check').fault).toBe('--format is webp or png, not jpg');
  });

  it('a fault carries no folder and no check: whoever went on past it has nothing to pack into', () => {
    for (const words of [['--src', 'a', '--out', 'b', '--check', '--help'], ['--out', 'b', '--src'], ['--check', '--check'], ['--src', 'a', '--format', 'jpg']]) {
      const got = flags(...words);
      expect(got.fault, words.join(' ')).not.toBeNull();
      expect({ ...got, fault: null }, words.join(' ')).toEqual({ src: null, out: null, format: null, check: false, fault: null });
    }
  });
});

describe('the command refuses before it reads or writes', () => {
  it('a word it does not know: exit 2, one line on the error stream, nothing written, the game\'s folders as they were', () => {
    const before = game();
    for (const word of ['--help', '--chek', 'check']) {
      const out = join(scratch(), 'out');
      const ran = run(word, '--src', TEST_PART, '--out', out);
      expect(ran, word).toEqual({ status: 2, out: '', err: `pack: "${word}" is no flag of the pack: ${USE}\n` });
      expect(existsSync(out), word).toBe(false);
    }
    expect(game()).toBe(before);
  });

  it('a flag with no word after it, a flag twice, a format it does not write: exit 2 and nothing written', () => {
    const out = join(scratch(), 'out');
    expect(run('--out', out, '--src')).toEqual({ status: 2, out: '', err: 'pack: --src wants a folder after it\n' });
    expect(run('--src', TEST_PART, '--out', out, '--check', '--check')).toEqual({ status: 2, out: '', err: 'pack: --check stands twice\n' });
    expect(run('--src', TEST_PART, '--out', out, '--format', 'jpg')).toEqual({ status: 2, out: '', err: 'pack: --format is webp or png, not jpg\n' });
    expect(existsSync(out)).toBe(false);
  });
});

describe('the command packs the folder it is given into the folder it is given', () => {
  const format: 'webp' | 'png' = webpEncoder().ok ? 'webp' : 'png';

  it('writes the test part\'s pack and says a line a sheet (size, bytes, the start of its sha256) and a line a pack; the game\'s list is not written', () => {
    const before = game();
    const out = join(scratch(), 'out');
    const ran = run('--src', TEST_PART, '--out', out, '--format', format);
    expect(ran.err).toBe('');
    expect(ran.status).toBe(0);
    expect(readdirSync(out)).toEqual(['test']);
    const json = packOf(out, 'test');
    expect(readdirSync(join(out, 'test')).sort()).toEqual(['pack.json', ...json.sheets.map((s) => s.file)].sort());
    for (const s of json.sheets) {
      expect(s.file.endsWith(`.${format}`)).toBe(true);
      expect(sha256(readFileSync(join(out, 'test', s.file)))).toBe(s.sha256);
    }
    const lines = ran.out.split('\n');
    expect(lines[0]).toMatch(new RegExp(`^pack: 1 L is at most \\d+\\.\\d\\d px \\(\\w+\\); 2 parts from ${TEST_PART}/$`));
    expect(lines.slice(1)).toEqual([...said(out, 'test'), '']);
    expect(game()).toBe(before);
  });

  it('writes PNG by the flag, and the same pictures: the frames of the two packs are the same but for the files', () => {
    const [a, b] = [join(scratch(), 'out'), join(scratch(), 'out')];
    expect(run('--src', TEST_PART, '--out', a, '--format', 'png').status).toBe(0);
    const png = packOf(a, 'test');
    expect(png.sheets.map((s) => s.file.endsWith('.png'))).toEqual(png.sheets.map(() => true));
    for (const s of png.sheets) expect(decodePng(readFileSync(join(a, 'test', s.file))).width).toBe(s.width);
    expect(run('--src', TEST_PART, '--out', b, '--format', format).status).toBe(0);
    const other = packOf(b, 'test');
    expect(png.frames).toEqual(other.frames);
    expect(png.memoryBytes).toBe(other.memoryBytes);
  });

  it('with no flag of the format writes lossless WebP where the machine can', () => {
    if (!webpEncoder().ok) return;
    const out = join(scratch(), 'out');
    expect(run('--out', out, '--src', TEST_PART).status).toBe(0);
    expect(packOf(out, 'test').sheets.map((s) => s.file.endsWith('.webp'))).toEqual(packOf(out, 'test').sheets.map(() => true));
  });

  it('a folder of no part: says so, exit 0, and makes no folder', () => {
    const dir = scratch();
    mkdirSync(join(dir, 'src'));
    const ran = run('--src', join(dir, 'src'), '--out', join(dir, 'out'), '--format', format);
    expect(ran.err).toBe('');
    expect(ran.status).toBe(0);
    const lines = ran.out.split('\n');
    expect(lines[0]).toMatch(new RegExp(`^pack: 1 L is at most \\d+\\.\\d\\d px \\(\\w+\\); 0 parts from ${rel(join(dir, 'src'))}/$`));
    expect(lines.slice(1)).toEqual(['pack: no part.json was found; nothing to pack', '']);
    expect(existsSync(join(dir, 'out'))).toBe(false);
  });

  it('a part with a fault: a line a fault and their count on the error stream, exit 1, nothing written', () => {
    const dir = scratch();
    cpSync(join(ROOT, TEST_PART), join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'src', 'test-floor', 'part.json'), '{ "part": ');
    mkdirSync(join(dir, 'src', 'other'));
    writeFileSync(join(dir, 'src', 'other', 'part.json'), '[]');
    const ran = run('--src', join(dir, 'src'), '--out', join(dir, 'out'), '--format', format);
    expect(ran.status).toBe(1);
    expect(ran.out).toBe('');
    const lines = ran.err.split('\n');
    expect(lines.at(-1)).toBe('');
    expect(lines.at(-2)).toBe(`pack: ${lines.length - 2} faults; nothing was written`);
    expect(lines.length - 2).toBeGreaterThanOrEqual(2);
    for (const line of lines.slice(0, -2)) expect(line.startsWith('pack: ')).toBe(true);
    expect(lines.some((l) => l.includes('test-floor/part.json'))).toBe(true);
    expect(lines.some((l) => l.includes('other/part.json'))).toBe(true);
    expect(existsSync(join(dir, 'out'))).toBe(false);
  });

  it('packed twice into one folder: the pack\'s folder holds what the second run made and nothing of the first', () => {
    const out = join(scratch(), 'out');
    expect(run('--src', TEST_PART, '--out', out, '--format', format).status).toBe(0);
    const first = readdirSync(join(out, 'test')).sort();
    // a file the first run left and the second does not make
    writeFileSync(join(out, 'test', 'left-over.txt'), 'of the first run');
    const ran = run('--src', TEST_PART, '--out', out, '--format', format);
    expect(ran.err).toBe('');
    expect(ran.status).toBe(0);
    expect(readdirSync(join(out, 'test')).sort()).toEqual(first);
    expect(ran.out.split('\n').slice(1)).toEqual([...said(out, 'test'), '']);
  });

  it('a pack named as another script\'s folder of the folder it is given: one line by the folder and the pack, exit 1, nothing written and the folder as it was', () => {
    // foreign() is held by the builder's own tests; this holds that the COMMAND asks it before it writes
    const dir = scratch();
    const out = join(dir, 'out');
    mkdirSync(join(out, 'test'), { recursive: true });
    writeFileSync(join(out, 'test', 'theirs.txt'), 'another script wrote this');
    const ran = run('--src', TEST_PART, '--out', out, '--format', format);
    expect(ran.status).toBe(1);
    expect(ran.out).toBe('');
    expect(ran.err).toBe(`pack: ${rel(join(out, 'test'))} is another script's folder (no pack.json of this packer): no part may name the pack "test"\npack: 1 faults; nothing was written\n`);
    expect(readdirSync(out)).toEqual(['test']);
    expect(readdirSync(join(out, 'test'))).toEqual(['theirs.txt']);
    expect(readFileSync(join(out, 'test', 'theirs.txt'), 'utf8')).toBe('another script wrote this');
  });

  it('a frame that holds nothing: warned of on the error stream, and the rest is packed, exit 0', () => {
    const dir = scratch();
    cpSync(join(ROOT, TEST_PART), join(dir, 'src'), { recursive: true });
    const soft = join(dir, 'src', 'test-body', 'soft.png');
    const was = decodePng(readFileSync(soft));
    writeFileSync(soft, encodePng(blank(was.width, was.height)));
    const out = join(dir, 'out');
    const ran = run('--src', join(dir, 'src'), '--out', out, '--format', format);
    expect(ran.status).toBe(0);
    expect(ran.err).toBe(`pack: ${rel(soft)}: the frame soft is empty and is left out\n`);
    expect(Object.keys(packOf(out, 'test').frames)).not.toContain('test-body/soft');
    expect(ran.out.split('\n').slice(1)).toEqual([...said(out, 'test'), '']);
  });
});

describe('the command checks with --check and writes nothing', () => {
  const format: 'webp' | 'png' = webpEncoder().ok ? 'webp' : 'png';
  /** The check's own line of a folder, by the pack.json's of the folder. */
  const whole = (out: string, parts: number): string => {
    const packs = readdirSync(out).filter((n) => existsSync(join(out, n, 'pack.json'))).map((n) => packOf(out, n));
    const sheets = packs.flatMap((p) => p.sheets);
    return `pack --check: ${parts} parts, ${packs.length} packs, ${sheets.length} sheets, ${packs.reduce((n, p) => n + Object.keys(p.frames).length, 0)} frames, ${sheets.reduce((n, s) => n + s.bytes, 0)} bytes: `;
  };
  const stamps = (dir: string): string => JSON.stringify(readdirSync(dir, { recursive: true }).map((n) => [n, statSync(join(dir, String(n))).mtimeMs]));

  it('what the command packed is whole: one line, exit 0, no line of the game\'s single pictures or menus, no file touched', () => {
    const dir = scratch();
    cpSync(join(ROOT, TEST_PART), join(dir, 'src'), { recursive: true });
    const [src, out] = [join(dir, 'src'), join(dir, 'out')];
    expect(run('--src', src, '--out', out, '--format', format).status).toBe(0);
    const before = stamps(dir);
    const parts = readdirSync(src).filter((n) => existsSync(join(src, n, 'part.json'))).length;
    // --check before or after the folders: the same
    for (const words of [['--check', '--src', src, '--out', out], ['--src', src, '--out', out, '--check']]) {
      const ran = run(...words);
      // the folder of the test part holds its maker beside the two parts: no folder, no note
      expect(ran).toEqual({ status: 0, out: `${whole(out, parts)}whole\n`, err: '' });
    }
    expect(stamps(dir)).toBe(before);
  });

  it('a folder of the sources with no part.json is a NOTE on the error stream and no fault', () => {
    const dir = scratch();
    cpSync(join(ROOT, TEST_PART), join(dir, 'src'), { recursive: true });
    const [src, out] = [join(dir, 'src'), join(dir, 'out')];
    expect(run('--src', src, '--out', out, '--format', format).status).toBe(0);
    mkdirSync(join(src, 'waiting'));
    const ran = run('--check', '--src', src, '--out', out);
    expect(ran).toEqual({ status: 0, out: `${whole(out, 2)}whole\n`, err: `pack --check: NOTE ${rel(join(src, 'waiting'))}: the folder holds no part.json, so the pack takes nothing from it\n` });
  });

  it('a sheet that moved since the pack: a line a fault on the error stream, their count on the line, exit 1, and nothing put right', () => {
    const dir = scratch();
    cpSync(join(ROOT, TEST_PART), join(dir, 'src'), { recursive: true });
    const [src, out] = [join(dir, 'src'), join(dir, 'out')];
    expect(run('--src', src, '--out', out, '--format', format).status).toBe(0);
    const sheet = join(out, 'test', packOf(out, 'test').sheets[0]!.file);
    const bytes = readFileSync(sheet);
    bytes[bytes.length - 1] ^= 1;
    writeFileSync(sheet, bytes);
    writeFileSync(join(out, 'test', 'stray.txt'), 'no file of the pack');
    const before = stamps(dir);
    const ran = run('--check', '--src', src, '--out', out);
    expect(ran.status).toBe(1);
    const faults = ran.err.split('\n').slice(0, -1);
    expect(faults.length).toBeGreaterThanOrEqual(2);
    for (const f of faults) expect(f.startsWith('pack --check: ') && !f.startsWith('pack --check: NOTE')).toBe(true);
    expect(faults).toContain(`pack --check: ${rel(sheet)} is not the file pack.json names (sha256 differs)`);
    expect(faults).toContain(`pack --check: ${rel(join(out, 'test'))}/stray.txt is not named by pack.json (public/assets/ is written by the pack alone)`);
    expect(ran.out).toBe(`${whole(out, 2)}${faults.length} faults\n`);
    expect(stamps(dir)).toBe(before);
  });

  it('the game\'s folder against other sources: the packs\' line alone, no line of the game\'s single pictures or menus (the list is the game\'s two folders TOGETHER); nothing written', () => {
    const before = game();
    const dir = scratch();
    cpSync(join(ROOT, TEST_PART), join(dir, 'src'), { recursive: true });
    const ran = run('--check', '--src', join(dir, 'src'));
    // the game's packs are of no part of these sources: faults, and they are the packs' own
    expect(ran.status).toBe(1);
    const lines = ran.out.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^pack --check: 2 parts, \d+ packs, \d+ sheets, \d+ frames, \d+ bytes: \d+ faults$/);
    expect(lines[1]).toBe('');
    expect(game()).toBe(before);
  });

  it('the game\'s own folder: the three lines of the packs, the single pictures and the menus\' pictures, as the checks themselves count them; nothing written', () => {
    const before = game();
    const [r, it, pic] = [checkAll({ src: join(ROOT, 'assets-src'), out: join(ROOT, 'public/assets'), list: join(ROOT, LIST as string) }), checkItems(), checkPictures()];
    const ran = within(CHECK_LIMIT_MS, '--check');
    const word = (n: number): string => (n ? `${n} faults` : 'whole');
    expect(ran.out).toBe([
      `pack --check: ${r.parts} parts, ${r.packs} packs, ${r.sheets} sheets, ${r.frames} frames, ${r.bytes} bytes: ${word(r.faults.length)}`,
      `pack --check: ${ITEMS.out}: ${it.files} single pictures, ${it.bytes} bytes: ${word(it.faults.length)}`,
      `pack --check: ${PICTURES.out}: ${pic.files} pictures of the menus, ${pic.bytes} bytes: ${word(pic.faults.length)}`,
      '',
    ].join('\n'));
    expect(ran.err).toBe([...r.notes.map((n: string) => `pack --check: NOTE ${n}`), ...r.faults.map((f: string) => `pack --check: ${f}`), ...it.faults.map((f: string) => `pack --check: ${f}`), ...pic.faults.map((f: string) => `pack --check: ${f}`), ''].join('\n'));
    expect(ran.status).toBe(r.faults.length || it.faults.length || pic.faults.length ? 1 : 0);
    expect(game()).toBe(before);
  }, CHECK_CLAUSE_MS);
});
