// THE DARK EDGE ALONE, HELD BY DISCOVERY (the lead's order of Dec 4, 2026, 10:32 PM MT, on Brandon's word of
// 10:16 PM MST: "please prioritize regenerating all the enemies and the player with a black outline instead of
// white"; the lead: "every body from here on must be held to it by a test and not by an eye").
// "It walks every part under assets-src that has baked outline frames (the edge frames) and every pack frame named
// edge-*, and is red if (a) at edge_ivory_strength 0 any opaque pixel of an outline frame is paler than luminance
// 96 of 255, or (b) a part has cut keys and no baked outline frames, unless the part stands on a short named list
// of parts that carry none on purpose, each with its reason."
// No part is typed here: outline-walk.ts finds them. The strength is the data's, read by name. The typed list of
// five in pale-line.test.ts STAYS (a PICK): it holds the strength both ways (above 0 the pale line stands in
// every frame) for the five whose baking script is this folder's, which this guard does not say.
// A PICK beyond the order's letter, marked: (a) is held for every LAID pixel, opaque or faint (OutlineFrame
// .paleLaid), since a faint pale line round a body is a pale line; the opaque count is the lead's and is carried in
// the record's line. To undo: `paleLaid` read `pale` in the two expectations below.
// THE CONTROL (not run by `npm test`): DUSK_OUTLINE_ROOT=<another checkout> walks that tree's pictures against this
// tree's strength; on the pictures of main d45fe8dc (7:24 PM MT, Dec 4) this file is red.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { OPAQUE_OVER, PALE_FROM, sheetReader, sumOf, walkPacks, walkSource, type OutlineFrame } from './outline-walk';

/** This file's own time limit (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of ms, at least 60,000 where pictures are decoded): it decodes every outline frame and the packs' sheets. No number of the game. */
const OUTLINE_GUARD_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: OUTLINE_GUARD_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const PICTURES = process.env.DUSK_OUTLINE_ROOT ?? ROOT;
const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, { value: unknown } | undefined>;
const strength = Number(settings['edge_ivory_strength']?.value);

/**
 * THE SHORT NAMED LIST (the order's (b)): a part that holds cut keys and carries no baked outline frames ON
 * PURPOSE, with its reason.
 * A NAME WHOSE PART IS NOT IN THE TREE is neither red nor silent: the check PRINTS it (the lead's condition of
 * Dec 5, 2026, 9:15 AM MT), so that a stale name is seen by whoever reads the run. A named part that stands in
 * the tree must be bare, as before.
 */
const NONE_ON_PURPOSE: Readonly<Record<string, string>> = {
  // Castellan Vane's pike wall (the knight's painter's part; the sheets' builder's ask of Dec 5, 2026, 9:12 AM MT,
  // its painter's yes of 9:16 AM MT, the lead's of 9:15 AM MT): kind `solid`, look `la1_castellan_vane_pikes`.
  'body-la1-castellan-vane-pikes': 'a wall of pikes the floors\' builder lays (the scene\'s item solid, a barrier) and no body: no outline is baked on it, by its painter\'s choice',
};

const faults = (frames: readonly OutlineFrame[]): string[] => frames.filter((f) => f.unread !== undefined || f.paleLaid > 0 || f.laid === 0).map((f) => (f.unread !== undefined ? `${f.at}: not read (${f.unread})` : f.laid === 0 ? `${f.at}: no outline laid` : `${f.at}: ${f.paleLaid} pale px (${f.pale} opaque)`));
const line = (what: string, s: ReturnType<typeof sumOf>): string => `outline guard: ${what}: ${s.parts} parts, ${s.frames} outline frames, ${s.laid} px laid, ${s.opaque} opaque, pale ${s.pale} opaque and ${s.paleLaid} laid, in ${s.framesWithPale} frames`;

describe('the strength the guard reads', () => {
  it('is a number of the data, 0 to 1', () => {
    expect(Number.isFinite(strength)).toBe(true);
    expect(strength).toBeGreaterThanOrEqual(0);
    expect(strength).toBeLessThanOrEqual(1);
  });
});

describe('every baked outline frame of assets-src/, by discovery', () => {
  const parts = walkSource(PICTURES);
  const baked = parts.filter((p) => p.frames.length > 0);

  it('finds parts, and every outline frame it finds is read and lays an outline', () => {
    expect(baked.length).toBeGreaterThan(0);
    const unread = baked.flatMap((p) => p.frames).filter((f) => f.unread !== undefined || f.laid === 0);
    expect(faults(unread)).toEqual([]);
    console.info(line(`assets-src/ (${baked.map((p) => `${p.part} ${p.frames.length}`).join(', ')})`, sumOf(baked)));
  });

  it('(a) at the strength 0 no laid pixel of any outline frame is pale', () => {
    if (strength !== 0) return; // the data asks for the pale line: pale-line.test.ts holds that side
    expect(faults(baked.flatMap((p) => p.frames))).toEqual([]);
  });

  it('(b) no part holds cut keys without baked outline frames, but for the named list', () => {
    const bare = parts.filter((p) => p.keys > 0 && p.frames.length === 0).map((p) => p.part);
    expect(bare.filter((p) => NONE_ON_PURPOSE[p] === undefined)).toEqual([]);
    // the list holds no part that is not bare, and no empty reason
    for (const [part, why] of Object.entries(NONE_ON_PURPOSE)) {
      expect(why.trim().length, `${part}: no reason`).toBeGreaterThan(0);
      if (!parts.some((p) => p.part === part)) {
        console.info(`outline guard: NAMED AND NOT IN THE TREE: ${part} stands on the list of parts without an outline on purpose, and assets-src/ holds no such part (${why})`);
        continue;
      }
      expect(bare, `${part} is on the list and carries outline frames`).toContain(part);
    }
  });
});

describe('every pack frame named edge-*, by discovery', () => {
  const reader = sheetReader();

  it.skipIf(!reader.ok)('(a) at the strength 0 no laid pixel of any outline frame of a pack is pale; (b) a part of cut keys in a pack has its outline frames there, or the pack says its outline is in its keys and it has none', () => {
    const parts = walkPacks(PICTURES);
    const withFrames = parts.filter((p) => p.frames.length > 0);
    expect(withFrames.length).toBeGreaterThan(0);
    console.info(line(`public/assets/ (${withFrames.map((p) => `${p.pack} ${p.part} ${p.frames.length}`).join(', ')})`, sumOf(withFrames)));
    const all = withFrames.flatMap((p) => p.frames);
    expect(faults(all.filter((f) => f.unread !== undefined || f.laid === 0))).toEqual([]);
    if (strength === 0) expect(faults(all)).toEqual([]);
    expect(parts.filter((p) => p.keyed && p.frames.length === 0 && !p.edgeInKeys && NONE_ON_PURPOSE[p.part] === undefined).map((p) => `${p.pack}: ${p.part}`)).toEqual([]);
    // THE BAKED EDGE: a part whose pack says the word has no outline frame there, its source says the same word,
    // and its edge/ files stand in assets-src/ (walked above; baked.test.ts holds each baked key to them)
    const inKeys = parts.filter((p) => p.edgeInKeys);
    expect(inKeys.filter((p) => p.frames.length > 0).map((p) => `${p.pack}: ${p.part}`)).toEqual([]);
    const source = walkSource(PICTURES);
    for (const p of inKeys) {
      const word = (JSON.parse(readFileSync(join(PICTURES, 'assets-src', p.part, 'part.json'), 'utf8')) as { edge?: string }).edge;
      expect(`${p.part} ${word}`).toBe(`${p.part} baked`);
      expect(source.find((s) => s.part === p.part)?.frames.length ?? 0, `${p.part}: no edge/ file at the source`).toBeGreaterThan(0);
    }
    if (inKeys.length) console.info(`outline guard: the outline in the keys (edge: baked): ${inKeys.map((p) => `${p.pack} ${p.part}`).join(', ')}`);
  });
});

// THE GUARD BITES: a tree made here, in the machine's folder for such, with the two faults in it.
describe('the walk on a tree with the faults in it', () => {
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
  const DARK = [20, 21, 22] as const;
  const PALE = [231, 230, 225] as const;

  it('names a part of cut keys with no outline frames, a pale opaque pixel, a faint pale pixel, and passes a dark frame', () => {
    const root = mkdtempSync(join(tmpdir(), 'dusk-outline-guard-'));
    try {
      const put = (path: string, data: Buffer | string): void => {
        mkdirSync(join(root, path, '..'), { recursive: true });
        writeFileSync(join(root, path), data);
      };
      put('assets-src/bare/keys/move-1.png', png([[...DARK, 255]]));
      put('assets-src/dark/keys/move-1.png', png([[90, 60, 40, 255]]));
      put('assets-src/dark/edge/move-1.png', png([[...DARK, 255], [...DARK, 40], [0, 0, 0, 0]]));
      put('assets-src/pale/keys/move-1.png', png([[90, 60, 40, 255]]));
      put('assets-src/pale/edge/move-1.png', png([[...DARK, 255], [...PALE, 255]]));
      put('assets-src/faint/part.json', JSON.stringify({ frames: [{ name: 'edge-move-1', file: 'baked/move-1.png' }, { name: 'rim-move-1', file: 'rim/move-1.png' }] }));
      put('assets-src/faint/baked/move-1.png', png([[...DARK, 255], [...PALE, OPAQUE_OVER]]));
      put('assets-src/faint/rim/move-1.png', png([[...PALE, 255]]));
      put('assets-src/no-body/pieces/a.png', png([[...PALE, 255]]));
      // a pack of one PNG sheet: a keyed part with a pale outline frame, and a keyed part with none
      put('public/assets/p/sheet.png', png([[...DARK, 255], [...PALE, 255], [90, 60, 40, 255]]));
      put('public/assets/p/pack.json', JSON.stringify({ sheets: [{ file: 'sheet.png' }], parts: { pale: {}, bare: {}, 'no-body': {} }, frames: { 'pale/move-1': { sheet: 0, x: 2, y: 0, w: 1, h: 1 }, 'pale/edge-move-1': { sheet: 0, x: 0, y: 0, w: 2, h: 1 }, 'pale/rim-move-1': { sheet: 0, x: 1, y: 0, w: 1, h: 1 }, 'bare/move-1': { sheet: 0, x: 2, y: 0, w: 1, h: 1 }, 'no-body/a': { sheet: 0, x: 1, y: 0, w: 1, h: 1 } } }));

      const parts = walkSource(root);
      expect(parts.map((p) => p.part)).toEqual(['bare', 'dark', 'faint', 'pale']);
      const of = (name: string) => parts.find((p) => p.part === name)!;
      expect(of('bare').frames).toEqual([]);
      expect(of('bare').keys).toBe(1);
      expect(of('dark').frames.map((f) => [f.laid, f.opaque, f.pale, f.paleLaid])).toEqual([[2, 1, 0, 0]]);
      expect(of('pale').frames.map((f) => [f.laid, f.opaque, f.pale, f.paleLaid])).toEqual([[2, 2, 1, 1]]);
      // a pixel at the very clearness OPAQUE_OVER is not opaque and is laid: the lead's count passes it, the guard does not
      expect(of('faint').frames.map((f) => [f.at, f.laid, f.opaque, f.pale, f.paleLaid])).toEqual([['assets-src/faint/baked/move-1.png', 2, 1, 0, 1]]);
      expect(faults(parts.flatMap((p) => p.frames)).length).toBe(2);
      expect(faults(of('dark').frames)).toEqual([]);

      const packs = walkPacks(root);
      expect(packs.map((p) => [p.part, p.keyed, p.frames.length])).toEqual([['bare', true, 0], ['pale', true, 1]]);
      expect(packs[1]!.frames.map((f) => [f.at, f.laid, f.opaque, f.pale, f.paleLaid])).toEqual([['public/assets/p: pale/edge-move-1', 2, 2, 1, 1]]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('calls pale what stands at the luminance the order names and over, and dark what stands under it', () => {
    const root = mkdtempSync(join(tmpdir(), 'dusk-outline-guard-'));
    try {
      mkdirSync(join(root, 'assets-src/grey/edge'), { recursive: true });
      writeFileSync(join(root, 'assets-src/grey/edge/a.png'), png([[PALE_FROM, PALE_FROM, PALE_FROM, 255], [PALE_FROM - 1, PALE_FROM - 1, PALE_FROM - 1, 255]]));
      expect(walkSource(root)[0]!.frames.map((f) => [f.opaque, f.pale])).toEqual([[2, 1]]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
