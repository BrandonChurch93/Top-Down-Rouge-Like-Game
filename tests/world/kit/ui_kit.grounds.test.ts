// KIT 140, O2803 (the keeper's row; the sample mapper's measure 5adf8841, tests/lands/look/land-pictures-elsewhere-
// px.test.ts: in the Bestiary, the Land rules, the Land view, Mount won and the World Map no file of a land's
// painting is laid; the lead's word of Dec 10, 2026, 1:42 and 1:57 PM MT, kt50 and kt51: "YES, cut the grounds as
// working pictures, none over the setting, the px inside it your pick, not called finished before the look sample
// is approved; the laying is the app builders under O2803"; his kt52 of 2:15 PM MT on the pick: "QUESTION 2: YES
// as a working pick"): THE GROUNDS, the painting of each land the menus' pack does not hold, for the screens that
// lay it large.
//
// TWO KINDS, both made by assets-src/ui-kit/grounds/make.py from the byte copies of the approved key pictures:
//   THE MAP'S COPY, a row of the kit `map.<the land's code>`: the World Map stands all the lands at once (a realm's
//     ground each), and the pictures of the menus are loaded together while the menus stand (src/app/doorways/
//     picture-memory.mjs). So the copy is the take reduced once to the largest draw of a realm's ground in the
//     carried files of ONE family, the one named below; a window of another family draws it enlarged (NOT HELD
//     here, NOT CURED: the lead's kt52, "they are not kept a day longer than that measure needs", the prober's
//     measure of eight whole in picture memory). A piece held with the menus, status not approved.
//   THE WHOLE, a file of the folder `ground.<the land's code>.webp` and NO ROW YET: the take at its own size, no
//     side over the setting. One whole is 1672 by 941; seven loaded together with the menus do not fit (the
//     ledger's own sums), and no hold loads one land's picture alone (the holds are run, over and menus). The row
//     waits on a word `land` on a pack's row, asked of the lead for kit/REQUESTS.md on Dec 10, 2026, 2:16 PM MT:
//     the last test of this file is that row's EXPECTED FAIL and turns when the word lands.
//
// HELD HERE: every land the menus' pack does not hold has its map copy, the approved key picture whole from a
// byte copy held to references/approved/MANIFEST.sha256, as large as the largest draw of a realm's ground in the
// named family's carried files and no larger, its file's path naming no land (the ledger counts a path that
// holds a land's code with that land); it is waited for by the screens whose carried files lay a realm's ground;
// the folder holds each land's whole at the take's own size, no side over the setting, and its record says the
// bytes of each file and of each picture loaded; the folder holds what its script writes and nothing else.
// No code, size or name of a land is typed: the lands are the data's, the sizes are read from the pictures, the
// carried files, the window rule and the data's setting.
// NOT HELD HERE: that a copy is what the script makes of its take NOW (python3 with Pillow: `python3
// assets-src/ui-kit/grounds/make.py --check`, in assets-src/ui-kit/join/checks.sh); A LOOK (nobody has judged a
// copy in its place; none is finished before the look sample is approved); THE LAYING (the app builder's, O2803:
// no code of the page names `map.<code>` yet, so no carried place draws one); and the sums of picture memory,
// which the keeper's ledger holds (`node src/app/doorways/picture-memory.mjs --check`).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAID_BY_CODE, LAYOUTS, ROOT, SIDE_MOST, SRC, build, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { CHANNELS, groupOf } from '../../../src/app/doorways/picture-memory.mjs';
import { levels } from '../../../src/data/index';
import { readSheets } from '../../../src/ui/menu-pictures';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';

type Row = { file: string; size: [number, number]; kind: string; status?: string; hold?: string; bound?: string; take?: string; take_from?: string; take_sha256?: string; awaited_by?: string[]; asked_by?: string[]; copy_of?: string; land?: string };
type Element = { name?: string; picture?: string; crop?: number[]; box?: number[]; children?: Element[] };
type Made = { take: string; take_from: string; take_sha256: string; take_size: [number, number]; size: [number, number]; bytes: number; loaded_bytes: number; sha256: string };
type Record_ = { map: { family: string; lands: Record<string, Made> }; whole: { lands: Record<string, Made> } };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the built kit, the carried files or a picture's head. */
const READS_MS = 60_000;

/** The folder of the grounds and its record, written by its script. */
const DIR = 'grounds';
const RECORD = 'grounds.json';
const SCRIPT = 'make.py';
/** The heads of the two kinds' names: the World Map's copy (a row), and the whole (a file of the folder, no row yet). */
const MAP = 'map.';
const WHOLE = 'ground.';
/** The head of the row of a land's picture in the menus' pack (src/ui/menu-pictures.ts `WHOLE_ROW`). */
const PACKED = 'picture.';
/** The kind of each, the hold of the menus' pictures, and the word of a copy nobody has judged in its place. */
const KIND = 'piece';
const HOLD = 'menus';
const STATUS = 'not approved';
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
/** The folder of the kit's pack under the site, as the ledger of picture memory reads a picture's path (from `public/`). */
const PACK_AT = 'assets/ui/';
/**
 * A realm's ground, by the name the carried files of the World Map give it (READ on the files: "realm ground LA8
 * (STAND-IN: the land's painting)"), and the planning's cache a carried file names a picture in (src/ui/
 * menu-pictures.ts `COMPOSED_AT`).
 */
const REALM = /^realm ground /;
const CACHE = 'art/cache/';

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const record = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, Row | undefined> }).rows;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, { piece?: string; take?: string; take_from?: string; status?: string } | undefined> }).rows;
const sheets = readSheets(JSON.parse(readFileSync(join(ROOT, MENUS_PACK), 'utf8')));
const laid = LAID_BY_CODE as Record<string, { screens: string[] } | undefined>;
const dir = join(ROOT, SRC, DIR);
const said = (): Record_ => (existsSync(join(dir, RECORD)) ? JSON.parse(readFileSync(join(dir, RECORD), 'utf8')) : { map: { family: '', lands: {} }, whole: { lands: {} } }) as Record_;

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
const waiting = [...new Set(places.map(([screen]) => screen))].sort();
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

describe('the grounds: the painting of each land the menus\' pack does not hold, for the screens that lay it large (O2803)', { timeout: READS_MS }, () => {
  it('ships a copy of each for the World Map: the approved key picture whole, as large as the largest draw of a realm\'s ground in the named family and no larger, a piece held with the menus, its file naming no land', () => {
    expect(made.faults).toEqual([]);
    expect(owed.length).toBeGreaterThan(0);
    expect(owed.length).toBeLessThan(codes.length);
    expect(sizing.length).toBeGreaterThan(0);
    const hashes = approved();
    const lands = said().map.lands;
    expect(said().map.family).toBe(FAMILY);
    for (const code of owed) {
      const name = `${MAP}${code}`;
      const row = parts[name];
      expect(row, name).toBeDefined();
      expect(row!.kind, name).toBe(KIND);
      expect(row!.status, name).toBe(STATUS);
      expect(row!.hold, name).toBe(HOLD);
      expect(row!.file.endsWith(SHIPS_AS), name).toBe(true);
      expect(typeof row!.bound, name).toBe('string');
      expect(row!.copy_of, name).toBeUndefined();
      // Its file's path names no land: the ledger of picture memory counts a picture with the land its path names
      // (src/app/doorways/picture-memory.mjs `groupOf`), and a picture of the menus is "never counted beside one".
      expect(groupOf(`${PACK_AT}${row!.file}`, codes, HOLD), `${name}: ${row!.file}`).toBe(HOLD);
      // The take: a file of the kit, the approved picture of this land byte for byte.
      const kept = record[name]!;
      expect(row!.take, name).toBe(kept.take);
      expect(kept.take_from, name).toBe(`${APPROVED}${basename(kept.take!)}`);
      expect(basename(kept.take!), name).toContain(` ${code} `);
      const take = readFileSync(join(ROOT, SRC, kept.take!));
      expect(sha(take), name).toBe(kept.take_sha256);
      expect(hashes.get(basename(kept.take!)), name).toBe(kept.take_sha256);
      // The copy: the script's file as it lies in the folder, of the size the largest draw of the named family asks, the take's shape kept.
      const piece = `${DIR}/${name}${SHIPS_AS}`;
      expect(binds[name]!.piece, name).toBe(piece);
      const copy = readFileSync(join(ROOT, SRC, piece));
      expect(sha(made.files.get(row!.file)!), name).toBe(sha(copy));
      const own = sizeOf(take, kept.take) as [number, number];
      expect(row!.size, name).toEqual(copySize(own));
      expect(sizeOf(copy, piece), name).toEqual(row!.size);
      expect(Math.max(...row!.size), name).toBeLessThanOrEqual(SIDE_MOST);
      expect(row!.size[0], name).toBeLessThanOrEqual(own[0]);
      expect(row!.size[1], name).toBeLessThanOrEqual(own[1]);
      // No place of the named family draws the copy larger than it is (a copy of the take's own size is the most there is).
      if (row!.size[0] < own[0]) for (const [, file, , e, by] of sizing) expect(shareOf(row!.size, e, by), `${name}: ${file}`).toBeLessThanOrEqual(1);
      // The folder's record says the same of it, and the bytes of the file and of the picture loaded.
      const land = lands[`${name}${SHIPS_AS}`];
      expect(land, name).toBeDefined();
      expect([land!.take, land!.take_from, land!.take_sha256], name).toEqual([kept.take, kept.take_from, kept.take_sha256]);
      expect([land!.take_size, land!.size, land!.bytes, land!.sha256], name).toEqual([own, row!.size, copy.length, sha(copy)]);
      expect(land!.loaded_bytes, name).toBe(row!.size[0] * row!.size[1] * CHANNELS.length);
    }
  });

  it('is waited for by the screens whose carried files lay a realm\'s ground, no more and no fewer', () => {
    expect(waiting.length).toBeGreaterThan(0);
    for (const code of owed) {
      const name = `${MAP}${code}`;
      expect([...(laid[name]?.screens ?? [])].sort(), name).toEqual(waiting);
      expect([...(parts[name]?.awaited_by ?? parts[name]?.asked_by ?? [])].sort(), name).toEqual(waiting);
    }
  });

  it('holds in the folder the whole of each: the approved key picture at its own size, no side over the setting, its bytes in the record', () => {
    const hashes = approved();
    const lands = said().whole.lands;
    for (const code of owed) {
      const name = `${WHOLE}${code}${SHIPS_AS}`;
      const land = lands[name];
      expect(land, name).toBeDefined();
      expect(land!.take_from, name).toBe(`${APPROVED}${basename(land!.take)}`);
      expect(basename(land!.take), name).toContain(` ${code} `);
      const take = readFileSync(join(ROOT, SRC, land!.take));
      expect(sha(take), name).toBe(land!.take_sha256);
      expect(hashes.get(basename(land!.take)), name).toBe(land!.take_sha256);
      const own = sizeOf(take, land!.take) as [number, number];
      expect(land!.take_size, name).toEqual(own);
      // The take's own size where no side is over the setting; else the take reduced until its longer side is the setting.
      const by = Math.min(1, SIDE_MOST / Math.max(...own));
      expect(land!.size, name).toEqual([Math.round(own[0] * by), Math.round(own[1] * by)]);
      const whole = readFileSync(join(dir, name));
      expect(sizeOf(whole, name), name).toEqual(land!.size);
      expect([land!.bytes, land!.sha256], name).toEqual([whole.length, sha(whole)]);
      expect(land!.loaded_bytes, name).toBe(land!.size[0] * land!.size[1] * CHANNELS.length);
    }
  });

  it('holds in the folder what the script writes and nothing else', () => {
    const files = owed.flatMap((code) => [`${MAP}${code}${SHIPS_AS}`, `${WHOLE}${code}${SHIPS_AS}`]);
    expect(existsSync(dir) ? readdirSync(dir).sort() : []).toEqual([RECORD, SCRIPT, ...files].sort());
    expect(Object.keys(said().map.lands).sort()).toEqual(owed.map((code) => `${MAP}${code}${SHIPS_AS}`).sort());
    expect(Object.keys(said().whole.lands).sort()).toEqual(owed.map((code) => `${WHOLE}${code}${SHIPS_AS}`).sort());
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
