// KIT 146, O1425 (the keeper's row; the lead's word of Dec 5, 2026, 3:56 AM MT: "the map's paintings (the realm
// painting with its road, the fog layer, the lord flags and the pole, the crown's ground) are the kit's builder's"):
// THE ROAD OF THE WORLD MAP, one straight length of it that repeats along its length.
//
// A WORKING PICTURE, NOT APPROVED, made by assets-src/ui-kit/road/make.py from ONE take (model `gpt_image_2_6_flare`,
// assets-src/ui-kit/RECIPE.md "KIT 146"); A FILE OF THE FOLDER assets-src/ui-kit/road/ AND NO ROW OF THE KIT: no
// carried file names it and no code of the page lays it (the carried files of the World Map draw the road by code,
// straight lines of one flat sand end to end; their note: "STAND-IN, art owed (road): drawn by code in pieces; it
// belongs to the realm painting"). The laying is the screens'.
//
// HELD HERE: the folder holds the strip, its record and its script, and nothing else; the strip is the file its
// record says (size, bytes, hash), of the take that lies in the tree; the road proper (the record's `firm` rows) lies
// inside the strip with a ragged edge above it and below it; the strip is at least as high in px as the widest line
// of the road in any carried file is drawn in its family's judged window (so no carried file would draw the road
// wider than made); no row of the kit and no file of the kit's pack is the road's. No size is typed: the sizes are
// read from the picture, the carried files and the window rule.
// NOT HELD HERE: that the strip is what the script makes of the take NOW, and that it repeats without a seam (python3
// with Pillow and numpy: `python3 assets-src/ui-kit/road/make.py --check`, in assets-src/ui-kit/join/checks.sh);
// A LOOK (nobody has judged the road in its place; Brandon has not seen it); THE LAYING (the screens').
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, ROOT, SRC, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';

type Record_ = { take: string; take_sha256: string; model: string; status: string; strip: string; size: [number, number]; firm: [number, number]; sha256: string; bytes: number };
type Element = { name?: string; stroke_w?: number; children?: Element[] };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the folder's files, the carried files or a picture's head. */
const READS_MS = 60_000;

/** The folder of the road, its record and its script. */
const DIR = 'road';
const RECORD = 'road.json';
const SCRIPT = 'make.py';
/** A line of the road, by the head of the name the carried files of the World Map give it (READ on the files: "road piece <n> (STAND-IN by code)"). */
const PIECE = 'road piece ';
/** The word of the road in a name of the kit, were it bound. */
const WORD = 'road.strip';
/** The kit's register and its pack's list. */
const REGISTER = 'kit.json';
const PACK = 'public/assets/ui/pack.json';

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const dir = join(ROOT, SRC, DIR);
const said = (): Record_ => (existsSync(join(dir, RECORD)) ? JSON.parse(readFileSync(join(dir, RECORD), 'utf8')) : { take: '', take_sha256: '', model: '', status: '', strip: '', size: [0, 0], firm: [0, 0], sha256: '', bytes: 0 }) as Record_;

/** The widest a line of the road is drawn in any carried file, in px of its family's judged window; and how many lines were read. */
function widestDraw(): [number, number] {
  let widest = 0;
  let read = 0;
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
      const laidOut = JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')) as { shape?: Family; elements?: Element[] };
      if (laidOut.shape === undefined) continue;
      const by = referenceSize(laidOut.shape).pxPerPt;
      const walk = (e: Element): void => {
        if (e.name !== undefined && e.name.startsWith(PIECE) && e.stroke_w !== undefined) {
          read += 1;
          widest = Math.max(widest, e.stroke_w * by);
        }
        for (const c of e.children ?? []) walk(c);
      };
      for (const e of laidOut.elements ?? []) walk(e);
    }
  }
  return [widest, read];
}

describe('the road of the World Map: one straight length that repeats, a working picture of one take (O1425)', { timeout: READS_MS }, () => {
  it('holds in the folder the strip, its record and its script, and nothing else', () => {
    const record = said();
    expect(record.strip).not.toBe('');
    expect(existsSync(dir) ? readdirSync(dir).sort() : []).toEqual([RECORD, SCRIPT, record.strip].sort());
  });

  it('holds the strip as the file its record says, of the take that lies in the tree, the road proper inside a ragged edge above and below', () => {
    const record = said();
    expect(record.status).toBe('not approved');
    expect(record.model).not.toBe('');
    expect(sha(readFileSync(join(ROOT, SRC, record.take)))).toBe(record.take_sha256);
    const file = readFileSync(join(dir, record.strip));
    expect(sizeOf(file, record.strip)).toEqual(record.size);
    expect([record.bytes, record.sha256]).toEqual([file.length, sha(file)]);
    const [first, last] = record.firm;
    expect(first).toBeGreaterThan(0);
    expect(last).toBeGreaterThan(first);
    expect(last).toBeLessThan(record.size[1] - 1);
  });

  it('holds the strip at least as high as the widest line of the road in any carried file is drawn', () => {
    const [widest, read] = widestDraw();
    expect(read).toBeGreaterThan(0);
    expect(widest).toBeGreaterThan(0);
    expect(said().size[1]).toBeGreaterThanOrEqual(widest);
  });

  it('holds no row of the kit and no file of the kit\'s pack as the road\'s: no carried file names it and no code of the page lays it', () => {
    const rows = Object.keys((JSON.parse(readFileSync(join(ROOT, SRC, REGISTER), 'utf8')) as { rows: Record<string, unknown> }).rows);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.includes(WORD))).toEqual([]);
    expect(readFileSync(join(ROOT, PACK), 'utf8').includes(WORD)).toBe(false);
  });
});
