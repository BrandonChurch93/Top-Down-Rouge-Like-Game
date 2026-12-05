// A picture of a carried layout that stands in for a piece the kit has since cut is laid as that piece
// (src/ui/compose.ts, `standInPart`). The carried layouts are byte copies of the planning's and are not
// edited: where one names a picture `standin_<name>` ("STAND-IN ... until the kit has ..."; the kit's tool,
// pipeline/art/ui_kit.mjs, OFFERED, reads the same note) and the kit's register holds a part of that name with
// dots for its underscores, the element is told to the painter as that part, in the layout's own box. Before
// this the element was a picture that named no item at a file's top level, and such a one is not drawn: the
// screens showed nothing in its place (the lead's row for T48 of Dec 5, 2026, 4:58 AM MT; kit register,
// KIT 24: "the carried layouts name a file that is not there ... so the game draws no chest").
//
// What is held, on every carried file that names such a picture, in its own window family and Text size:
// (1) the piece is told once for each such element, in the place a part of that name in the same box takes;
// (2) NO BOX GROWS (the lead's rule for the piece): the register lays it whole, at its own shape, inside the box;
// (3) its face is clear and has no rim, so nothing is drawn in its place while the picture is not held;
// (4) nothing else of the composed screen changes; and where the kit has not cut the part, nothing is told, as before.
// The screens are found by the files themselves and held to the register's own `awaited_by`. No number of the
// game and no name of a piece is typed here.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Composed, Item } from '../../src/ui/compose';
import { lay, readRegister, REGISTER_FILE } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import type { Held } from './fit/walk';

/** A walk over every carried file of the screens that await a piece, composed four times each: twice the least of a test that reads the carried files. */
const WALK_MS = READS_FILES_MS + READS_FILES_MS;
const NEAR = 6; // digits a place in the window is held to
/** A hair a laid picture may stand over its box by the arithmetic of a division, in pixels. */
const HAIR = 1e-6;

/** How a carried layout names the picture that stands in for a piece: the file's name begins so. */
const STAND_IN = 'standin_';
const stem = (picture: string): string => picture.slice(picture.lastIndexOf('/') + 1).replace(/\.[a-z0-9]+$/, '');
/** The part a picture stands in for by its name, or null: a picture that is no stand-in. */
const partOf = (picture: string | undefined): string | null => (picture !== undefined && stem(picture).startsWith(STAND_IN) ? stem(picture).slice(STAND_IN.length).replaceAll('_', '.') : null);

const RAW = JSON.parse(readFileSync(REGISTER_FILE, 'utf8')) as { parts: Record<string, { awaited_by?: string[] }> };
const { register } = readRegister(RAW);
const has = (part: string): boolean => register.parts[part] !== undefined;

/** The carried files that name a stand-in of a part the register holds, with the places of those elements in the file's own order. */
interface Asking { held: Held; at: { index: number; part: string }[] }
const ASKING: Asking[] = screenFolders().flatMap((screen) => layoutsOf(screen)).map((held) => ({
  held,
  at: everyElement(held.file).flatMap(({ el }, index) => {
    const part = partOf(el.picture);
    return part !== null && has(part) ? [{ index, part }] : [];
  }),
})).filter((asking) => asking.at.length > 0);

function composed(file: LayoutFile, cut: (part: string) => boolean): { made: Composed; pxPerUnit: number } {
  const ref = referenceSize(file.shape);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: file.shape !== 'computer', insets: referenceInsets(file.shape) };
  const lay = layoutWindow(win);
  return { made: compose(file, lay, { overScene: true, words, nameOf, deviceScale: win.deviceScale, cut }), pxPerUnit: lay.pxPerUnit };
}
/** A copy of a file with some of its elements changed, each found by its place in the file's own order. */
function changed(file: LayoutFile, at: readonly { index: number; part: string }[], change: (el: LayoutElement, part: string) => void): LayoutFile {
  const copy = JSON.parse(JSON.stringify(file)) as LayoutFile;
  const all = everyElement(copy);
  for (const { index, part } of at) change(all[index]!.el, part);
  return copy;
}
const pieceOf = (item: Item): { part: string } | undefined => (item as { piece?: { part: string } }).piece;
type Box = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;

describe('a picture that stands in for a piece the kit has cut is laid as that piece', () => {
  it('the screens whose files name such a picture are the ones the register says await the piece', () => {
    expect(ASKING.length).toBeGreaterThan(0);
    const screens = new Map<string, Set<string>>();
    for (const { held, at } of ASKING) for (const { part } of at) screens.set(part, (screens.get(part) ?? new Set<string>()).add(held.screen));
    for (const [part, found] of screens) expect({ part, screens: [...found].sort() }).toEqual({ part, screens: [...(RAW.parts[part]!.awaited_by ?? [])].sort() });
  }, READS_FILES_MS);

  it('every such file tells the piece once for each element, where a part of that name in the same box stands, with a clear face and no rim; the register lays it whole inside the box', () => {
    for (const { held, at } of ASKING) {
      const who = `${held.screen}/${held.name}`;
      const { made } = composed(held.file, has);
      // The same file with each such element a part by its own word: where the composer puts a part of that box.
      const twin = composed(changed(held.file, at, (el, part) => { delete el.picture; delete el.fit; el.part = part; }), has).made;
      for (const part of new Set(at.map((one) => one.part))) {
        const told = made.items.filter((item): item is Box => item.kind === 'rect' && pieceOf(item)?.part === part);
        const asked = twin.items.filter((item): item is Box => item.kind === 'rect' && pieceOf(item)?.part === part);
        expect({ who, part, told: told.length }).toEqual({ who, part, told: at.filter((one) => one.part === part).length });
        expect(asked.length).toBe(told.length);
        told.forEach((item, i) => {
          const twinned = asked[i]!;
          expect(item.rect.x).toBeCloseTo(twinned.rect.x, NEAR);
          expect(item.rect.y).toBeCloseTo(twinned.rect.y, NEAR);
          expect(item.rect.width).toBeCloseTo(twinned.rect.width, NEAR);
          expect(item.rect.height).toBeCloseTo(twinned.rect.height, NEAR);
          expect(item.rect.width).toBeGreaterThan(0);
          expect(item.rect.height).toBeGreaterThan(0);
          expect(item.piece).toEqual(twinned.piece);
          expect(item.alpha).toBe(twinned.alpha);
          // A clear face with no rim: nothing is drawn there while the kit does not hold the picture.
          expect(item.fill?.alpha ?? 0).toBe(0);
          expect(item.stroke).toBeNull();
          expect(item.art).toBeUndefined();
          // NO BOX GROWS: the register lays the picture whole, at its own shape, inside the layout's own box.
          const laid = lay(register, item.piece, item.rect);
          expect({ who, part, kind: laid.kind }).toEqual({ who, part, kind: 'whole' });
          if (laid.kind !== 'whole') return;
          expect(laid.x).toBeGreaterThanOrEqual(item.rect.x - HAIR);
          expect(laid.y).toBeGreaterThanOrEqual(item.rect.y - HAIR);
          expect(laid.x + laid.width).toBeLessThanOrEqual(item.rect.x + item.rect.width + HAIR);
          expect(laid.y + laid.height).toBeLessThanOrEqual(item.rect.y + item.rect.height + HAIR);
          const row = register.parts[part]!;
          expect(laid.width / laid.height).toBeCloseTo(row.size[0] / row.size[1], NEAR);
          // As large as the box holds: it reaches two facing sides of it.
          expect(Math.max(laid.width / item.rect.width, laid.height / item.rect.height)).toBeCloseTo(1, NEAR);
        });
      }
    }
  }, WALK_MS);

  it('nothing else of the composed screen changes; and where the kit has not cut the part nothing is told, as before', () => {
    for (const { held, at } of ASKING) {
      const who = `${held.screen}/${held.name}`;
      const parts = new Set(at.map((one) => one.part));
      const without = composed(changed(held.file, at, (el) => { el.hidden = true; }), has).made;
      const { made } = composed(held.file, has);
      const rest = made.items.filter((item) => !(item.kind === 'rect' && parts.has(pieceOf(item)?.part ?? '')));
      expect({ who, items: rest.length }).toEqual({ who, items: without.items.length });
      expect(rest).toEqual(without.items);
      expect(made.controls).toEqual(without.controls);
      expect(made.scrolls).toEqual(without.scrolls);
      // A kit that has every part but these: the element is not drawn, as a top-level picture that names no item is not.
      const lacking = (part: string): boolean => has(part) && !parts.has(part);
      const before = composed(held.file, lacking).made;
      const beforeWithout = composed(changed(held.file, at, (el) => { el.hidden = true; }), lacking).made;
      expect(before.items.some((item) => parts.has(pieceOf(item)?.part ?? ''))).toBe(false);
      expect({ who, items: before.items.length }).toEqual({ who, items: beforeWithout.items.length });
      expect(before.items).toEqual(beforeWithout.items);
    }
  }, WALK_MS);
});
