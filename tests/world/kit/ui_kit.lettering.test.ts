// KIT 164, THE TITLE'S PAINTED LETTERING AS ROWS OF THE KIT (the keeper's row O2371; game-plan/LEAD-RULINGS.md LR246
// (3): "The game's own title lettering stays painted art and stays Brandon's to choose"; Brandon's pick of Dec 9,
// 2026, 5:23 PM MT, take 1, relayed by Partner and by the lead (gp5)).
//
// The giants' painter cut the picked take for the four window families and left the rest to two owners, in his own
// record (references/working/Dusk Knight - Working - Title lettering DUSK KNIGHT - take 1 cuts.json, `names`):
// "art.title.lettering.<family>, the screens app builder's word of Dec 9, 2026, 5:30 PM MT; the rows of the kit and
// public/assets/ are the kit builder's, the hold `menus` as the paintings'". This file holds the kit's half:
//   - ONE ROW A FAMILY, `art.title.lettering.<family>`, a piece, a WORKING LOOK, NOT APPROVED in its place (Brandon
//     picked the take; the cut as laid in the game he has not seen), of its window alone (`window`, as the paintings),
//     held with the menus;
//   - THE PIECE IS HIS CUT BYTE FOR BYTE and the take his take, both held to the sha256 his record says; the kit
//     paints, cuts and scales nothing of it;
//   - THE ROW SAYS WHERE THE CUT LIES IN THE BOX `lettering word` (`in_word_box`: left, top, width, height in the
//     layout's own units), read by the kit's script from the copy of his record and typed nowhere in the kit: laid
//     there, a px of the cut is a px of the family's judged window, so no window draws it larger than cut;
//   - AWAITED, NOT ASKED: no carried file names the row (the files hold the words set by code in that box, the
//     stand-in), so the row waits on the screens whose files hold the game's name in the box, and the laying is the
//     screens app builder's line in src/app/title-art.ts. The Campaign ending holds a box of the same name with
//     other words: it is no waiter.
//
// No size of the game is typed here: the boxes are read from the carried files, the px a unit from
// src/data/ui/rules.json (src/ui/window-rule.ts `referenceSize`), the cut's place and size from the record's copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAID_BY_CODE, LAYOUTS, ROOT, SRC, build, familiesOf, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';

/** Every test of this file reads the built kit, a carried file or a picture's head: a named limit of its own in ms
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes
 * pictures"). No number of the game. */
const READS_MS = 60_000;

type Row = { file: string; kind: string; size: [number, number]; status?: string; hold?: string; window?: string; in_word_box?: number[]; awaited_by?: string[]; asked_by?: string[]; take?: string; take_from?: string; take_sha256?: string; sha256?: string; original?: string; from?: string };
type Element = { name?: string; part?: string; text_key?: string; box?: number[]; children?: Element[] };
type Cut = { family: string; file: string; size: [number, number]; bytes: number; sha256: string; in_word_box: number[]; word_box_units: number[]; px_per_unit: number };
type Said = { take: { file: string; sha256: string; model: string }; cuts: Record<string, Cut> };

/** The row of a family's lettering (the screens app builder's word, in the painter's record). */
const NAME = (family: string): string => `art.title.lettering.${family}`;
/** The box of the carried files the lettering lies in, and the screen whose files say which words are the game's name. */
const AT = 'lettering word';
const TITLE = 'title';
/** The folder of the kit's byte copies and of the copy of the painter's record; the folder his files lie in. */
const DIR = 'lettering';
const RECORD = 'cuts.json';
const HIS = 'references/working/';
const PICKED = 'original/picked/';
const KIND = 'piece';
const HOLD = 'menus';
const STATUS = 'not approved';
/** The key of the place, and the places of a box's left, top, width and height. */
const PLACE = 'in_word_box';
const [LEFT, TOP, WIDTH, HEIGHT] = [0, 1, 2, 3] as const;
/** The kit's pack under the site. */
const PACK = 'public/assets/ui';
/** A share of a px a place may lie off by rounding of the record's six places of a unit. */
const ROUNDING_PX = 0.01;

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row | undefined> }; faults: string[] };
const ships = build(ROOT) as { register: { parts: Record<string, Row | undefined> }; faults: string[]; files: Map<string, Uint8Array> };
const parts = made.register.parts;
const record = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, Row | undefined> }).rows;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, { piece?: string; take?: string; take_from?: string; status?: string; window?: string } | undefined> }).rows;
const laid = LAID_BY_CODE as Record<string, { screens: string[]; what?: string } | undefined>;
const families = familiesOf(ROOT) as Family[];
const at = join(ROOT, SRC, DIR, RECORD);
const said = (): Said => JSON.parse(readFileSync(at, 'utf8')) as Said;

/** Every box of the name in the carried files: its screen, its file, the file's family, the node. */
function boxes(): { screen: string; file: string; family: string; e: Element }[] {
  const out: { screen: string; file: string; family: string; e: Element }[] = [];
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
      const laidOut = JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')) as { shape?: string; elements?: Element[] };
      const walk = (e: Element): void => { if (e.name === AT) out.push({ screen: d.name, file: f, family: String(laidOut.shape), e }); for (const c of e.children ?? []) walk(c); };
      for (const e of laidOut.elements ?? []) walk(e);
    }
  }
  return out;
}
const all = boxes();
/** The words of the game's name: the one text key the Title's own files set in the box. */
const keys = [...new Set(all.filter((b) => b.screen === TITLE).map((b) => b.e.text_key))];
/** The boxes that hold the game's name, and their screens: the waiters. */
const named = all.filter((b) => b.e.text_key === keys[0]);
const waiters = [...new Set(named.map((b) => b.screen))].sort();

describe('the Title\'s painted lettering, the picked take cut for the four families, as rows of the kit (O2371)', { timeout: READS_MS }, () => {
  it('holds one row a family: a piece of the menus, not approved, of its window alone, and the build has no fault', () => {
    expect(made.faults).toEqual([]);
    expect(ships.faults).toEqual([]);
    expect(families.length).toBeGreaterThan(0);
    for (const family of families) {
      const name = NAME(family);
      const row = parts[name];
      expect(row, `${name}: the row`).toBeDefined();
      expect(row!.kind, `${name}: its kind`).toBe(KIND);
      expect(row!.status, `${name}: its word`).toBe(STATUS);
      expect(row!.hold, `${name}: its hold`).toBe(HOLD);
      expect(row!.window, `${name}: its window`).toBe(family);
      expect(binds[name]?.status, `${name}: the bind's word`).toBe(STATUS);
      expect(ships.register.parts[name]?.hold, `${name}: its hold as it ships`).toBe(HOLD);
      expect(ships.register.parts[name]?.window, `${name}: its window as it ships`).toBe(family);
    }
    // No row of the name for a family the window rule does not hold.
    expect(Object.keys(parts).filter((n) => n.startsWith(NAME(''))).sort()).toEqual(families.map(NAME).sort());
  });

  it('the piece is the giants\' painter\'s cut byte for byte and the take his picked take, each held to the sha256 his record says', () => {
    expect(existsSync(at), `${SRC}/${DIR}/${RECORD}`).toBe(true);
    const his = said();
    expect(Object.keys(his.cuts).sort()).toEqual(families.map(NAME).sort());
    for (const family of families) {
      const name = NAME(family);
      const cut = his.cuts[name]!;
      expect(cut.family, `${name}: the record's family`).toBe(family);
      const piece = binds[name]?.piece;
      expect(piece, `${name}: the bind's piece`).toBe(`${DIR}/${name}.png`);
      const bytes = readFileSync(join(ROOT, SRC, piece!));
      expect(sha(bytes), `${name}: the copy's sha256`).toBe(cut.sha256);
      expect(bytes.length, `${name}: the copy's bytes`).toBe(cut.bytes);
      expect(sizeOf(bytes, name), `${name}: the copy's size`).toEqual(cut.size);
      expect(record[name]?.sha256, `${name}: the record's row`).toBe(cut.sha256);
      expect(parts[name]!.size, `${name}: the row's size`).toEqual(cut.size);
      // The take: his file, taken byte for byte to the kit's folder of picked pictures.
      expect(binds[name]?.take_from, `${name}: where the take is taken from`).toBe(`${HIS}${his.take.file}`);
      expect(binds[name]?.take, `${name}: the take`).toBe(`${PICKED}${his.take.file}`);
      expect(record[name]?.take_sha256, `${name}: the take's sha256 in the record`).toBe(his.take.sha256);
      expect(sha(readFileSync(join(ROOT, SRC, binds[name]!.take!))), `${name}: the take's copy`).toBe(his.take.sha256);
    }
  });

  it('the row says where the cut lies in the box as his record does; the place lies inside the box of every carried file of the Title, and laid there no window draws the cut larger than it is cut', () => {
    const his = said();
    for (const family of families) {
      const name = NAME(family);
      const cut = his.cuts[name]!;
      const place = parts[name]?.[PLACE];
      expect(place, `${name}: its place`).toEqual(cut.in_word_box);
      expect(ships.register.parts[name]?.[PLACE], `${name}: its place as it ships`).toEqual(cut.in_word_box);
      const title = named.filter((b) => b.screen === TITLE && b.family === family);
      expect(title.length, `${name}: the carried files of the Title`).toBeGreaterThan(0);
      const by = referenceSize(family).pxPerPt;
      for (const { file, e } of title) {
        const box = e.box!;
        expect([box[WIDTH], box[HEIGHT]], `${name}: the box in ${file}`).toEqual(cut.word_box_units);
        expect(place![LEFT]! + place![WIDTH]!, `${name}: its right in ${file}`).toBeLessThanOrEqual(box[WIDTH]! + ROUNDING_PX / by);
        expect(place![TOP]! + place![HEIGHT]!, `${name}: its foot in ${file}`).toBeLessThanOrEqual(box[HEIGHT]! + ROUNDING_PX / by);
      }
      // A px of the cut is a px of the family's judged window: nothing enlarged, nothing wasted.
      expect(Math.abs(place![WIDTH]! * by - cut.size[0]), `${name}: its width in px of the judged window`).toBeLessThan(ROUNDING_PX);
      expect(Math.abs(place![HEIGHT]! * by - cut.size[1]), `${name}: its height in px of the judged window`).toBeLessThan(ROUNDING_PX);
    }
  });

  it('no carried file names a row: each waits on the screens whose files hold the game\'s name in the box, and on no other', () => {
    expect(keys.length, 'the Title sets one text key in the box').toBe(1);
    expect(typeof keys[0]).toBe('string');
    expect(waiters).toContain(TITLE);
    // A box of the same name with other words is no place of the lettering.
    const others = [...new Set(all.filter((b) => b.e.text_key !== keys[0]).map((b) => b.screen))];
    for (const screen of others) expect(waiters, `${screen}: other words in the box`).not.toContain(screen);
    for (const b of all) expect(b.e.part, `${b.screen}/${b.file}: the box names no part`).toBeUndefined();
    for (const family of families) {
      const name = NAME(family);
      expect(laid[name]?.screens.slice().sort(), `${name}: LAID_BY_CODE`).toEqual(waiters);
      expect(parts[name]?.asked_by, `${name}: asked by`).toEqual([]);
      expect(parts[name]?.awaited_by, `${name}: awaited by`).toEqual(waiters);
    }
  });

  it('ships in the kit\'s pack: the file of each row lies under the site with the bytes the build makes', () => {
    for (const family of families) {
      const name = NAME(family);
      const file = ships.register.parts[name]?.file;
      expect(typeof file, `${name}: the file it ships as`).toBe('string');
      const built = ships.files.get(file!);
      expect(built, `${name}: the built file ${file}`).toBeDefined();
      const shipped = join(ROOT, PACK, file!);
      expect(existsSync(shipped), `${PACK}/${file}`).toBe(true);
      expect(sha(readFileSync(shipped)), `${PACK}/${file}`).toBe(sha(built!));
    }
  });
});
