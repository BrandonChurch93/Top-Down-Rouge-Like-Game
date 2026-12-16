// THE FLASH FRAMES THE DRAW CAN MAKE LEAVE THE PACKS (the lead's ruling of Dec 4, 2026, 11:12 PM MT, on the bodies'
// builder's pick of 11:09 PM MT: "your 135 makeable frames leave part.json in ONE change with the knights 25, red
// first (a test red while a pack names a flash frame that flashFrom can make) ...; derive.py and make.py keep
// writing flash/ in assets-src; ... the 104 travelling-head layers STAY stored"). The draw makes a flash from its
// plain frame since the sink's word `shapeOf` (src/world/bodies/flash.ts; src/contracts/world.ts), so a pack that
// still holds such a frame holds a second picture of a key that nothing of the game reads.
// BY DISCOVERY, no part typed but for the list of the parts whose turn is ruled for later: this file walks every
// pack.json under public/assets/ that holds frames with a box, and every part.json under assets-src/.
// A FLASH FRAME THE DRAW CAN MAKE is told BY NAME AND BY MEASURE:
//   by name: `<part>/flash-<key>`, where flashFrom gives the plain frame `<part>/<key>` (not a layer of FLASH.stored)
//   and that plain frame stands beside it (in the same pack; among the frames of the same part.json);
//   by measure, in a pack: the flash frame's box is the plain frame's own (BOX: its px, its L, its anchor), as the
//   rule of flash.ts says of a made flash; a flash of another box (the mount's frost) is no plain frame's shape;
//   by measure, in assets-src: the rule of flash.ts (flashOf) on the plain frame's file gives the flash's file,
//   no byte off. A file this folder's reader does not read (png.ts) is counted as makeable: the test never passes
//   a frame it could not measure. A part of the list NOT_YET is counted by name alone, its pictures unread.
// THE CONTROL (not run by `npm test`): DUSK_FLASH_ROOT=<another checkout> walks that tree; on main aad6367d (11:12 PM
// MT, Dec 4) this file is red by the bodies' builder's 135 frames in assets-src/ and in the first land's pack.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { FLASH, flashFrom, flashOf } from '../../../src/world/bodies/flash';
import { readPng } from './png';

/** This file's own time limit (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of ms, at least 60,000 where a pack or pictures are read). No number of the game. */
const FLASH_OUT_LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: FLASH_OUT_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const TREE = process.env.DUSK_FLASH_ROOT ?? ROOT;

/**
 * NOT YET: the parts whose makeable flash frames still stand in a pack by the lead's word, each with its reason.
 * A part off this list that names one is a fault. PICK: a name that no longer holds one is NOT a fault here (a
 * red for a kept promise would stop the union); the round after takes such a name off.
 * EMPTY since Dec 6, 2026 (the mapper's row O1747: "the names that hold no makeable flash frame any more leave
 * NOT_YET"): the 19 names that stood here, the giants' painter's (ordered of it by the lead for T46, his mail of
 * Dec 4, 2026, 11:12 PM MT: land 1's Giant Battering Rammer, Giant Boar Raider, Giant Gargoyle Hound, Ironclad
 * Captain, Siege-Breaker Ogre, Battering Rammer and Houndmaster, and the three giants each of lands 2 to 5), each
 * named no makeable flash frame any more by this test's own NOTE (MEASURED on the joined pair of T53, Dec 6, 2026,
 * 10:30 AM MT: "NOT_YET names 19 parts; 19 of them need no listing any more"). Every part is read as any part now.
 * The list and its note stay for a part a later round may name.
 */
const NOT_YET: Readonly<Record<string, string>> = {};

/** What of a frame's box a made flash shares with its plain frame (flash.ts: "The frame's box, its size in L and its anchor are the plain frame's own"). */
const BOX = ['w', 'h', 'wL', 'hL', 'ax', 'ay'] as const;
type Boxed = Partial<Record<(typeof BOX)[number], number>>;
/** One part's flash frames in one place: those the draw can make, those it cannot (stored layers, another box or shape). */
interface FlashFound { at: string; part: string; makeable: string[]; kept: string[] }

const isFlash = (frame: string): boolean => frame.startsWith(FLASH.prefix);
const dirs = (path: string): string[] => (existsSync(path) ? readdirSync(path, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : []);

/**
 * What a tree lays for the two walks below to look at: its packs and its parts, by name.
 * ROW O3353 (the lead's pm308 (6) of Dec 12, 2026, 4:04 AM MT: "a test that finds nothing to look at says so and
 * fails"; his bod215 of 6:11 AM MT): on a tree that lays no pack.json and no part.json both walks found 0 parts and
 * their clauses passed.
 */
function toLookAt(root: string): { packs: string[]; parts: string[] } {
  const laid = (path: string): string => {
    if (!existsSync(path)) throw new Error(`NOT RUN FOR THE TREE: ${path} is not laid`);
    return path;
  };
  // the packs of the game by the list the packer keeps (src/world/sheets/packs.json), each with its pack.json laid
  const list = join(root, 'src/world/sheets/packs.json');
  const packs = (JSON.parse(readFileSync(laid(list), 'utf8')) as { packs: string[] }).packs;
  if (packs.length === 0) throw new Error(`NOT RUN FOR THE TREE: ${list} names no pack`);
  // the parts the source lays, by the name each part.json says (or its folder's), as walkSource reads them
  const source = new Set(dirs(join(root, 'assets-src')).filter((dir) => existsSync(join(root, 'assets-src', dir, 'part.json')))
    .map((dir) => (JSON.parse(readFileSync(join(root, 'assets-src', dir, 'part.json'), 'utf8')) as { part?: string }).part ?? dir));
  const parts: string[] = [];
  for (const pack of packs) {
    const said = JSON.parse(readFileSync(laid(join(root, 'public/assets', pack, 'pack.json')), 'utf8')) as { parts?: Record<string, unknown> };
    for (const part of Object.keys(said.parts ?? {}).sort()) {
      if (!source.has(part)) throw new Error(`NOT RUN FOR THE TREE: no part.json under ${join(root, 'assets-src')} is laid for the part ${part} of the pack ${pack}`);
      parts.push(part);
    }
  }
  if (parts.length === 0) throw new Error(`NOT RUN FOR THE TREE: the packs of ${list} name no part`);
  return { packs, parts };
}

/** Every pack under `<root>/public/assets/` whose frames have a box, part by part. */
function walkPacks(root: string): FlashFound[] {
  const found: FlashFound[] = [];
  for (const pack of dirs(join(root, 'public/assets'))) {
    const file = join(root, 'public/assets', pack, 'pack.json');
    if (!existsSync(file)) continue;
    const frames = (JSON.parse(readFileSync(file, 'utf8')) as { frames?: Record<string, Boxed> }).frames ?? {};
    const by = new Map<string, FlashFound>();
    for (const [name, box] of Object.entries(frames)) {
      const cut = name.indexOf('/');
      if (cut < 0 || !isFlash(name.slice(cut + 1)) || box.w === undefined) continue;
      const part = name.slice(0, cut);
      let f = by.get(part);
      if (!f) by.set(part, (f = { at: `public/assets/${pack}`, part, makeable: [], kept: [] }));
      const from = flashFrom(name), plain = from === null ? undefined : frames[from];
      (plain !== undefined && BOX.every((k) => plain[k] === box[k]) ? f.makeable : f.kept).push(name.slice(cut + 1));
    }
    found.push(...[...by.values()].sort((a, b) => a.part.localeCompare(b.part)));
  }
  return found;
}

/** Every part.json under `<root>/assets-src/`: the flash frames it names for a pack. */
function walkSource(root: string, notYet: Readonly<Record<string, string>> = NOT_YET): FlashFound[] {
  const found: FlashFound[] = [];
  for (const dir of dirs(join(root, 'assets-src'))) {
    const file = join(root, 'assets-src', dir, 'part.json');
    if (!existsSync(file)) continue;
    const said = JSON.parse(readFileSync(file, 'utf8')) as { part?: string; frames?: { name: string; file: string }[] };
    const frames = new Map((said.frames ?? []).map((f) => [f.name, f.file] as const));
    const part = said.part ?? dir;
    const f: FlashFound = { at: `assets-src/${dir}/part.json`, part, makeable: [], kept: [] };
    for (const [name, flashFile] of frames) {
      if (!isFlash(name)) continue;
      const from = flashFrom(`${part}/${name}`)?.slice(part.length + 1);
      const plainFile = from === undefined ? undefined : frames.get(from);
      let made = plainFile !== undefined;
      // a part not yet out is counted by name alone (its pictures are not read: the giants' are large and many)
      if (plainFile !== undefined && notYet[part] === undefined) {
        try {
          const plain = readPng(join(root, 'assets-src', dir, plainFile)), flash = readPng(join(root, 'assets-src', dir, flashFile));
          made = plain.width === flash.width && plain.height === flash.height && Buffer.compare(flashOf(plain.rgba), flash.rgba) === 0;
        } catch { made = true; }
      }
      (made ? f.makeable : f.kept).push(name);
    }
    if (f.makeable.length + f.kept.length > 0) found.push(f);
  }
  return found;
}

/** The names of a list that no longer hold a makeable flash frame: what the round after takes off NOT_YET. */
const listedNoMore = (listed: readonly string[], holds: ReadonlySet<string>): string[] => listed.filter((part) => !holds.has(part));
const faults = (found: readonly FlashFound[], notYet: Readonly<Record<string, string>> = NOT_YET): string[] => found.filter((f) => f.makeable.length > 0 && notYet[f.part] === undefined).map((f) => `${f.at}: ${f.part} names ${f.makeable.length} flash frames the draw can make (${f.makeable.slice(0, 3).join(', ')}, ...)`);
const line = (what: string, found: readonly FlashFound[]): string => `flash out: ${what}: ${found.length} parts with flash frames; makeable ${found.reduce((n, f) => n + f.makeable.length, 0)} (${found.filter((f) => f.makeable.length > 0).map((f) => `${f.part} ${f.makeable.length}`).join(', ') || 'none'}); kept ${found.reduce((n, f) => n + f.kept.length, 0)} (${found.filter((f) => f.kept.length > 0).map((f) => `${f.part} ${f.kept.length}`).join(', ') || 'none'})`;

describe('the flash frames the draw can make, by discovery', () => {
  const source = walkSource(TREE);

  it('the list of the parts not yet out gives each a reason', () => {
    for (const [part, why] of Object.entries(NOT_YET)) expect(why.trim().length, `${part}: no reason`).toBeGreaterThan(0);
  });

  it('no part.json under assets-src/ names for a pack a flash frame the draw can make, but for the parts not yet out', () => {
    expect(toLookAt(TREE).parts.length).toBeGreaterThan(0);
    console.info(line('assets-src/', source));
    expect(faults(source)).toEqual([]);
  });

  // THE LIST CANNOT HIDE A BODY FOR GOOD (the lead, Dec 5, 2026, 2:26 AM MT: "one line of the test that names a listed body
  // that no longer needs listing, as a NOTE, not a red"): a name of NOT_YET whose part.json names no makeable flash frame any
  // more (or which has no part.json) is said here by name, so that the round after takes it off the list.
  it('says, as a NOTE, each name of the list that no longer needs listing', () => {
    const holds = new Set(source.filter((f) => f.makeable.length > 0).map((f) => f.part));
    const done = listedNoMore(Object.keys(NOT_YET), holds);
    for (const part of done) console.info(`flash out: NOTE: ${part} stands on NOT_YET and names no makeable flash frame any more: take it off the list`);
    console.info(`flash out: NOT_YET names ${Object.keys(NOT_YET).length} parts; ${done.length} of them need no listing any more`);
    // the note's own rule, on a made case: a listed name that holds one is not said, one that holds none is
    expect(listedNoMore(['a', 'b'], new Set(['a']))).toEqual(['b']);
    expect(done.every((part) => NOT_YET[part] !== undefined && !holds.has(part))).toBe(true);
  });

  it('no pack under public/assets/ names a flash frame the draw can make, but for the parts not yet out', () => {
    expect(toLookAt(TREE).packs.length).toBeGreaterThan(0);
    const found = walkPacks(TREE);
    console.info(line('public/assets/', found));
    expect(faults(found)).toEqual([]);
  });

  it('the layers the draw cannot make (FLASH.stored) stay named for the pack by the parts that have them', () => {
    const layered = source.filter((f) => f.kept.some((n) => FLASH.stored.some((l) => n.startsWith(`${FLASH.prefix}${l}`))));
    expect(layered.length).toBeGreaterThan(0);
  });
});

describe('what a tree lays for the walks to look at (row O3353)', () => {
  /** A tree under the system's temp place, made and removed here: the files given, each with its words. */
  const tree = (files: Readonly<Record<string, string>>, ask: (root: string) => void): void => {
    const root = mkdtempSync(join(tmpdir(), 'dusk-flash-laid-'));
    try {
      for (const [path, words] of Object.entries(files)) {
        mkdirSync(join(root, path, '..'), { recursive: true });
        writeFileSync(join(root, path), words);
      }
      ask(root);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };
  const NAMED = 'src/world/sheets/packs.json';
  const WHOLE = {
    [NAMED]: JSON.stringify({ packs: ['p'] }),
    'public/assets/p/pack.json': JSON.stringify({ parts: { a: {} } }),
    'assets-src/a-dir/part.json': JSON.stringify({ part: 'a' }),
  };
  const without = (path: string): Record<string, string> => Object.fromEntries(Object.entries(WHOLE).filter(([p]) => p !== path));
  it('a tree that lays its named pack and that pack\'s part gives both by name', () => {
    tree(WHOLE, (root) => expect(toLookAt(root)).toEqual({ packs: ['p'], parts: ['a'] }));
  });
  it('a tree that lays nothing is NOT RUN FOR THE TREE', () => {
    tree({}, (root) => expect(() => toLookAt(root)).toThrow(`NOT RUN FOR THE TREE: ${join(root, NAMED)} is not laid`));
  });
  it('a tree whose named pack is not laid is NOT RUN FOR THE TREE', () => {
    tree(without('public/assets/p/pack.json'), (root) => expect(() => toLookAt(root)).toThrow(`NOT RUN FOR THE TREE: ${join(root, 'public/assets/p/pack.json')} is not laid`));
  });
  it('a tree that lays no part.json for a packed part is NOT RUN FOR THE TREE', () => {
    tree(without('assets-src/a-dir/part.json'), (root) => expect(() => toLookAt(root)).toThrow(`NOT RUN FOR THE TREE: no part.json under ${join(root, 'assets-src')} is laid for the part a of the pack p`));
  });
  it('a tree whose list names no pack is NOT RUN FOR THE TREE', () => {
    tree({ ...WHOLE, [NAMED]: JSON.stringify({ packs: [] }) }, (root) => expect(() => toLookAt(root)).toThrow(`NOT RUN FOR THE TREE: ${join(root, NAMED)} names no pack`));
  });
});

// THE TEST BITES: a tree made here, in the machine's folder for such, with the fault in it.
describe('the walk on a tree with a makeable flash frame in it', () => {
  const crc = (buf: Buffer): number => {
    let c = ~0;
    for (const b of buf) {
      c ^= b;
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    return ~c >>> 0;
  };
  const chunk = (kind: string, body: Buffer): Buffer => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(body.length, 0);
    head.write(kind, 4, 'latin1');
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE(crc(Buffer.concat([head.subarray(4), body])), 0);
    return Buffer.concat([head, body, tail]);
  };
  /** A PNG of one row of pixels, each [red, green, blue, clearness]. */
  const png = (pixels: readonly (readonly [number, number, number, number])[]): Buffer => {
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(pixels.length, 0);
    ihdr.writeUInt32BE(1, 4);
    ihdr[8] = 8;
    ihdr[9] = 6;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.from([0, ...pixels.flat()]))), chunk('IEND', Buffer.alloc(0))]);
  };
  const FULL = 0xff;

  it('names the flash that is its plain frame\'s shape, and passes a stored layer, a flash of another shape or box, and a part not yet out', () => {
    const root = mkdtempSync(join(tmpdir(), 'dusk-flash-out-'));
    try {
      const put = (path: string, data: Buffer | string): void => {
        mkdirSync(join(root, path, '..'), { recursive: true });
        writeFileSync(join(root, path), data);
      };
      const key = png([[90, 60, 40, FULL], [9, 9, 9, 40], [0, 0, 0, 0]]);
      const shape = png([[FULL, FULL, FULL, FULL], [FULL, FULL, FULL, 40], [0, 0, 0, 0]]);
      const wider = png([[FULL, FULL, FULL, FULL], [FULL, FULL, FULL, FULL], [FULL, FULL, FULL, 9]]);
      const frames = (names: readonly string[]) => names.map((name) => ({ name, file: `${name}.png` }));
      // a part with a makeable flash, a stored layer's flash and a flash that is another shape than its plain frame
      put('assets-src/in/part.json', JSON.stringify({ part: 'in', frames: frames(['move-1', `${FLASH.prefix}move-1`, 'head-move-1', `${FLASH.prefix}head-move-1`, 'frost-1', `${FLASH.prefix}frost-1`]) }));
      for (const n of ['move-1', 'head-move-1', 'frost-1']) put(`assets-src/in/${n}.png`, key);
      put(`assets-src/in/${FLASH.prefix}move-1.png`, shape);
      put(`assets-src/in/${FLASH.prefix}head-move-1.png`, shape);
      put(`assets-src/in/${FLASH.prefix}frost-1.png`, wider);
      // a part whose flash stands in its folder and is named for no pack
      put('assets-src/out/part.json', JSON.stringify({ part: 'out', frames: frames(['move-1']) }));
      put(`assets-src/out/${FLASH.prefix}move-1.png`, shape);
      // a part not yet out
      // (a made list of one: the game's own list is empty today)
      const later = 'later', listed = { [later]: 'a made case: a part not yet out' };
      put(`assets-src/${later}/part.json`, JSON.stringify({ part: later, frames: frames(['move-1', `${FLASH.prefix}move-1`]) }));
      put(`assets-src/${later}/move-1.png`, key);
      put(`assets-src/${later}/${FLASH.prefix}move-1.png`, shape);
      const box = { sheet: 0, x: 0, y: 0, w: 3, h: 1, wL: 1, hL: 1, ax: 0.5, ay: 1 };
      put('public/assets/p/pack.json', JSON.stringify({ frames: {
        'in/move-1': box, [`in/${FLASH.prefix}move-1`]: { ...box, x: 3 }, 'in/head-move-1': box, [`in/${FLASH.prefix}head-move-1`]: box,
        'in/frost-1': box, [`in/${FLASH.prefix}frost-1`]: { ...box, ax: 0.6 }, 'out/move-1': box, [`${later}/move-1`]: box, [`${later}/${FLASH.prefix}move-1`]: box,
      } }));
      put('public/assets/whole/pack.json', JSON.stringify({ frames: { [`in/${FLASH.prefix}whole`]: { sheet: 0 } } }));

      const source = walkSource(root, listed);
      expect(source.map((f) => [f.part, f.makeable, f.kept])).toEqual([
        [later, [`${FLASH.prefix}move-1`], []],
        ['in', [`${FLASH.prefix}move-1`], [`${FLASH.prefix}head-move-1`, `${FLASH.prefix}frost-1`]],
      ].sort((a, b) => (a[0] as string).localeCompare(b[0] as string)));
      expect(faults(source, listed)).toHaveLength(1);
      expect(faults(source, listed)[0]).toContain('assets-src/in/part.json');
      // and without the list the part not yet out is a fault too
      expect(faults(source, {})).toHaveLength(2);

      const packs = walkPacks(root);
      expect(packs.map((f) => [f.at, f.part, f.makeable, f.kept])).toEqual([
        ['public/assets/p', later, [`${FLASH.prefix}move-1`], []],
        ['public/assets/p', 'in', [`${FLASH.prefix}move-1`], [`${FLASH.prefix}head-move-1`, `${FLASH.prefix}frost-1`]],
      ].sort((a, b) => (a[1] as string).localeCompare(b[1] as string)));
      expect(faults(packs, listed)).toHaveLength(1);
      expect(faults(packs, listed)[0]).toContain('public/assets/p: in');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  // THE HEADER'S WORD, ON A MADE CASE: "A file this folder's reader does not read (png.ts) is counted as makeable: the
  // test never passes a frame it could not measure." The flash's file here is no picture at all, so the reader throws.
  it('counts as makeable a flash whose file the reader does not read: no frame it could not measure is passed', () => {
    const root = mkdtempSync(join(tmpdir(), 'dusk-flash-unread-'));
    try {
      const flash = `${FLASH.prefix}move-1`;
      mkdirSync(join(root, 'assets-src/unread'), { recursive: true });
      writeFileSync(join(root, 'assets-src/unread/part.json'), JSON.stringify({ part: 'unread', frames: [{ name: 'move-1', file: 'move-1.png' }, { name: flash, file: `${flash}.png` }] }));
      writeFileSync(join(root, 'assets-src/unread/move-1.png'), png([[90, 60, 40, FULL]]));
      writeFileSync(join(root, `assets-src/unread/${flash}.png`), 'no picture');
      expect(walkSource(root, {}).map((f) => [f.part, f.makeable, f.kept])).toEqual([['unread', [flash], []]]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
