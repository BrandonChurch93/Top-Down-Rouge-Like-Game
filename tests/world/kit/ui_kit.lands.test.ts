// KIT 134, O2616 (the keeper's row, work/OWED.md: "NO PAINTING OF A LAND AT THE SIZE THE FILES NAME ... STANDS ON
// THE SITE"; the lead's yes of Dec 10, 2026, 7:54 AM MT, kt38: "YES to your order (a) then (b): you build the
// seven lands only on a checkout that holds KIT 132"): THE PAINTINGS OF THE LANDS THE MENUS' PACK DOES NOT HOLD.
//
// SEEN: the menus' pack (public/assets/pictures/pack.json) holds one land, `picture.LA1`. The binder of the saved
// run puts the saved run's own land into the picture of the Resume card and of the panel of the saved run
// (src/ui/binders/resume_panel.ts `showLand`: "The land's picture on the panel and on the card: the picture of the
// saved run's land"), and the page reads the row `picture.<the land's code>` from the menus' pack and then from
// the kit's register (src/ui/menu-pictures.ts `rowAddress`). With a run saved in any land but the first no pack
// held the row, so the card stood a bare plate.
// The file of a row ships as `kit/picture.land<n>.webp`, not under the land's code: the ledger counts a path that
// holds a land's code with that land (MEASURED before the name was changed: "assets/ui/kit/picture.LA2.webp:
// marked menus and counted with LA2"); the row keeps the code, as the page asks it.
//
// HELD HERE: every land of the data has its picture in one of the two packs and in one alone; each of the kit's
// is the approved key picture of its land whole, from a byte copy of references/approved/ held to that folder's
// list of hashes, a piece held with the menus, AS LARGE AS THE LARGEST DRAW OF ITS PLACE in the judged windows
// and no larger (the menus' pictures are loaded together while the menus stand, src/app/doorways/
// picture-memory.mjs; seven paintings at their own size do not fit beside them: MEASURED on a41559e7, the menus'
// side 130.1 MB against the land's 136.9, and seven of 1672 by 941 are 44.1 MB); it is waited for by the screens
// whose carried files lay the saved run's land, no more and no fewer; the page answers its file at every such
// place of every carried file once the binder has named the land; the folder holds what its script writes and
// nothing else. No code, size or name of a land is typed: the lands are the data's, the sizes are read from the
// pictures, the carried files and the window rule.
// NOT HELD HERE: that a copy is what the script makes of its take NOW. The record's hashes hold the take and the copy
// byte for byte; the making itself needs python3 with Pillow, and a test that rides only where they answer is a place
// not ridden (tools/skips.mjs). `python3 assets-src/ui-kit/lands/make.py --check` says it, and stands in the list the
// kit's builder runs before every hand-in (assets-src/ui-kit/join/checks.sh).
// NOT HELD HERE: a look. The copy is reduced and lossy (assets-src/ui-kit/lands/make.py); nobody has judged it in
// its place. And the painting at the size the Land view, the World Map and Mount won name: it is no row of the
// kit and waits on a hold by screen; no code names a land's own picture on the Land view yet.
//
// THE SEVEN WAIT OUTSIDE THE PACK (the lead's rulings of Dec 10, 2026, 9:10 PM and 9:21 PM MT, kt63 and kt64). On the
// join of the fifth round the page read a row of the kit's register for the ground of Mount won as well (src/ui/
// menu-pictures.ts `rowAddress`, `WON_GROUND`): the card's picture of 494 px across over a box that is the whole
// window, on a screen the row does not name (tests/ui/menu-pictures-fill.test.ts: "a row of the kit is told on no
// screen but those its row says await it", RED there). Until the page answers a row of the kit only where the row
// is awaited, the pictures stay in the kit's folder and no row, no file and no byte of them is in the pack; the
// card of a run saved past the first land stays its plate, as before KIT 134.
// HELD HERE WHILE THEY WAIT: every land of the data has its picture in the menus' pack or made in the kit's folder,
// and none of the folder's is in the kit's pack by any name; each copy is still the approved key picture of its
// land whole at the largest draw of its place (so the day the rule lands they ship as they lie); no screen waits
// for one and no code is said to lay one; the page answers the place of a run saved on such a land with the row's
// name and NO address. The four lines that held them shipped are turned, not dropped: each says what it held.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAID_BY_CODE, LAYOUTS, ROOT, SRC, build, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { levels } from '../../../src/data/index';
import { pictureOf } from '../../../src/ui/binders/resume_panel';
import type { KitRegister } from '../../../src/ui/kit-register';
import { menuPicture, readSheets } from '../../../src/ui/menu-pictures';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';

type Row = { file: string; size: [number, number]; kind: string; status?: string; hold?: string; sha256?: string; bound?: string; take?: string; take_from?: string; take_sha256?: string; awaited_by?: string[]; asked_by?: string[]; copy_of?: string };
type Element = { name?: string; picture?: string; crop?: number[]; box?: number[]; children?: Element[] };
type Land = { take: string; take_from: string; take_sha256: string; take_size: [number, number]; size: [number, number]; bytes: number; sha256: string };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the built kit, the carried files or a picture's head. */
const READS_MS = 60_000;

/** The folder of the lands' copies and its record, written by its script. */
const DIR = 'lands';
const RECORD = 'lands.json';
const SCRIPT = 'make.py';
/** The head of a row's name for a picture laid whole (src/ui/menu-pictures.ts `WHOLE_ROW`). */
const WHOLE = 'picture.';
/** The kind of each, and the word of a copy nobody has judged in its place. */
const KIND = 'piece';
const STATUS = 'not approved';
const SHIPS_AS = '.webp';
/** The approved pictures' folder and its list of hashes. */
const APPROVED = 'references/approved/';
const MANIFEST = 'references/approved/MANIFEST.sha256';
/** The menus' pack, and the folder the site is built from. */
const MENUS_PACK = 'public/assets/pictures/pack.json';
const SITE = 'public';
/**
 * The place of the saved run's land, by the names the carried files give it (src/ui/binders/resume_panel.ts
 * `LAND_PICTURE`: "/^((?:tile )?(?:saved run|Resume card) picture, )([^ ]+)(.*)$/"; src/ui/menu-pictures.ts `CARD`
 * and `TILE`), and the planning's cache a carried file names a picture in (src/ui/menu-pictures.ts `COMPOSED_AT`).
 */
const CARD = /^((?:tile )?(?:saved run|Resume card) picture, )([^ ]+)(.*)$/;
const CACHE = 'art/cache/';

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const record = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, Row | undefined> }).rows;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, { piece?: string; take?: string; take_from?: string; status?: string } | undefined> }).rows;
const sheets = readSheets(JSON.parse(readFileSync(join(ROOT, MENUS_PACK), 'utf8')));
const laid = LAID_BY_CODE as Record<string, { screens: string[] } | undefined>;
const dir = join(ROOT, SRC, DIR);
const said = (): Record<string, Land> => (JSON.parse(readFileSync(join(dir, RECORD), 'utf8')) as { lands: Record<string, Land> }).lands;

/** The lands of the data whose picture the menus' pack does not hold: the kit's to hold. */
const codes = levels.map((l) => l.code).filter((code): code is string => typeof code === 'string');
const owed = codes.filter((code) => !sheets.some((s) => s.name === `${WHOLE}${code}`));

/** Every node of every carried file, with its screen (the file's folder), its file, and the px of its family's judged window to a unit of the file. */
function elements(): [string, string, Element, number][] {
  const out: [string, string, Element, number][] = [];
  const walk = (screen: string, file: string, e: Element, by: number): void => { out.push([screen, file, e, by]); for (const c of e.children ?? []) walk(screen, file, c, by); };
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
      const laidOut = JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')) as { shape?: Family; elements?: Element[] };
      const by = laidOut.shape === undefined ? Number.NaN : referenceSize(laidOut.shape).pxPerPt;
      for (const e of laidOut.elements ?? []) walk(d.name, f, e, by);
    }
  }
  return out;
}
/** The places of the saved run's land: the nodes the binder renames, that lay a picture of the planning's cache whole. */
const places = elements().filter(([, , e]) => typeof e.name === 'string' && CARD.test(e.name) && typeof e.picture === 'string' && e.picture.startsWith(CACHE) && e.crop === undefined);
const waiting = [...new Set(places.map(([screen]) => screen))].sort();
/** The places of a box's width and height. */
const WIDTH = 2;
const HEIGHT = 3;
/**
 * The size of a copy of a take: the take at the largest share a place draws it by, where the picture covers its
 * box (the larger of the box's width over the picture's and its height over the picture's; research/round7/
 * compose/SCHEMA.md l.95: "`cover` (default: fills the box, keeps its shape, crops)"), rounded up to a whole row;
 * the take's own size where a place draws it larger: none is enlarged.
 */
function copySize([w, h]: [number, number]): [number, number] {
  const share = Math.max(...places.map(([, , e, by]) => Math.max((e.box![WIDTH]! * by) / w, (e.box![HEIGHT]! * by) / h)));
  if (!(share < 1)) return [w, h];
  const rows = Math.ceil(h * share);
  return [Math.round((w * rows) / h), rows];
}

describe('the paintings of the lands the menus\' pack does not hold (O2616)', { timeout: READS_MS }, () => {
  it('holds a picture of every land of the data in the menus\' pack or made in the kit\'s folder, in one alone; and while the seven wait, none of the folder\'s is in the kit\'s pack', () => {
    expect(made.faults).toEqual([]);
    expect(codes.length).toBeGreaterThan(0);
    expect(owed.length).toBeGreaterThan(0);
    expect(owed.length).toBeLessThan(codes.length);
    for (const code of codes) {
      const name = `${WHOLE}${code}`;
      // In the menus' pack, or made in the kit's folder and bound there: one of the two and never both.
      const folded = binds[name]?.piece === `${DIR}/${name}${SHIPS_AS}` && existsSync(join(dir, `${name}${SHIPS_AS}`));
      expect(sheets.some((s) => s.name === name) !== folded, `${name}: in the menus' pack ${sheets.some((s) => s.name === name)}, in the kit's folder ${folded}`).toBe(true);
    }
    // WHILE THEY WAIT: the kit's pack holds no row of one and no file with the bytes of one, under any name.
    const shipped = new Set([...made.files.values()].map((bytes) => sha(bytes)));
    for (const code of owed) {
      const name = `${WHOLE}${code}`;
      expect(parts[name], `${name}: a row of the register while the seven wait`).toBeUndefined();
      expect(shipped.has(sha(readFileSync(join(dir, `${name}${SHIPS_AS}`)))), `${name}: its bytes lie in the kit's pack while the seven wait`).toBe(false);
    }
  });

  it('keeps each made as the approved key picture of its land whole, as large as the largest draw of its place and no larger: a piece of the kit\'s record, from a byte copy of the approved picture held to that folder\'s list of hashes', () => {
    const approved = new Map(readFileSync(join(ROOT, MANIFEST), 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => { const at = l.indexOf(' '); return [l.slice(at).trim().replace(/^\*/, ''), l.slice(0, at)] as [string, string]; }));
    const lands = existsSync(join(dir, RECORD)) ? said() : {};
    for (const code of owed) {
      const name = `${WHOLE}${code}`;
      // The row of the kit's record (kit.json), which the register is made of on the day a row names it again.
      const row = record[name];
      expect(row, name).toBeDefined();
      expect(row!.kind, name).toBe(KIND);
      expect(row!.status, name).toBe(STATUS);
      expect(typeof row!.bound, name).toBe('string');
      expect(row!.copy_of, name).toBeUndefined();
      // The take: a file of the kit, the approved picture of this land byte for byte.
      const kept = record[name]!;
      expect(binds[name]!.take, name).toBe(kept.take);
      expect(kept.take_from, name).toBe(`${APPROVED}${basename(kept.take!)}`);
      expect(basename(kept.take!), name).toContain(` ${code} `);
      const take = readFileSync(join(ROOT, SRC, kept.take!));
      expect(sha(take), name).toBe(kept.take_sha256);
      expect(approved.get(basename(kept.take!)), name).toBe(kept.take_sha256);
      // The copy: the script's file as it lies in the folder, of the size the largest draw of the place asks, the take's shape kept.
      const piece = `${DIR}/${name}${SHIPS_AS}`;
      expect(binds[name]!.piece, name).toBe(piece);
      const copy = readFileSync(join(ROOT, SRC, piece));
      expect(row!.sha256, name).toBe(sha(copy));
      const own = sizeOf(take, kept.take) as [number, number];
      expect(row!.size, name).toEqual(copySize(own));
      expect(sizeOf(copy, piece), name).toEqual(row!.size);
      expect(row!.size[0], name).toBeLessThanOrEqual(own[0]);
      expect(row!.size[1], name).toBeLessThanOrEqual(own[1]);
      // No place of a judged window draws the copy larger than it is (a copy of the take's own size is the most there is).
      if (row!.size[0] < own[0]) for (const [, file, e, by] of places) expect(Math.max((e.box![WIDTH]! * by) / row!.size[0], (e.box![HEIGHT]! * by) / row!.size[1]), `${name}: ${file}`).toBeLessThanOrEqual(1);
      // The folder's record says the same of it.
      const land = lands[`${name}${SHIPS_AS}`];
      expect(land, name).toBeDefined();
      expect([land!.take, land!.take_from, land!.take_sha256], name).toEqual([kept.take, kept.take_from, kept.take_sha256]);
      expect([land!.take_size, land!.size, land!.bytes, land!.sha256], name).toEqual([own, row!.size, copy.length, sha(copy)]);
    }
  });

  it('while the seven wait, no screen waits for one and no code is said to lay one; the screens whose carried files lay the saved run\'s land are known for the day they come back', () => {
    expect(waiting.length).toBeGreaterThan(0);
    for (const code of owed) {
      const name = `${WHOLE}${code}`;
      expect(laid[name], `${name}: named in LAID_BY_CODE while the seven wait`).toBeUndefined();
      expect(parts[name]?.awaited_by ?? parts[name]?.asked_by, name).toBeUndefined();
    }
  });

  it('while the seven wait, the page answers every place of the saved run\'s land in every carried file, once the binder has named the land, with the row\'s name and no address: the place stays its plate', () => {
    const committed = JSON.parse(readFileSync(join(ROOT, SITE, 'assets/ui/kit/register.json'), 'utf8')) as KitRegister;
    expect(places.length).toBeGreaterThan(0);
    let told = 0;
    for (const code of owed) {
      const name = `${WHOLE}${code}`;
      for (const [screen, file, e] of places) {
        // What the binder does to the node (src/ui/binders/resume_panel.ts `showLand`): the land's code in the name and in the picture.
        const m = CARD.exec(e.name!)!;
        const shown = { name: `${m[1]}${code}${m[3]}`, picture: pictureOf(e.picture!, code) };
        const answer = menuPicture(shown, committed, sheets, screen);
        expect(answer?.row, `${screen}/${file}: ${shown.name}`).toBe(name);
        expect(answer?.address ?? null, `${screen}/${file}: ${shown.name}: an address while the seven wait`).toBeNull();
        told += 1;
      }
    }
    expect(told).toBe(owed.length * places.length);
  });

  it('holds in the folder what the script writes and nothing else', () => {
    expect(readdirSync(dir).sort()).toEqual([RECORD, SCRIPT, ...owed.map((code) => `${WHOLE}${code}${SHIPS_AS}`)].sort());
    expect(Object.keys(said()).sort()).toEqual(owed.map((code) => `${WHOLE}${code}${SHIPS_AS}`).sort());
  });
});
