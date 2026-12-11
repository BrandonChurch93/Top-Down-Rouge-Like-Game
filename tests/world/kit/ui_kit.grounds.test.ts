// KIT 140, O2803 (the keeper's row; the sample mapper's measure 5adf8841, tests/lands/look/land-pictures-elsewhere-
// px.test.ts: in the Bestiary, the Land rules, the Land view, Mount won and the World Map no file of a land's
// painting is laid; the lead's word of Dec 10, 2026, 1:42 and 1:57 PM MT, kt50 and kt51: "YES, cut the grounds as
// working pictures, none over the setting, the px inside it your pick, not called finished before the look sample
// is approved; the laying is the app builders under O2803"; his kt52 of 2:15 PM MT on the pick: "QUESTION 2: YES
// as a working pick"): THE GROUNDS, the painting of each land the menus' pack does not hold, for the screens that
// lay it large.
//
// TWO KINDS, both made by assets-src/ui-kit/grounds/make.py from the byte copies of the approved key pictures, both
// FILES OF THE FOLDER assets-src/ui-kit/grounds/ AND NO ROW OF THE KIT YET (nothing of them is in the pack):
//   THE MAP'S COPY, `map.<the land's code>.webp`: the World Map stands all the lands at once (a realm's ground
//     each), and the pictures of the menus are loaded together while the menus stand (src/app/doorways/
//     picture-memory.mjs). So the copy is the take reduced once to the largest draw of a realm's ground in the
//     carried files of ONE family, the one named below; a window of another family draws it enlarged (NOT HELD
//     here, NOT CURED). WHY NO ROW: built into the pack and marked `menus`, the seven lift the ledger's peak over
//     its danger line (MEASURED on 1a6cd880 with them in, `node src/app/doorways/picture-memory.mjs --check`:
//     "FAIL the peak, 309.6 MB ... stands at or over the danger line of 300 MB"; this file's first shape, the red
//     of 1f18fe5e, asked the rows, before that measure). The row waits on the ledger's rule for the menus' side
//     (the prober's mail of Dec 10, 2026, 2:30 PM MT, his way (i); the lead's to rule).
//   THE WHOLE, `ground.<the land's code>.webp`: the take at its own size, no side over the setting. One whole is
//     1672 by 941; seven loaded together with the menus do not fit, and no hold loads one land's picture alone
//     (the holds are run, over and menus). The row waits on a word `land` on a pack's row, asked of the lead for
//     kit/REQUESTS.md on Dec 10, 2026, 2:16 PM MT.
//   The two last tests of this file are the two rows' EXPECTED FAILS: each fails for its own reason, the row that
//   is not there, and turns in the rev that brings its rows into the pack.
//
// HELD HERE: the folder holds, of every land the menus' pack does not hold, the map's copy (the approved key
// picture whole from a byte copy held to references/approved/MANIFEST.sha256, as large as the largest draw of a
// realm's ground in the named family's carried files and no larger) and the whole (the same take at its own
// size, no side over the setting); the record says of each the bytes of its file and of the picture loaded, and
// the sums; the folder holds what its script writes and nothing else. No code, size or name of a land is typed:
// the lands are the data's, the sizes are read from the pictures, the carried files, the window rule and the
// data's setting.
// NOT HELD HERE: that a file is what the script makes of its take NOW (python3 with Pillow: `python3
// assets-src/ui-kit/grounds/make.py --check`, in assets-src/ui-kit/join/checks.sh); A LOOK (nobody has judged a
// copy in its place; none is finished before the look sample is approved); THE LAYING (the app builder's, O2803);
// and the sums of picture memory, which the keeper's ledger holds.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, ROOT, SIDE_MOST, SRC, build, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { CHANNELS } from '../../../src/app/doorways/picture-memory.mjs';
import { levels } from '../../../src/data/index';
import { readSheets } from '../../../src/ui/menu-pictures';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';

type Row = { file: string; size: [number, number]; kind: string; status?: string; hold?: string; bound?: string; take?: string; take_from?: string; take_sha256?: string; awaited_by?: string[]; asked_by?: string[]; copy_of?: string; land?: string };
type Element = { name?: string; picture?: string; crop?: number[]; box?: number[]; children?: Element[] };
type Made = { take: string; take_from: string; take_sha256: string; take_size: [number, number]; size: [number, number]; bytes: number; loaded_bytes: number; sha256: string };
type Kind = { bytes: number; loaded_bytes: number; lands: Record<string, Made> };
type Record_ = { map: Kind & { family: string }; whole: Kind & { side_most: number } };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the built kit, the carried files or a picture's head. */
const READS_MS = 60_000;

/** The folder of the grounds and its record, written by its script. */
const DIR = 'grounds';
const RECORD = 'grounds.json';
const SCRIPT = 'make.py';
/** The heads of the two kinds' names: the World Map's copy, and the whole. A file of the folder is the head, the land's code and `.webp`; a row, when it comes, the head and the code. */
const MAP = 'map.';
const WHOLE = 'ground.';
/** The head of the row of a land's picture in the menus' pack (src/ui/menu-pictures.ts `WHOLE_ROW`). */
const PACKED = 'picture.';
const SHIPS_AS = '.webp';
/**
 * THE FAMILY WHOSE DRAW SIZES THE MAP'S COPY. PICK, the lead's yes (kt52, Dec 10, 2026, 2:15 PM MT, on the pick
 * "for the World Map a second copy at [the computer's largest draw] on every window until the prober says ...
 * eight whole fit"): the family that draws a realm's ground smallest, so that the lands the map stands together
 * fit beside the menus' other pictures.
 */
const FAMILY: Family = 'computer';
/** The approved pictures' folder and its list of hashes. */
const APPROVED = 'references/approved/';
const MANIFEST = 'references/approved/MANIFEST.sha256';
/** The menus' pack. */
const MENUS_PACK = 'public/assets/pictures/pack.json';
/**
 * A realm's ground, by the name the carried files of the World Map give it (READ on the files: "realm ground LA8
 * (STAND-IN: the land's painting)"), and the planning's cache a carried file names a picture in (src/ui/
 * menu-pictures.ts `COMPOSED_AT`).
 */
const REALM = /^realm ground /;
const CACHE = 'art/cache/';

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; faults: string[] };
const parts = made.register.parts;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, { take?: string; take_from?: string } | undefined> }).rows;
const sheets = readSheets(JSON.parse(readFileSync(join(ROOT, MENUS_PACK), 'utf8')));
const dir = join(ROOT, SRC, DIR);
const said = (): Record_ => (existsSync(join(dir, RECORD)) ? JSON.parse(readFileSync(join(dir, RECORD), 'utf8')) : { map: { family: '', bytes: 0, loaded_bytes: 0, lands: {} }, whole: { side_most: 0, bytes: 0, loaded_bytes: 0, lands: {} } }) as Record_;

/** The lands of the data whose picture the menus' pack does not hold: the kit's to hold. */
const codes = levels.map((l) => l.code).filter((code): code is string => typeof code === 'string');
const owed = codes.filter((code) => !sheets.some((s) => s.name === `${PACKED}${code}`));

/** Every place of a realm's ground in the carried files: the screen, the file, its family, the node, and the px of the family's judged window to a unit of the file. Read once. */
const places: [string, string, Family, Element, number][] = [];
for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
  for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
    const laidOut = JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')) as { shape?: Family; elements?: Element[] };
    if (laidOut.shape === undefined) continue;
    const by = referenceSize(laidOut.shape).pxPerPt;
    const walk = (e: Element): void => {
      if (typeof e.name === 'string' && REALM.test(e.name) && typeof e.picture === 'string' && e.picture.startsWith(CACHE) && e.crop === undefined) places.push([d.name, f, laidOut.shape!, e, by]);
      for (const c of e.children ?? []) walk(c);
    };
    for (const e of laidOut.elements ?? []) walk(e);
  }
}
const sizing = places.filter(([, , family]) => family === FAMILY);
/** The places of a box's width and height. */
const WIDTH = 2;
const HEIGHT = 3;
/** The share a place draws a picture of a size by, where the picture covers its box (research/round7/compose/SCHEMA.md l.95: "`cover` (default: fills the box, keeps its shape, crops)"). */
const shareOf = ([w, h]: [number, number], e: Element, by: number): number => Math.max((e.box![WIDTH]! * by) / w, (e.box![HEIGHT]! * by) / h);
/** The size of the map's copy of a take: the take at the largest share a place of the named family draws it by, rounded up to a whole row; the take's own size where a place draws it larger: none is enlarged. */
function copySize([w, h]: [number, number]): [number, number] {
  const share = Math.max(...sizing.map(([, , , e, by]) => shareOf([w, h], e, by)));
  if (!(share < 1)) return [w, h];
  const rows = Math.ceil(h * share);
  return [Math.round((w * rows) / h), rows];
}
const approved = (): Map<string, string> => new Map(readFileSync(join(ROOT, MANIFEST), 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => { const at = l.indexOf(' '); return [l.slice(at).trim().replace(/^\*/, ''), l.slice(0, at)] as [string, string]; }));

/** A land's file of a kind, held to its take: the approved picture of the land byte for byte, the one the card's copy of the land is bound to (KIT 134). The take's size is answered. */
function held(name: string, code: string, land: Made | undefined, hashes: Map<string, string>): [number, number] {
  expect(land, name).toBeDefined();
  expect([land!.take, land!.take_from], name).toEqual([binds[`${PACKED}${code}`]?.take, binds[`${PACKED}${code}`]?.take_from]);
  expect(land!.take_from, name).toBe(`${APPROVED}${basename(land!.take)}`);
  expect(basename(land!.take), name).toContain(` ${code} `);
  const take = readFileSync(join(ROOT, SRC, land!.take));
  expect(sha(take), name).toBe(land!.take_sha256);
  expect(hashes.get(basename(land!.take)), name).toBe(land!.take_sha256);
  const own = sizeOf(take, land!.take) as [number, number];
  expect(land!.take_size, name).toEqual(own);
  // The file as it lies in the folder is what the record says: its size, its bytes, its hash, and the bytes of the picture loaded.
  const file = readFileSync(join(dir, name));
  expect(sizeOf(file, name), name).toEqual(land!.size);
  expect([land!.bytes, land!.sha256], name).toEqual([file.length, sha(file)]);
  expect(land!.loaded_bytes, name).toBe(land!.size[0] * land!.size[1] * CHANNELS.length);
  expect(Math.max(...land!.size), name).toBeLessThanOrEqual(SIDE_MOST);
  return own;
}
const sum = (lands: Record<string, Made>, key: 'bytes' | 'loaded_bytes'): number => Object.values(lands).reduce((n, land) => n + land[key], 0);

describe('the grounds: the painting of each land the menus\' pack does not hold, for the screens that lay it large (O2803)', { timeout: READS_MS }, () => {
  it('holds in the folder a copy of each for the World Map: the approved key picture whole, as large as the largest draw of a realm\'s ground in the named family and no larger', () => {
    expect(made.faults).toEqual([]);
    expect(owed.length).toBeGreaterThan(0);
    expect(owed.length).toBeLessThan(codes.length);
    expect(sizing.length).toBeGreaterThan(0);
    const hashes = approved();
    const { map } = said();
    expect(map.family).toBe(FAMILY);
    for (const code of owed) {
      const name = `${MAP}${code}${SHIPS_AS}`;
      const land = map.lands[name];
      const own = held(name, code, land, hashes);
      expect(land!.size, name).toEqual(copySize(own));
      expect(land!.size[0], name).toBeLessThanOrEqual(own[0]);
      expect(land!.size[1], name).toBeLessThanOrEqual(own[1]);
      // No place of the named family draws the copy larger than it is (a copy of the take's own size is the most there is).
      if (land!.size[0] < own[0]) for (const [, file, , e, by] of sizing) expect(shareOf(land!.size, e, by), `${name}: ${file}`).toBeLessThanOrEqual(1);
    }
    expect([map.bytes, map.loaded_bytes]).toEqual([sum(map.lands, 'bytes'), sum(map.lands, 'loaded_bytes')]);
  });

  it('holds in the folder the whole of each: the approved key picture at its own size, no side over the setting', () => {
    const hashes = approved();
    const { whole } = said();
    expect(whole.side_most).toBe(SIDE_MOST);
    for (const code of owed) {
      const name = `${WHOLE}${code}${SHIPS_AS}`;
      const land = whole.lands[name];
      const own = held(name, code, land, hashes);
      // The take's own size where no side is over the setting; else the take reduced until its longer side is the setting.
      const by = Math.min(1, SIDE_MOST / Math.max(...own));
      expect(land!.size, name).toEqual([Math.round(own[0] * by), Math.round(own[1] * by)]);
    }
    expect([whole.bytes, whole.loaded_bytes]).toEqual([sum(whole.lands, 'bytes'), sum(whole.lands, 'loaded_bytes')]);
  });

  it('holds in the folder what the script writes and nothing else', () => {
    const files = owed.flatMap((code) => [`${MAP}${code}${SHIPS_AS}`, `${WHOLE}${code}${SHIPS_AS}`]);
    expect(existsSync(dir) ? readdirSync(dir).sort() : []).toEqual([RECORD, SCRIPT, ...files].sort());
    expect(Object.keys(said().map.lands).sort()).toEqual(owed.map((code) => `${MAP}${code}${SHIPS_AS}`).sort());
    expect(Object.keys(said().whole.lands).sort()).toEqual(owed.map((code) => `${WHOLE}${code}${SHIPS_AS}`).sort());
  });

  // THE ROW `map.<code>`, EXPECTED FAIL: marked `menus`, the seven copies lift the ledger of picture memory over its
  // danger line (MEASURED, see the head). It waits on the ledger's rule for the menus' side (the prober's mail of Dec
  // 10, 2026, 2:30 PM MT; the lead's to rule). It fails for its own reason, the row that is not there.
  it.fails('ships the World Map\'s copy of each land as a row `map.<code>` held with the menus: WAITS on the rule of picture memory for the menus\' side (the seven lift the ledger over its danger line)', () => {
    expect(owed.length).toBeGreaterThan(0);
    for (const code of owed) {
      const row = parts[`${MAP}${code}`];
      expect(row, `${MAP}${code}: no row of the register`).toBeDefined();
      expect(row!.hold, `${MAP}${code}`).toBe('menus');
    }
  });

  // THE ROW `ground.<code>`, EXPECTED FAIL (asked of the lead for kit/REQUESTS.md, Dec 10, 2026, 2:16 PM MT: "a word
  // `land` on a pack's row, read as `window` is read: the loader loads such a row only while that land is the one
  // the standing screen shows ... and the ledger counts of the rows that carry the word those of ONE land alone").
  // It fails for its own reason, the row that is not there, and turns in the rev that brings the wholes into the pack.
  it.fails('ships the whole of each land as a row `ground.<code>` that carries its land\'s word, loaded one land at a time: WAITS on the word `land` of a pack\'s row (kit/REQUESTS.md)', () => {
    expect(owed.length).toBeGreaterThan(0);
    for (const code of owed) {
      const row = parts[`${WHOLE}${code}`];
      expect(row, `${WHOLE}${code}: no row of the register`).toBeDefined();
      expect(row!.land, `${WHOLE}${code}`).toBe(code);
    }
  });
});
