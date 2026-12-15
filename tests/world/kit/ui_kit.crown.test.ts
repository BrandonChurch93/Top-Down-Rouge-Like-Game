// KIT 145, O1425 (the keeper's row; the lead's word of Dec 5, 2026, 3:56 AM MT: "the map's paintings (the realm
// painting with its road, the fog layer, the lord flags and the pole, the crown's ground) are the kit's builder's"):
// THE CROWN'S GROUND OF THE LAND VIEW, the round plate under the crown at the shoulder of a land's tenth seal.
//
// A WORKING PICTURE, NOT APPROVED, cut by assets-src/ui-kit/crown/make.py from ONE take (model `gpt_image_2_6_flare`,
// assets-src/ui-kit/RECIPE.md "KIT 145"); A FILE OF THE FOLDER assets-src/ui-kit/crown/ AND NO ROW OF THE KIT: no
// carried file names it and no code of the page lays it (the carried files of the Land view lay the kit's
// `icon.crown` on the wax `seal`; their note: "STAND-IN (K): icon.crown, its ground: painted on a dark red disc with
// a gold rim, not in the kit; the wax `seal` stands in (P2C-147 (i))"). The laying is the screens'.
//
// HELD HERE: the folder holds the piece, its record and its script, and nothing else; the piece is the file its
// record says (size, bytes, hash), of the take that lies in the tree; the red face lies inside the piece with a rim
// on each of its four sides, and the record found no gold on it; the piece is at least as wide and as high in px as
// the widest box of the crown's badge in any carried file is drawn in its family's judged window (so no carried
// file would draw the ground larger than cut); no row of the kit and no file of the kit's pack is the ground's. No
// size is typed: the sizes are read from the picture, the carried files and the window rule.
// NOT HELD HERE: that the piece is what the script makes of the take NOW, and that its face is empty of gold (python3
// with Pillow and numpy: `python3 assets-src/ui-kit/crown/make.py --check`, in assets-src/ui-kit/join/checks.sh);
// A LOOK (nobody has judged the ground in its place; Brandon has not seen it); THE LAYING (the screens').
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, ROOT, SRC, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';

type Record_ = { take: string; take_sha256: string; model: string; status: string; piece: string; size: [number, number]; face: [number, number, number, number]; gold_in_face: number; sha256: string; bytes: number };
type Element = { name?: string; box?: number[]; icon?: string; children?: Element[] };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the folder's files, the carried files or a picture's head. */
const READS_MS = 60_000;

/** The folder of the ground, its record and its script. */
const DIR = 'crown';
const RECORD = 'crown.json';
const SCRIPT = 'make.py';
/** The crown's badge, by the name the carried files of the Land view give its box (READ on the files: "seal 10 badge"), and the kit's icon it lays. */
const BADGE = 'seal 10 badge';
const CROWN = 'icon.crown';
/** The word of the ground in a name of the kit, were it bound. */
const WORD = 'ground.crown';
/** The kit's register and its pack's list. */
const REGISTER = 'kit.json';
const PACK = 'public/assets/ui/pack.json';
/** The places of a box's width and height. */
const WIDTH = 2;
const HEIGHT = 3;

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const dir = join(ROOT, SRC, DIR);
const said = (): Record_ => (existsSync(join(dir, RECORD)) ? JSON.parse(readFileSync(join(dir, RECORD), 'utf8')) : { take: '', take_sha256: '', model: '', status: '', piece: '', size: [0, 0], face: [0, 0, 0, 0], gold_in_face: -1, sha256: '', bytes: 0 }) as Record_;

/** The widest and the highest the crown's badge is drawn in any carried file, in px of its family's judged window; and how many boxes were read. */
function widestDraw(): [number, number, number] {
  let widest = 0;
  let highest = 0;
  let read = 0;
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
      const laidOut = JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')) as { shape?: Family; elements?: Element[] };
      if (laidOut.shape === undefined) continue;
      const by = referenceSize(laidOut.shape).pxPerPt;
      const walk = (e: Element): void => {
        if (e.name === BADGE && e.icon === CROWN && e.box !== undefined) {
          read += 1;
          widest = Math.max(widest, e.box[WIDTH]! * by);
          highest = Math.max(highest, e.box[HEIGHT]! * by);
        }
        for (const c of e.children ?? []) walk(c);
      };
      for (const e of laidOut.elements ?? []) walk(e);
    }
  }
  return [widest, highest, read];
}

describe('the crown\'s ground of the Land view: the round plate under the crown of a land\'s tenth seal, a working picture of one take (O1425)', { timeout: READS_MS }, () => {
  it('holds in the folder the piece, its record and its script, and nothing else', () => {
    const record = said();
    expect(record.piece).not.toBe('');
    expect(existsSync(dir) ? readdirSync(dir).sort() : []).toEqual([RECORD, SCRIPT, record.piece].sort());
  });

  it('holds the piece as the file its record says, of the take that lies in the tree, its red face inside a rim on every side with no gold found on it', () => {
    const record = said();
    expect(record.status).toBe('not approved');
    expect(record.model).not.toBe('');
    expect(sha(readFileSync(join(ROOT, SRC, record.take)))).toBe(record.take_sha256);
    const file = readFileSync(join(dir, record.piece));
    expect(sizeOf(file, record.piece)).toEqual(record.size);
    expect([record.bytes, record.sha256]).toEqual([file.length, sha(file)]);
    const [x, y, wide, high] = record.face;
    expect(x).toBeGreaterThan(0);
    expect(y).toBeGreaterThan(0);
    expect(wide).toBeGreaterThan(0);
    expect(high).toBeGreaterThan(0);
    expect(x + wide).toBeLessThan(record.size[0]);
    expect(y + high).toBeLessThan(record.size[1]);
    expect(record.gold_in_face).toBe(0);
  });

  it('holds the piece at least as wide and as high as the widest box of the crown\'s badge in any carried file is drawn', () => {
    const [widest, highest, read] = widestDraw();
    expect(read).toBeGreaterThan(0);
    expect(widest).toBeGreaterThan(0);
    expect(highest).toBeGreaterThan(0);
    expect(said().size[0]).toBeGreaterThanOrEqual(widest);
    expect(said().size[1]).toBeGreaterThanOrEqual(highest);
  });

  it('holds no row of the kit and no file of the kit\'s pack as the ground\'s: no carried file names it and no code of the page lays it', () => {
    const rows = Object.keys((JSON.parse(readFileSync(join(ROOT, SRC, REGISTER), 'utf8')) as { rows: Record<string, unknown> }).rows);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.includes(WORD))).toEqual([]);
    expect(readFileSync(join(ROOT, PACK), 'utf8').includes(WORD)).toBe(false);
  });
});
