// A HEAD'S CREST GOES WITH ITS BLOCK, OVER A RIDE TOO (the lead's row (5) of Dec 6, 2026, 9:55 PM MT, on reader
// 6's table 27: "on the computer LEVEL UP's words stand 14.0 px LOW in their plate (32 over, 4 under between
// the gold lines)").
//
// READ: the file of the hand lays a crest (two sprigs, a seal, its star) that rises over the top edge of the
// plate of the words; the words stand under the seal. The crest is a top-level piece marked `bleed`, and the
// composer takes every such piece for ground: over a ride it is left out with the stand-in of the field
// (src/ui/compose.ts, `overScene`), so the plate is drawn bare and its words stand low in it. In a window of
// another shape than the family's own it is laid by the ground's transform, off its plate.
//
// THE PLAN (game-plan/rulings/LR515.md (e), by P2C-170 (b)): "(1) A ground is a top-level piece marked `bleed`
// or `dim` that covers the whole design window ... (2) A smaller piece marked `bleed`: in a layout that lies
// over the field it is the field's and takes the ground's transform; in a layout of blocks it goes with its
// block".
//
// Held here, over every carried file of every folder that lays such a piece made wholly of the kit's parts
// (found by reading; none is named):
//   1. OVER A RIDE, in the family's own window: every part of the piece is drawn, where its block lays it;
//   2. IN A WINDOW OF ANOTHER SHAPE (twice as wide): the same, by the block's transform;
//   3. KEPT: the stand-in of the field and a placeholder of a painting or of an effect (a filled box with its
//      words) are drawn by no file over a ride.
// No length is typed: every place is the file's own box through the rule's own `blockRect`.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, type Item } from '../../src/ui/compose';
import { COMMITTED, wellOf, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { blockRect, layoutWindowAs, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect, WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { ready, WHOLE_PX } from './warning-walk';

/** Every carried file of every folder is read and those that lay such a piece composed three times: the test's own limit, in ms. */
const READS_FILES_MS = 480_000;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const HALVES = 2;
/** The other shape: the family's own window, this many times as wide. */
const WIDER = 2;
const X = 0, Y = 1, W = 2, H = 3;

const kids = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const all = (el: LayoutElement): LayoutElement[] => kids(el).flatMap((kid) => [kid, ...all(kid)]);
/** A top-level piece marked `bleed` that is smaller than the design window and made wholly of the kit's parts. */
function ofKit(el: LayoutElement, family: Family): boolean {
  const ref = referenceSize(family);
  if (el.bleed !== true || el.dim !== undefined || el.box === undefined || kids(el).length === 0) return false;
  if (el.box[W]! >= ref.width && el.box[H]! >= ref.height) return false;
  if (el.part !== undefined || el.fill !== undefined || el.picture !== undefined) return false;
  return all(el).every((kid) => kid.part !== undefined && kid.box !== undefined);
}
/** A top-level placeholder: a filled box marked `bleed`, with its words. */
const placeholder = (el: LayoutElement): boolean => el.bleed === true && el.dim === undefined && el.fill !== undefined && kids(el).some((kid) => kid.text !== undefined);
/** The parts of a piece, each with its box in the file's own frame. */
function partsOf(el: LayoutElement, at = { x: 0, y: 0 }): { part: string; box: Rect }[] {
  const x = at.x + el.box![X]!;
  const y = at.y + el.box![Y]!;
  const own = el.part === undefined ? [] : [{ part: el.part, box: { x, y, width: el.box![W]!, height: el.box![H]! } }];
  return [...own, ...kids(el).flatMap((kid) => partsOf(kid, { x, y }))];
}
const middle = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / HALVES, y: r.y + r.height / HALVES });
const near = (a: Rect, b: Rect): boolean => Math.abs(middle(a).x - middle(b).x) <= WHOLE_PX && Math.abs(middle(a).y - middle(b).y) <= WHOLE_PX && Math.abs(a.width - b.width) <= WHOLE_PX + WHOLE_PX;

interface Read { folder: string; name: string; file: LayoutFile; family: Family }

describe('a head\'s crest goes with its block, over a ride too', () => {
  let files: Read[] = [];
  const windowOf = (family: Family, wider: number): WindowLayout => {
    const ref = referenceSize(family);
    return layoutWindowAs({ name: null, width: ref.width * ref.pxPerPt * wider, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) }, family);
  };
  const drawn = (file: LayoutFile, lay: WindowLayout, overScene: boolean): Item[] => compose(file, lay, {
    overScene, words, nameOf, deviceScale: referenceSize(lay.family).pxPerPt,
    cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
    well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
  }).items;
  const answers = (items: Item[], part: string, want: Rect): boolean => items.some((item) => item.kind !== 'text' && item.piece?.part === part && near(item.rect, want));
  /**
   * The parts of the file's pieces that no drawn item answers, where the block lays them. Judged: the parts
   * the family's own window draws over no ride (there the ground's transform and the block's are one, so it
   * is what the file lays; a part a window that pans holds out of sight is drawn by none and judged by none).
   */
  const missing = (of: Read, lay: WindowLayout, items: Item[]): unknown[] => {
    const off: unknown[] = [];
    const own = windowOf(of.family, 1);
    const asLaid = drawn(of.file, own, false);
    for (const el of of.file.elements.filter((it) => ofKit(it, of.family))) {
      for (const { part, box } of partsOf(el)) {
        if (!answers(asLaid, part, blockRect(own, box))) continue;
        const want = blockRect(lay, box);
        if (!answers(items, part, want)) off.push([of.folder, of.name, el.name, part]);
      }
    }
    return off;
  };

  beforeAll(async () => {
    await ready();
    for (const folder of readdirSync(LAYOUTS, { withFileTypes: true }).filter((it) => it.isDirectory()).map((it) => it.name).sort()) {
      for (const name of readdirSync(new URL(`${folder}/`, LAYOUTS)).filter((it) => it.endsWith('.json')).sort()) {
        const file = JSON.parse(readFileSync(new URL(`${folder}/${name}`, LAYOUTS), 'utf8')) as LayoutFile;
        if (!Array.isArray(file.elements) || file.over_field === true) continue;
        const family = file.shape as Family;
        if (file.elements.some((el) => ofKit(el, family) || placeholder(el))) files.push({ folder, name, file, family });
      }
    }
  }, READS_FILES_MS);

  it('stands on files: the hand lays such a piece, and so do other folders', () => {
    const folders = new Set(files.filter((of) => of.file.elements.some((el) => ofKit(el, of.family))).map((of) => of.folder));
    expect(folders.has('level_up')).toBe(true);
    expect(folders.size).toBeGreaterThan(1);
    expect(files.some((of) => of.file.elements.some(placeholder))).toBe(true);
  }, READS_FILES_MS);

  it('OVER A RIDE: every part of the piece is drawn where its block lays it', () => {
    const off: unknown[] = [];
    for (const of of files) { const lay = windowOf(of.family, 1); off.push(...missing(of, lay, drawn(of.file, lay, true))); }
    expect(off).toEqual([]);
  }, READS_FILES_MS);

  it('IN A WINDOW OF ANOTHER SHAPE: the piece stands by its block\'s transform, over a ride and over none', () => {
    const off: unknown[] = [];
    for (const of of files) {
      const lay = windowOf(of.family, WIDER);
      off.push(...missing(of, lay, drawn(of.file, lay, true)), ...missing(of, lay, drawn(of.file, lay, false)));
    }
    expect(off).toEqual([]);
  }, READS_FILES_MS);

  it('KEPT: no placeholder of a painting or of an effect is drawn over a ride', () => {
    const off: unknown[] = [];
    for (const of of files) {
      const said = of.file.elements.filter(placeholder).flatMap((el) => kids(el).map((kid) => kid.text).filter((text): text is string => text !== undefined));
      if (said.length === 0) continue;
      const items = drawn(of.file, windowOf(of.family, 1), true);
      for (const text of said) if (items.some((item) => item.kind === 'text' && item.text === text)) off.push([of.folder, of.name, text]);
    }
    expect(off).toEqual([]);
  }, READS_FILES_MS);
});
