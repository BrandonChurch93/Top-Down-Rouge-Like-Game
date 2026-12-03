// What the composer tells the painter of a kit part (G3's asks of PAINT 2, src/ui/kit-register.ts `Piece`): an
// element's part with the layout's unit and the element's own `slice_pt` and `floor`; an icon standing alone as
// one item of the icon's own box that names the icon as its part and draws nothing itself. Where the kit has the
// icon cut (`cut`), no stand-in face is laid for it.
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The time a walk of every carried file may take, in ms: a test's patience under a full run, not a number of the game. */
const WALK_MS = 60_000;

function made(file: LayoutFile, cut?: (part: string) => boolean): Item[] {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, ...(cut ? { cut } : {}) }).items;
}
type Shape = Item & { kind: 'rect' | 'ellipse' | 'ring' };
const shapes = (items: Item[]): Shape[] => items.filter((i): i is Shape => i.kind !== 'text');

describe('the parts the composer tells the painter', () => {
  it('a part\'s item carries the layout\'s unit, and the element\'s own slice_pt and floor where the file gives them', () => {
    let bands = 0, floors = 0, parts = 0;
    for (const screen of screenFolders()) {
      for (const { name, file } of layoutsOf(screen)) {
        const els = everyElement(file).map(({ el }) => el).filter((el) => el.part !== undefined);
        if (els.length === 0) continue;
        const pieces = shapes(made(file)).map((i) => i.piece).filter((p) => p !== undefined && els.some((el) => el.part === p.part));
        for (const piece of pieces) {
          parts += 1;
          expect(piece!.unit, `${screen}/${name}: ${piece!.part}`).toBeGreaterThan(0);
          expect(piece!.pt, `${screen}/${name}: ${piece!.part}`).toBeGreaterThan(0);
        }
        for (const el of els) {
          if (el.slice_pt !== undefined && pieces.some((p) => p!.part === el.part)) { bands += 1; expect(pieces.some((p) => p!.part === el.part && p!.slice_pt === el.slice_pt), `${screen}/${name}: ${el.name}'s band`).toBe(true); }
          if (el.floor !== undefined && pieces.some((p) => p!.part === el.part)) { floors += 1; expect(pieces.some((p) => p!.part === el.part && p!.floor === el.floor), `${screen}/${name}: ${el.name}'s floor`).toBe(true); }
        }
      }
    }
    console.log(`pieces: ${parts} items name a part; ${bands} elements give their own band, ${floors} their own floor, each told`);
    expect(bands).toBeGreaterThan(0);
    expect(floors).toBeGreaterThan(0);
  }, WALK_MS);

  it('an icon standing alone is one item of its own box that draws nothing; where the kit has it cut, no stand-in face is laid', () => {
    let icons = 0;
    for (const screen of screenFolders()) {
      for (const { name, file } of layoutsOf(screen)) {
        const alone = everyElement(file).map(({ el }) => el).filter((el) => el.icon !== undefined && el.text_key === undefined && el.text === undefined);
        if (alone.length === 0) continue;
        const names = new Set(alone.map((el) => el.icon!));
        const clipped = everyElement(file).some(({ el }) => el.clip !== undefined && el.clip !== false);
        const plain = shapes(made(file));
        const cut = shapes(made(file, (part) => names.has(part)));
        // The icon's own item: it has no face (an element whose `part` is an icon's name is a part, with a face).
        const own = (i: Shape): boolean => i.piece !== undefined && names.has(i.piece.part) && i.fill === null && i.stroke === null;
        const told = plain.filter(own);
        for (const item of told) {
          icons += 1;
          expect(item.kind, `${screen}/${name}: ${item.piece!.part}`).toBe('rect');
          // A square, where no list that scrolls cuts it to its sight.
          if (!clipped) expect(item.rect.width, `${screen}/${name}: ${item.piece!.part} is its icon's square`).toBeCloseTo(item.rect.height);
        }
        // Every icon of the file, but one a list that scrolls holds out of its sight.
        if (!clipped) for (const icon of names) expect(told.some((i) => i.piece!.part === icon), `${screen}/${name}: ${icon} is told`).toBe(true);
        // Cut: the same told items, and fewer faces (each icon's stand-in is gone).
        expect(cut.filter(own).length, `${screen}/${name}`).toBe(told.length);
        if (told.length > 0) expect(cut.length, `${screen}/${name}: the stand-in faces are left out`).toBeLessThan(plain.length);
      }
    }
    console.log(`pieces: ${icons} icons standing alone are told to the painter by their own box`);
    expect(icons).toBeGreaterThan(0);
  }, WALK_MS);
});
