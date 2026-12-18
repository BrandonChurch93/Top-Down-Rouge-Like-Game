// A PIECE OF THE PAVING LAID WITHOUT ITS NEIGHBOUR SHOWS NO STRAIGHT END OF ITS CUT (the floors' builder's own
// row of Dec 10, 2026, found on the sheet of the bounded grass with the knight riding sideways: at the closer
// start a slab's dark rim ended in a short upright line that stepped a px as the view moved; said to the lead
// in FB32 of 4:12 PM MT with the pick "I open the file next and mend it red first if it is the cut's").
//
// WHAT IS HELD: the field lays the paving as lots of its groups' pieces (the lead's ruling of Dec 6, 2026,
// 10:18 AM MT: "the pieces in place of the groups"; assets-src/floor-la1/pieces.py parts each group along the
// joints between its slabs). A lot holds some of a group's pieces, so a piece often lies with the neighbour it
// was cut from left out, and where the paint of a joint was parted the piece ends where the knife went. That
// end must not read as a knife's: a piece shows no straight upright end and no straight level end longer than
// the longest its own group shows as it was painted. The groups' own ends are the painter's (a slab's corner, a
// tuft of moss): they are the measure, read from the groups' files, and no length is typed here.
//
// AN END, as this file measures it (the test's own words, none a number of the game): a px laid at half or more
// of full paint whose neighbour on one side is laid at less than a quarter of it (or lies off the picture); a
// straight end is such px one after the other in one column (an upright end, its bare side to the left or to the
// right) or in one row (a level end, bare above or below). It is the paint of the file that is read, at the
// file's own px; what a window makes of it at its own px a L is not read here.
//
// AND AS THE PACKER CLEANS IT (row O2869 of work/OWED.md, Dec 11, 2026): the packer does not lay a file's alpha
// as it is: it stretches it (pipeline/art/lib/image.mjs, cleanAlpha), and a px that lies just under the half line
// in the file lies over it in the pack. Found on paving_c_p3 in the pack (paving-cut-end-pack.test.ts, which
// reads the pack and is red until the pack is cut again from these files). So the same rule is asked here a
// second time of each file's paint after the packer's own cleaning, by the packer's own function: the files
// can then not pass while the pack cut from them fails by that step.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cleanAlpha } from '../../../pipeline/art/lib/image.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import meta from '../../../src/world/floors/frames.json';
import { READ_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SRC = join(ROOT, 'assets-src', meta.part);
/** The most a byte of alpha says. */
const FULL = 0xff;
/** A px counts as laid at half or more of full paint. */
const LAID = FULL / 2;
/** Its neighbour counts as bare under this share of the px's own paint. */
const BARE = 1 / 4;

type Picture = { width: number; height: number; data: Uint8Array };
const picture = (frame: string): Picture => decodePng(readFileSync(join(SRC, `${frame}.png`)), frame) as Picture;

/** The longest straight end of a picture: upright (bare to the left or right) and level (bare above or below), in px. */
function ends(img: Picture): { upright: number; level: number } {
  const alpha = (x: number, y: number): number => (x < 0 || y < 0 || x >= img.width || y >= img.height ? 0 : img.data[(y * img.width + x) * 4 + 3]!);
  const end = (x: number, y: number, dx: number, dy: number): boolean => {
    const a = alpha(x, y);
    return a >= LAID && alpha(x + dx, y + dy) < a * BARE;
  };
  let upright = 0;
  let level = 0;
  for (const side of [-1, 1]) {
    for (let x = 0; x < img.width; x++) {
      let run = 0;
      for (let y = 0; y < img.height; y++) {
        run = end(x, y, side, 0) ? run + 1 : 0;
        if (run > upright) upright = run;
      }
    }
    for (let y = 0; y < img.height; y++) {
      let run = 0;
      for (let x = 0; x < img.width; x++) {
        run = end(x, y, 0, side) ? run + 1 : 0;
        if (run > level) level = run;
      }
    }
  }
  return { upright, level };
}

describe("a piece of the paving laid without its neighbour (pieces.py, the lead's ruling of Dec 6, 2026: the pieces in place of the groups)", () => {
  const groups = Object.entries(meta.lots.groups) as [string, { pieces: { frame: string }[] }][];

  it('every group has its pieces, and each piece a file of its own', { timeout: READ_MS }, () => {
    expect(groups.length).toBeGreaterThan(0);
    for (const [name, g] of groups) {
      expect(g.pieces.length, name).toBe((meta.lots.pick.pieces as Record<string, number>)[name]);
      // the file is asked for before any picture is read: a piece without one falls here and throws nothing (row O4464)
      for (const p of g.pieces) expect(existsSync(join(SRC, `${p.frame}.png`)), p.frame).toBe(true);
    }
    // a file of its OWN: no two pieces of the groups name one frame
    const named: string[] = [];
    for (const [, g] of groups) for (const p of g.pieces) named.push(p.frame);
    expect(named.filter((f, i) => named.indexOf(f) !== i), 'the frames that two pieces name').toEqual([]);
  });

  it('shows no straight upright end and no straight level end longer than the longest its own group shows as painted', { timeout: READ_MS }, () => {
    const longer: string[] = [];
    for (const [name, g] of groups) {
      const own = ends(picture(name));
      for (const p of g.pieces) {
        const e = ends(picture(p.frame));
        if (e.upright > own.upright) longer.push(`${p.frame}: an upright end of ${e.upright} px, its group's longest ${own.upright}`);
        if (e.level > own.level) longer.push(`${p.frame}: a level end of ${e.level} px, its group's longest ${own.level}`);
      }
    }
    expect(longer, 'the pieces that end straighter than their group').toEqual([]);
  });

  it('nor after the packer has cleaned its alpha (cleanAlpha): no straight end longer than the longest its own group shows cleaned the same way', { timeout: READ_MS }, () => {
    const cleaned = (frame: string): Picture => cleanAlpha(picture(frame)) as Picture;
    const longer: string[] = [];
    for (const [name, g] of groups) {
      const own = ends(cleaned(name));
      for (const p of g.pieces) {
        const e = ends(cleaned(p.frame));
        if (e.upright > own.upright) longer.push(`${p.frame}: an upright end of ${e.upright} px, its group's longest ${own.upright}`);
        if (e.level > own.level) longer.push(`${p.frame}: a level end of ${e.level} px, its group's longest ${own.level}`);
      }
    }
    expect(longer, 'the pieces that end straighter than their group, as the packer cleans them').toEqual([]);
  });
});
