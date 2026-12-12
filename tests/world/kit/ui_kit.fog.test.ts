// KIT 143, O1425 (the keeper's row; the lead's word of Dec 5, 2026, 3:56 AM MT: "the map's paintings (the realm
// painting with its road, the fog layer, the lord flags and the pole, the crown's ground) are the kit's builder's"):
// THE FOG LAYER OF THE WORLD MAP.
//
// A WORKING PICTURE, NOT APPROVED, made by assets-src/ui-kit/fog/make.py from ONE take (model `gpt_image_2_6_flare`,
// assets-src/ui-kit/RECIPE.md "KIT 143"); A FILE OF THE FOLDER assets-src/ui-kit/fog/ AND NO ROW OF THE KIT: no carried
// file names it and no code of the page lays it (the carried files of the World Map draw the fog by code; their note:
// "STAND-IN, art owed (fog): drawn by code after UI12-1 and UI70; painter order: fog layer, white on black"). The
// laying is the screens'.
//
// HELD HERE: the folder holds the layer, its record and its script, and nothing else; the layer is the file its record
// says (size, bytes, hash), of the take that lies in the tree by its hash; THE COLOUR AND THE COVER ARE THE CARRIED
// FILES' OWN: the two greys and the cover the record says it read are what every box of a land's fog in the carried
// files names, and the layer's mean cover is that cover; the record's own figures say the layer repeats (the step
// over each seam no more than its own limit times the step inside); no row of the kit and no word of the kit's
// pack is the layer's. No colour, cover or size is typed: they are read from the carried files and the picture.
// NOT HELD HERE: that the layer is what the script makes of the take NOW, and that its px repeat (python3 with Pillow
// and numpy: `python3 assets-src/ui-kit/fog/make.py --check`, in assets-src/ui-kit/join/checks.sh); A LOOK (nobody
// has judged the fog in its place; Brandon has not seen it); THE LAYING (the screens').
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, ROOT, SRC, sizeOf } from '../../../pipeline/art/ui_kit.mjs';

type Steps = { seam: number; inside: number };
type Record_ = {
  take: string; take_sha256: string; model: string; status: string; layer: string; size: [number, number]; bytes: number; sha256: string;
  carried: { boxes: number; flat: number[]; cover: number; patches: number[] };
  cover: { mean: number; least: number; whole_share: number };
  repeats: { seam_at_most: number; rows: Steps; columns: Steps };
};
type Element = { name?: string; fill?: string; children?: Element[] };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the folder's files, the carried files or a picture's head. */
const READS_MS = 60_000;

/** The folder of the fog, its record and its script. */
const DIR = 'fog';
const RECORD = 'fog.json';
const SCRIPT = 'make.py';
/** The screen whose carried files draw the fog, and the name they give a land's fog (READ on the files). */
const SCREEN = 'world_map';
const FOG = 'fog layer (white on black) over ';
/** A colour of a fill, as the carried files write it. */
const COLOUR = /rgba\((\d+),(\d+),(\d+),([0-9.]+)\)/g;
/** The kit's register and its pack's list. */
const REGISTER = 'kit.json';
const PACK = 'public/assets/ui/pack.json';
/** The levels a px's alpha has (a byte's): the record's mean cover may lie one level off the carried files'. */
const LEVELS = 255;

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const dir = join(ROOT, SRC, DIR);
const said = (): Record_ => JSON.parse(readFileSync(join(dir, RECORD), 'utf8')) as Record_;

/** What every box of a land's fog in the carried files names: the flat greys with their cover (the fill's last colour), the patches' greys, and how many boxes were read. */
function carried(): { flat: Set<string>; patches: Set<string>; boxes: number } {
  const flat = new Set<string>();
  const patches = new Set<string>();
  let boxes = 0;
  const at = join(ROOT, LAYOUTS, SCREEN);
  for (const f of readdirSync(at).filter((n) => n.endsWith('.json'))) {
    const laidOut = JSON.parse(readFileSync(join(at, f), 'utf8')) as { elements?: Element[] };
    const walk = (e: Element): void => {
      if (typeof e.name === 'string' && e.name.startsWith(FOG) && typeof e.fill === 'string') {
        boxes += 1;
        const found = [...e.fill.matchAll(COLOUR)];
        found.forEach((m, i) => (i === found.length - 1 ? flat.add(m.slice(1).map(Number).join(',')) : patches.add(m.slice(1, -1).map(Number).join(','))));
      }
      for (const c of e.children ?? []) walk(c);
    };
    for (const e of laidOut.elements ?? []) walk(e);
  }
  return { flat, patches, boxes };
}

describe('the fog layer of the World Map: one layer that repeats, a working picture of one take (O1425)', { timeout: READS_MS }, () => {
  it('holds in the folder the layer, its record and its script, and nothing else', () => {
    expect(existsSync(dir) ? readdirSync(dir).sort() : []).toEqual([RECORD, said().layer, SCRIPT].sort());
  });

  it('holds the layer as the file its record says, of the take that lies in the tree, not approved', () => {
    const record = said();
    expect(record.status).toBe('not approved');
    expect(record.model).not.toBe('');
    expect(sha(readFileSync(join(ROOT, SRC, record.take)))).toBe(record.take_sha256);
    const file = readFileSync(join(dir, record.layer));
    expect(sizeOf(file, record.layer)).toEqual(record.size);
    expect([record.bytes, record.sha256]).toEqual([file.length, sha(file)]);
  });

  it('holds the colour and the cover as the carried files\' own: the two greys every box of a land\'s fog names, and their cover as the layer\'s mean', () => {
    const record = said();
    const read = carried();
    expect(read.boxes).toBeGreaterThan(0);
    expect(read.boxes).toBe(record.carried.boxes);
    expect([...read.flat]).toEqual([[...record.carried.flat, record.carried.cover].join(',')]);
    expect([...read.patches]).toEqual([record.carried.patches.join(',')]);
    expect(Math.abs(record.cover.mean - record.carried.cover)).toBeLessThanOrEqual(1 / LEVELS);
    // The fog is thinner in places and whole in places: a layer of one cover everywhere would be the flat grey again.
    expect(record.cover.least).toBeLessThan(record.carried.cover);
    expect(record.cover.whole_share).toBeGreaterThan(0);
  });

  it('holds by the record\'s own figures that the layer repeats across and down', () => {
    const { repeats } = said();
    for (const steps of [repeats.rows, repeats.columns]) {
      expect(steps.inside).toBeGreaterThan(0);
      expect(steps.seam).toBeLessThanOrEqual(repeats.seam_at_most * steps.inside);
    }
  });

  it('holds no row of the kit and no word of the kit\'s pack as the layer\'s: no carried file names it and no code of the page lays it', () => {
    const stem = said().layer.replace(/\.[a-z]+$/, '');
    const rows = Object.keys((JSON.parse(readFileSync(join(ROOT, SRC, REGISTER), 'utf8')) as { rows: Record<string, unknown> }).rows);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.includes(stem))).toEqual([]);
    expect(readFileSync(join(ROOT, PACK), 'utf8').includes(stem)).toBe(false);
  });
});
