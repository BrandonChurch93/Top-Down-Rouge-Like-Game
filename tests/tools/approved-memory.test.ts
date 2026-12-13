// THE APPROVED PICTURES ARE NOT HASHED AGAIN AT EVERY START (tools/config-env.mjs; the lead's tl22 of Dec 11, 2026,
// 11:36 PM MT: "YOUR FINDING, 23 s in loadConfig() of tools/config-env.mjs at every start of the runner: TAKEN ...
// a cure keeps what the config reads the same").
// THE FAULT, MEASURED on the tools' seat, Dec 11, 2026: `approvedCheck` read the sha256 of every picture of
// references/approved that is on disk (184 files, 429 MB) at every start of vitest and of vite, 22.5 s of the
// 24.2 s `loadConfig()` took there. The seconds are the READ (19.7 s), not the hash (0.35 s): that seat's
// cache does not keep the folder from one start to the next. A seat whose cache keeps it pays about a second.
// THE CURE: a caller may hand `approvedCheck` a memory of the hashes it read before. A hash is taken from the
// memory only where the picture's stamp is the one remembered: its device, its number on the disk, its size,
// the time of its last change of content and the time of its last change of any kind (which no program can
// set), each as the disk says it now; and only where both times are older than SETTLE_MS, so that a write
// inside one tick of a coarse file clock is never missed. Everything else is read whole. The manifest is read
// and compared at every call, remembered or not.
// THE CLAUSES HELD:
//   1. the answer with a memory is the answer without one, in every case this file lays;
//   2. a second call reads no picture that did not move; a picture that moved in any way is read again;
//   3. a picture younger than SETTLE_MS is never taken from the memory;
//   4. a memory that cannot be read, or cannot be written, costs a whole read and nothing else;
//   5. with no memory handed (the gate, npm run check-config) every picture is read, as before.
// WHAT IT COSTS: a picture whose time of any change moved with its bytes untouched (a link made or dropped, a
// checkout that wrote it again) is read once more: slow and right.
// WHAT IT CANNOT HOLD: a memory file changed by hand to a false hash under a true stamp is believed. It lies
// under node_modules/, which no commit carries; the gate's own check never reads it (clause 5).
// No number of the game is typed: the pictures here are bytes of this file's own in a folder of the machine's
// temporary place, and the times are the tool's own SETTLE_MS.
import { createHash } from 'node:crypto';
import { existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { APPROVED_MEMORY, SETTLE_MS, approvedCheck, makeEnv, rememberedHashes } from '../../tools/config-env.mjs';

/**
 * The time limit of every test of this file, in milliseconds, of its own (the lead's rule (1) of Dec 4, 2026:
 * at least 60,000 for a test that reads a carried file; none of this file rides the real loop).
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const NS_PER_MS = 1_000_000n;
const NONE = 0;
/** How often this file's clock is older than the tool's settle time: a count of the test's own. */
const AGES = 10;
/** A clock that stands well after every write of a test, so that each picture has settled. */
const aged = (): bigint => BigInt(Date.now() + AGES * SETTLE_MS) * NS_PER_MS;
/** The clock of the machine. */
const now = (): bigint => BigInt(Date.now()) * NS_PER_MS;
/** A time of last change the tests set by hand: a whole second, long past. */
const OLD = new Date('2026-01-01T00:00:00Z');
const MANIFEST = 'MANIFEST.sha256';
/** The names of the pictures a test lays: shaped like the real ones (spaces, a size). */
const NAMES = ['Approved - A1 - one - 4x4.png', 'Approved - A2 - two - 4x4.png', 'Approved - A3 - three - 4x4.png'] as const;

const sum = (bytes: string): string => createHash('sha256').update(bytes).digest('hex');
/** The bytes of a picture of this file: every one of the same length. */
const bytesOf = (name: string, turn = NONE): string => `${sum(`${name} ${turn}`)}\n`;

const made: string[] = [];
afterEach(() => {
  for (const dir of made.splice(NONE)) rmSync(dir, { recursive: true, force: true });
});

interface Laid {
  folder: string;
  memory: string;
  cfg: { paths: { approved: string; manifest: string } };
  file: (name: string) => string;
}

/** A folder of pictures with its manifest, and the place of a memory beside it. */
function lay(): Laid {
  const top = mkdtempSync(join(tmpdir(), 'approved-memory-'));
  made.push(top);
  const folder = join(top, 'approved');
  mkdirSync(folder);
  const lines: string[] = [];
  for (const name of NAMES) {
    writeFileSync(join(folder, name), bytesOf(name));
    utimesSync(join(folder, name), OLD, OLD);
    lines.push(`${sum(bytesOf(name))}  ${name}`);
  }
  writeFileSync(join(folder, MANIFEST), `${lines.join('\n')}\n`);
  return {
    folder,
    memory: join(top, 'memory', 'approved-sha256.json'),
    cfg: { paths: { approved: `${folder}/`, manifest: `${folder}/${MANIFEST}` } },
    file: (name) => join(folder, name),
  };
}

/** Writes other bytes of the same length into a picture and sets its time of content back, until the disk's time of any change has moved. */
function changeKeepingSizeAndTime(file: string, name: string): void {
  const before = statSync(file, { bigint: true });
  let turn = NONE;
  for (;;) {
    turn += 1;
    writeFileSync(file, bytesOf(name, turn));
    utimesSync(file, OLD, OLD);
    if (statSync(file, { bigint: true }).ctimeNs !== before.ctimeNs) break;
  }
  const after = statSync(file, { bigint: true });
  // The premise of the test: nothing a program can set tells the two apart.
  expect(after.size).toBe(before.size);
  expect(after.mtimeNs).toBe(before.mtimeNs);
  expect(after.ino).toBe(before.ino);
  expect(readFileSync(file, 'utf8')).not.toBe(bytesOf(name));
}

/** One call with a memory: the answer, and what was read and what was taken from the memory. */
function withMemory(laid: Laid, clock: () => bigint = aged): { answer: unknown; read: string[]; kept: string[] } {
  const memory = rememberedHashes(laid.memory, clock);
  const answer = approvedCheck(laid.cfg, memory);
  return { answer, read: memory.read.map((f: string) => f.slice(laid.folder.length + 1)).sort(), kept: memory.kept.map((f: string) => f.slice(laid.folder.length + 1)).sort() };
}
const whole = (laid: Laid): unknown => approvedCheck(laid.cfg);
const all = [...NAMES].sort();

describe('the approved pictures remembered between starts (tools/config-env.mjs, approvedCheck with a memory)', () => {
  it('the first call reads every picture, the second reads none, and both answers are the whole read\'s', () => {
    const laid = lay();
    const plain = whole(laid) as { total: number; checked: number; mismatched: string[]; missing: string[] };
    expect(plain.total).toBe(NAMES.length);
    expect(plain.checked).toBe(NAMES.length);
    expect(plain.mismatched).toEqual([]);
    const first = withMemory(laid);
    expect(first.read).toEqual(all);
    expect(first.kept).toEqual([]);
    expect(first.answer).toEqual(plain);
    const second = withMemory(laid);
    expect(second.read).toEqual([]);
    expect(second.kept).toEqual(all);
    expect(second.answer).toEqual(plain);
  });

  it('the memory is one file of JSON, written whole by a rename: no part of it is left beside it', () => {
    const laid = lay();
    expect(existsSync(laid.memory)).toBe(false);
    withMemory(laid);
    expect(readdirSync(dirname(laid.memory))).toEqual(['approved-sha256.json']);
    const held = JSON.parse(readFileSync(laid.memory, 'utf8')) as { files: Record<string, { stamp: string; sha256: string }> };
    expect(Object.keys(held.files).sort()).toEqual(all.map((n) => laid.file(n)));
    for (const name of NAMES) expect(held.files[laid.file(name)]!.sha256).toBe(sum(bytesOf(name)));
    // A call that read nothing writes nothing.
    const before = statSync(laid.memory, { bigint: true }).mtimeNs;
    withMemory(laid);
    expect(statSync(laid.memory, { bigint: true }).mtimeNs).toBe(before);
  });

  it('a picture whose bytes changed under the same size and the same time of content is read again and named', () => {
    const laid = lay();
    withMemory(laid);
    changeKeepingSizeAndTime(laid.file(NAMES[1]), NAMES[1]);
    const plain = whole(laid) as { mismatched: string[] };
    expect(plain.mismatched).toEqual([NAMES[1]]);
    const again = withMemory(laid);
    expect(again.read).toEqual([NAMES[1]]);
    expect(again.kept).toEqual(all.filter((n) => n !== NAMES[1]));
    expect(again.answer).toEqual(plain);
    // And it stays named: the hash remembered is the picture's own, never the manifest's.
    const third = withMemory(laid);
    expect(third.read).toEqual([]);
    expect(third.answer).toEqual(plain);
  });

  it('a picture of another size, and a picture put in its place by a rename, are read again', () => {
    const laid = lay();
    withMemory(laid);
    writeFileSync(laid.file(NAMES[0]), `${bytesOf(NAMES[0])}more`);
    utimesSync(laid.file(NAMES[0]), OLD, OLD);
    const other = join(dirname(laid.folder), 'other.png');
    writeFileSync(other, bytesOf(NAMES[2], 1));
    utimesSync(other, OLD, OLD);
    renameSync(other, laid.file(NAMES[2]));
    const plain = whole(laid) as { mismatched: string[] };
    expect([...plain.mismatched].sort()).toEqual([NAMES[0], NAMES[2]]);
    const again = withMemory(laid);
    expect(again.read).toEqual([NAMES[0], NAMES[2]]);
    expect(again.answer).toEqual(plain);
  });

  it('the manifest is compared at every call: a line of it changed is named with no picture read', () => {
    const laid = lay();
    withMemory(laid);
    const text = readFileSync(laid.cfg.paths.manifest, 'utf8');
    writeFileSync(laid.cfg.paths.manifest, text.replace(sum(bytesOf(NAMES[0])), sum('another')));
    const plain = whole(laid) as { mismatched: string[] };
    expect(plain.mismatched).toEqual([NAMES[0]]);
    const again = withMemory(laid);
    expect(again.read).toEqual([]);
    expect(again.answer).toEqual(plain);
  });

  it('a picture gone and a file the manifest does not name are said as the whole read says them', () => {
    const laid = lay();
    withMemory(laid);
    rmSync(laid.file(NAMES[2]));
    writeFileSync(join(laid.folder, 'a-table.tsv'), 'a\tb\n');
    const plain = whole(laid) as { missing: string[]; notInManifest: string[]; checked: number };
    expect(plain.missing).toEqual([NAMES[2]]);
    expect(plain.notInManifest).toEqual(['a-table.tsv']);
    const again = withMemory(laid);
    expect(again.read).toEqual([]);
    expect(again.kept).toEqual(all.filter((n) => n !== NAMES[2]));
    expect(again.answer).toEqual(plain);
  });

  it('a picture younger than the settle time is never taken from the memory', () => {
    const laid = lay();
    // By the machine's own clock every picture of this folder changed a moment ago (the disk's time of any change).
    const first = withMemory(laid, now);
    expect(first.read).toEqual(all);
    const second = withMemory(laid, now);
    expect(second.read).toEqual(all);
    expect(second.kept).toEqual([]);
    expect(second.answer).toEqual(whole(laid));
    // A clock that stands before the pictures' times (a machine's clock set back) takes none either.
    const back = (): bigint => BigInt(OLD.getTime() - SETTLE_MS) * NS_PER_MS;
    expect(withMemory(laid, back).kept).toEqual([]);
  });

  it('a memory that cannot be read costs a whole read and is written anew', () => {
    const laid = lay();
    mkdirSync(dirname(laid.memory), { recursive: true });
    for (const text of ['not JSON at all', '{"version":"none","files":{}}', '[]', 'null', '{"files":7}']) {
      writeFileSync(laid.memory, text);
      const got = withMemory(laid);
      expect(got.read, text).toEqual(all);
      expect(got.answer, text).toEqual(whole(laid));
      expect(withMemory(laid).read, text).toEqual([]);
    }
    // An entry whose hash is no sha256 is not believed.
    const held = JSON.parse(readFileSync(laid.memory, 'utf8')) as { kind: string; files: Record<string, { stamp: string; sha256: string }> };
    held.files[laid.file(NAMES[0])]!.sha256 = 'short';
    writeFileSync(laid.memory, JSON.stringify(held));
    expect(withMemory(laid).read).toEqual([NAMES[0]]);
    // A memory of another kind is not read, true as its entries may be.
    const true1 = JSON.parse(readFileSync(laid.memory, 'utf8')) as { kind: string; files: object };
    writeFileSync(laid.memory, JSON.stringify({ ...true1, kind: `${true1.kind} of another kind` }));
    expect(withMemory(laid).read).toEqual(all);
  });

  it('a link made to a picture moves its time of any change and not its bytes: it is read again, slow and right (the scaffold builder\'s case)', () => {
    const laid = lay();
    withMemory(laid);
    const before = statSync(laid.file(NAMES[0]), { bigint: true }).ctimeNs;
    let turn = NONE;
    for (;;) {
      turn += 1;
      const link = join(dirname(laid.folder), `link-${turn}.png`);
      linkSync(laid.file(NAMES[0]), link);
      if (statSync(laid.file(NAMES[0]), { bigint: true }).ctimeNs !== before) break;
    }
    const again = withMemory(laid);
    expect(again.read).toEqual([NAMES[0]]);
    expect(again.answer).toEqual(whole(laid));
    expect(withMemory(laid).read).toEqual([]);
  });

  it('a memory that cannot be written throws nothing: the answer is the whole read\'s, and every call reads whole', () => {
    const laid = lay();
    // The memory's folder is a file: nothing can be made under it.
    writeFileSync(dirname(laid.memory), 'in the way');
    const first = withMemory(laid);
    expect(first.answer).toEqual(whole(laid));
    expect(first.read).toEqual(all);
    expect(withMemory(laid).read).toEqual(all);
  });

  it('the env the tools make takes the memory it is handed, and reads whole with none', () => {
    const laid = lay();
    const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { paths: Record<string, unknown> };
    cfg.paths.approved = laid.cfg.paths.approved;
    cfg.paths.manifest = laid.cfg.paths.manifest;
    const plain = whole(laid);
    const first = rememberedHashes(laid.memory, aged);
    expect(makeEnv(cfg, { memory: first }).approved).toEqual(plain);
    expect(first.read.length).toBe(NAMES.length);
    const second = rememberedHashes(laid.memory, aged);
    expect(makeEnv(cfg, { memory: second }).approved).toEqual(plain);
    expect(second.read).toEqual([]);
    expect(second.kept.length).toBe(NAMES.length);
    // With none handed nothing of the memory is read or written: the file stands as it stood.
    const before = readFileSync(laid.memory, 'utf8');
    rmSync(laid.file(NAMES[0]));
    expect((makeEnv(cfg).approved as { missing: string[] }).missing).toEqual([NAMES[0]]);
    expect(readFileSync(laid.memory, 'utf8')).toBe(before);
  });

  it('the gate and npm run check-config hand no memory: their call is the bare one, which reads every picture', () => {
    for (const tool of ['tools/gate.mjs', 'tools/check-config.mjs']) {
      const calls = readFileSync(join(ROOT, tool), 'utf8').split('\n').filter((line) => /\bloadConfig\(/.test(line));
      expect(calls.length, tool).toBeGreaterThan(NONE);
      for (const line of calls) expect(line, tool).toContain('loadConfig()');
    }
  });

  it('the memory\'s place of the repo lies under a folder git is told to leave out', () => {
    const top = APPROVED_MEMORY.split('/')[NONE]!;
    expect(readFileSync(join(ROOT, '.gitignore'), 'utf8').split('\n').map((l) => l.trim())).toContain(`${top}/`);
  });
});
