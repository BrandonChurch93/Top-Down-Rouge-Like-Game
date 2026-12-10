// ROW O207 OF work/OWED.md, HELD ("compose.ts tells the painter no part: the rect item of an element with a
// `part` is to gain `piece: { part, state, pt }` ...; until then every screen is the stand-in").
//
// tests/ui/piece.test.ts holds that an item that names a part tells its unit and its points. Held here, on
// every carried file, composed as carried in the reference window of its family: an item that tells a piece
// tells its part and a size in points; and where no pane cuts, no layer covers and nothing is hidden, every
// element that names a part is told to the painter as an item of that part, in the element's own state where
// the file states one. A bar's fill that shows no share of its width (its `amount`) lays no item: nothing of
// it is to be drawn. No number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item, Piece } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** A walk that composes every carried file once: twice the least of a test that reads the carried files (tests/ui/compose-stand-in-piece.test.ts sizes its walk so). */
const WALK_MS = READS_FILES_MS + READS_FILES_MS;
const NONE = 0;

function made(file: LayoutFile): Item[] {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}
const pieceOf = (item: Item): Piece | undefined => (item.kind === 'text' ? undefined : item.piece);
/** An element that takes a part of the page out of sight, or lays a layer over it: a file with one is not read for what it lacks. */
const covers = (el: LayoutElement): boolean => (el.clip !== undefined && el.clip !== false) || el.dim !== undefined || el.hidden === true;
/** A bar's fill that shows no share of its width. */
const empty = (el: LayoutElement): boolean => el.amount !== undefined && el.amount <= NONE;
const key = (part: string, state: string | undefined): string => `${part}\n${state ?? ''}`;

describe('row O207: the composer tells the painter the part of an element', () => {
  it('in every carried file an item of a part tells its part and its points; where nothing is cut, covered or hidden every element of a part is told, in its own state', () => {
    let files = NONE, whole = NONE, items = NONE, stated = NONE, asked = NONE, askedStated = NONE;
    const lost: string[] = [];
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      files += 1;
      const pieces = made(file).map(pieceOf).filter((piece): piece is Piece => piece !== undefined);
      for (const piece of pieces) {
        items += 1;
        if (piece.state !== undefined) stated += 1;
        expect([screen, name, piece.part, typeof piece.part === 'string' && piece.part !== '', piece.pt > NONE]).toEqual([screen, name, piece.part, true, true]);
      }
      const elements = everyElement(file);
      if (elements.some(({ el }) => covers(el))) continue;
      whole += 1;
      const parts = new Set(pieces.map((piece) => piece.part));
      const told = new Set(pieces.map((piece) => key(piece.part, piece.state)));
      for (const { el, who } of elements) {
        if (el.part === undefined || empty(el)) continue;
        asked += 1;
        if (!parts.has(el.part)) lost.push(`${screen}/${name}: ${who} names ${el.part}, told by no item`);
        if (el.state === undefined) continue;
        askedStated += 1;
        if (parts.has(el.part) && !told.has(key(el.part, el.state))) lost.push(`${screen}/${name}: ${who} is ${el.part} ${el.state}, told in no item's state`);
      }
    }
    expect(lost).toEqual([]);
    for (const n of [files, whole, items, stated, asked, askedStated]) expect(n).toBeGreaterThan(NONE);
    console.log(`O207-held: ${files} carried files, ${items} items tell a part (${stated} with a state); in the ${whole} files with nothing cut, covered or hidden, ${asked} elements name a part (${askedStated} with a state), each told`);
  }, WALK_MS);
});
