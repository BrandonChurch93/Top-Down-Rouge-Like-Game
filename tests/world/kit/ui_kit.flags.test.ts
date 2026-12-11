// KIT 142, O1425 (the keeper's row; the lead's word of Dec 5, 2026, 3:56 AM MT: "the map's paintings (the realm
// painting with its road, the fog layer, the lord flags and the pole, the crown's ground) are the kit's builder's"):
// THE EIGHT LORD FLAGS OF THE WORLD MAP, a flag on its pole for each land of the data.
//
// WORKING PICTURES, NOT APPROVED, cut by assets-src/ui-kit/flags/make.py from ONE take (model `gpt_image_2_6_flare`,
// assets-src/ui-kit/RECIPE.md "KIT 142"); FILES OF THE FOLDER assets-src/ui-kit/flags/ AND NO ROW OF THE KIT: no
// carried file names them and no code of the page lays them (the carried files of the World Map name a cut of the
// composing's own picture on a pole drawn by code; their note: "STAND-IN, art owed (lord flags) ... painter order:
// lord flag LA<n> (...), a cut-out with a clear ground on its pole, the cloth 73 across or more"). The laying is the
// screens'.
//
// HELD HERE: the folder holds a piece for every land of the data and what its scripts are, and nothing else; every
// piece is the file its record says (size, bytes, hash), all of one size with the pole in one column, no two alike;
// the record names the take by the hash of the file that lies in the tree; the cloth of every piece is at least as
// wide in px as the widest box of a land's flag in any carried file is drawn in its family's judged window (so no
// carried file would draw a cloth laid as wide as its box larger than cut); no row of the kit and no file of the
// kit's pack is a flag's. No code, size or name of a land is typed: the lands are the data's, the sizes are read
// from the pictures, the carried files and the window rule.
// NOT HELD HERE: that a piece is what the script makes of the take NOW (python3 with Pillow and numpy: `python3
// assets-src/ui-kit/flags/make.py --check`, in assets-src/ui-kit/join/checks.sh); A LOOK (nobody has judged a flag
// in its place; Brandon has seen none); THE LAYING (the screens').
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, ROOT, SRC, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { levels } from '../../../src/data/index';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';

type Piece = { land: string; emblem: string; size: [number, number]; pole: [number, number, number]; cloth: [number, number, number, number]; cloth_across: number; sha256: string; bytes: number };
type Record_ = { take: string; take_sha256: string; model: string; status: string; size: [number, number]; pieces: Record<string, Piece> };
type Element = { name?: string; box?: number[]; children?: Element[] };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the folder's files, the carried files or a picture's head. */
const READS_MS = 60_000;

/** The folder of the flags, its record and its two scripts (the pieces' maker, and the maker of the sheet passed to the take). */
const DIR = 'flags';
const RECORD = 'flags.json';
const SCRIPTS = ['make.py', 'ref.py'];
/** A piece's name: the head, the land's code and the kind. */
const HEAD = 'flag.lord.';
const KIND = '.png';
/** A land's flag, by the name the carried files of the World Map give its box (READ on the files: "flag LA8"). */
const FLAG = /^flag (\S+)$/;
/** The kit's register and its pack's list. */
const REGISTER = 'kit.json';
const PACK = 'public/assets/ui/pack.json';
/** The place of a box's width. */
const WIDTH = 2;

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const dir = join(ROOT, SRC, DIR);
const said = (): Record_ => (existsSync(join(dir, RECORD)) ? JSON.parse(readFileSync(join(dir, RECORD), 'utf8')) : { take: '', take_sha256: '', model: '', status: '', size: [0, 0], pieces: {} }) as Record_;
/** The lands of the data, by their codes. */
const codes = levels.map((l) => l.code).filter((code): code is string => typeof code === 'string');
const names = codes.map((code) => `${HEAD}${code}${KIND}`);

/** The widest a land's flag's box is drawn in any carried file, in px of its family's judged window; and how many boxes were read. */
function widestDraw(): [number, number] {
  let widest = 0;
  let read = 0;
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
      const laidOut = JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')) as { shape?: Family; elements?: Element[] };
      if (laidOut.shape === undefined) continue;
      const by = referenceSize(laidOut.shape).pxPerPt;
      const walk = (e: Element): void => {
        const m = typeof e.name === 'string' ? FLAG.exec(e.name) : null;
        if (m !== null && codes.includes(m[1]!) && e.box !== undefined) {
          read += 1;
          widest = Math.max(widest, e.box[WIDTH]! * by);
        }
        for (const c of e.children ?? []) walk(c);
      };
      for (const e of laidOut.elements ?? []) walk(e);
    }
  }
  return [widest, read];
}

describe('the lord flags of the World Map: a flag on its pole for each land, working pictures of one take (O1425)', { timeout: READS_MS }, () => {
  it('holds in the folder a piece for every land of the data, its record and its scripts, and nothing else', () => {
    expect(codes.length).toBeGreaterThan(0);
    expect(existsSync(dir) ? readdirSync(dir).sort() : []).toEqual([RECORD, ...SCRIPTS, ...names].sort());
    expect(Object.keys(said().pieces).sort()).toEqual([...names].sort());
    for (const code of codes) expect(said().pieces[`${HEAD}${code}${KIND}`]?.land, code).toBe(code);
  });

  it('holds each piece as the file its record says, all of one size with the pole in one column, no two alike, of the take that lies in the tree', () => {
    const record = said();
    expect(record.status).toBe('not approved');
    expect(record.model).not.toBe('');
    expect(sha(readFileSync(join(ROOT, SRC, record.take)))).toBe(record.take_sha256);
    const hashes = new Set<string>();
    for (const name of names) {
      const piece = record.pieces[name];
      expect(piece, name).toBeDefined();
      const file = readFileSync(join(dir, name));
      expect(sizeOf(file, name), name).toEqual(piece!.size);
      expect(piece!.size, name).toEqual(record.size);
      expect([piece!.bytes, piece!.sha256], name).toEqual([file.length, sha(file)]);
      expect(piece!.pole[0], name).toBe(record.pieces[names[0]!]!.pole[0]);
      // The pole and the cloth lie inside the piece, the cloth right of the pole.
      expect(piece!.pole[1], name).toBeGreaterThanOrEqual(piece!.pole[0]);
      expect(piece!.pole[2], name).toBeLessThan(piece!.size[1]);
      expect(piece!.cloth[0], name).toBeGreaterThan(piece!.pole[1]);
      expect(piece!.cloth[0] + piece!.cloth[WIDTH], name).toBeLessThanOrEqual(piece!.size[0]);
      expect(piece!.emblem, name).not.toBe('');
      hashes.add(piece!.sha256);
    }
    expect(hashes.size).toBe(names.length);
    expect(new Set(names.map((name) => record.pieces[name]!.emblem)).size).toBe(names.length);
  });

  it('holds the cloth of every piece at least as wide as the widest box of a land\'s flag in any carried file is drawn', () => {
    const [widest, read] = widestDraw();
    expect(read).toBeGreaterThan(0);
    expect(widest).toBeGreaterThan(0);
    for (const name of names) expect(said().pieces[name]?.cloth_across, name).toBeGreaterThanOrEqual(widest);
  });

  it('holds no row of the kit and no file of the kit\'s pack as a flag\'s: no carried file names one and no code of the page lays one', () => {
    const rows = Object.keys((JSON.parse(readFileSync(join(ROOT, SRC, REGISTER), 'utf8')) as { rows: Record<string, unknown> }).rows);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.includes(HEAD))).toEqual([]);
    expect(readFileSync(join(ROOT, PACK), 'utf8').includes(HEAD)).toBe(false);
  });
});
