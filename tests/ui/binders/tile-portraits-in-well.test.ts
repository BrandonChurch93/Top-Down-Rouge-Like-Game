// The lead's row s2aq (Dec 10, 2026, 10:57 PM MT): THE HEAD PORTRAITS ON THE LOADOUT'S TILES. "the portrait as it
// is, laid to cover the tiles well under its rim, no picture moved"; the test asked: "in the four windows no pixel
// of a portrait lies outside the wells shape, and none of the wells brown shows beside the body", "on the Loadout
// and wherever the same tiles stand (the Stable, the Buy prompt)".
//
// HOW A PORTRAIT IS LAID, AS THE COMPOSER AND THE PAINTER HOLD IT:
//  - a place that keeps its picture, its cut and the fit `cover` is told the portrait's own file and FILLS its
//    rect with it (src/ui/menu-pictures.ts `menuFilling`; src/ui/art-fill.ts): no ground of the tile is left
//    beside it inside that rect;
//  - a place that lies in its tile's well (`well`) is given the whole room inside the tile's rims
//    (src/ui/kit-register.ts `wellOf`), and the item it makes is told its tile, so the painter cuts it to the
//    shape of that tile's well (`wellShape`: the kit's `well_mask`, slanted corners and all; src/ui/paint.ts
//    `wellOver`, held by tests/ui/paint-well.test.ts): no pixel of it lies outside the shape.
// So on a tile of the kit the portrait's item FILLS (cover) the rect `wellOf` gives AND names its tile's well,
// whose shape the register holds: the two halves of the lead's test. On a tile drawn by code (the low tiles of a
// narrow window, a STAND-IN by their own note: no kit row, so no well and no shape) the portrait fills the box
// its layout gives it.
// THE STABLE'S TILES hold the mount's BODY WHOLE (a picture with no cut, laid `contain`; the kit: "THE BODY IS
// OFFERED FOR THE STABLE ALONE", pipeline/art/ui_kit.mjs): a figure cut clear of any ground, which the well's
// brown IS the ground of. PICK (rule 24): they stay whole; this file holds only that each lies inside its tile's
// well as `wellOf` gives it.
// Every expectation is read from the carried files, the binders and the kit's register; nothing of the game is typed.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { bind as bindBuy } from '../../../src/ui/binders/buy_confirm';
import { bind as bindLoadout } from '../../../src/ui/binders/loadout';
import { bind as bindStable } from '../../../src/ui/binders/stable';
import { BODY, portraitOf } from '../../../src/ui/binders/g2/portraits';
import type { Binder } from '../../../src/ui/bind';
import type { Item } from '../../../src/ui/compose';
import { COMMITTED, wellOf, wellShape } from '../../../src/ui/kit-register';
import type { Piece } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import { FIT_FILLS, menuFilling } from '../../../src/ui/menu-pictures';
import type { Rect } from '../../../src/ui/window-rule';
import { boundOf, carried, composedOf, FAMILIES, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

type Shape = Exclude<Item, { kind: 'text' }>;
/** A place with the tile that holds it. */
interface Placed { el: LayoutElement; tile: LayoutElement | undefined }
function* placed(elements: readonly LayoutElement[], tile?: LayoutElement): Generator<Placed> {
  for (const el of elements) { yield { el, tile }; yield* placed(el.children ?? [], el); }
}
/** A tile of the kit whose well has a shape of its own (the row's `well_mask`). */
const shaped = (part: string | undefined): boolean => part !== undefined && COMMITTED.parts[part]?.well_mask !== undefined;
/** The file composed as the page composes it: the kit's wells and cut pieces told (src/app/game.ts `well`, `cut`). */
const composedAs = (of: Carried, bound: LayoutElement[]): Shape[] => composedOf(of.file, bound, {
  well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
  cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
}).items.filter((item): item is Shape => item.kind !== 'text');
const same = (a: Rect, b: Rect): boolean => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
const inside = (a: Rect, b: Rect): boolean => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const NONE = [].length;

/** The screens whose tiles hold a head portrait, each with the binder the page calls. */
const PORTRAITED: readonly { screen: string; bind: Binder }[] = [{ screen: 'loadout', bind: bindLoadout }, { screen: 'buy_confirm', bind: bindBuy }];

describe('a head portrait covers its tile\'s well and is cut to the well\'s shape (the lead\'s s2aq)', () => {
  for (const { screen, bind } of PORTRAITED) {
    it(`${screen}: on a tile of the kit the portrait fills the room inside the rims and names the well it is cut to; on a tile drawn by code it fills its box`, () => {
      const files = carried(screen);
      const inKit = new Map<string, number>(FAMILIES.map((f) => [f, NONE]));
      for (const of of files) {
        const at = `${screen}/${of.name}`;
        const bound = boundOf(bind, screen, of);
        const cuts = [...placed(bound)].filter(({ el }) => portraitOf(el) !== null);
        // No picture moved: every place that cuts a head as carried still does, bound.
        expect(cuts.length, `${at}: the places that cut a head, bound as carried`).toBe([...placed(of.file.elements)].filter(({ el }) => portraitOf(el) !== null).length);
        const items = composedAs(of, bound);
        // The portraits the file's items show, by the file each is drawn from.
        const shown = new Map<string, Shape[]>();
        for (const item of items) {
          if (item.kind !== 'rect' || item.art === undefined) continue;
          shown.set(item.art.address, [...(shown.get(item.art.address) ?? []), item]);
        }
        const asked = new Map<string, Placed[]>();
        for (const cut of cuts) {
          const address = menuFilling(cut.el, of.file.screen_id);
          expect(address, `${at}: ${cut.el.name} is told the portrait's file, filling`).not.toBeNull();
          asked.set(address!, [...(asked.get(address!) ?? []), cut]);
        }
        for (const [address, places] of asked) {
          const drawn = shown.get(address) ?? [];
          expect(drawn.length, `${at}: the items that show ${address}`).toBe(places.length);
          const onKit = places.filter(({ tile }) => shaped(tile?.part));
          const welled = drawn.filter((item) => item.well !== undefined);
          expect(welled.length, `${at}: the items of ${address} told their tile's well`).toBe(onKit.length);
          for (const item of drawn) {
            if (item.kind !== 'rect' || item.art === undefined) continue;
            expect(item.art.fit, `${at}: ${address} fills its rect`).toBe(FIT_FILLS);
          }
          for (const item of welled) {
            const well = item.well!;
            // The tile is one the place stands on, as carried.
            expect(onKit.map(({ tile }) => tile!.part), `${at}: ${address}`).toContain(well.piece.part);
            // Cut to the well's shape: the register holds one for this tile, laid where the tile is.
            expect(wellShape(COMMITTED, well.piece, well.rect), `${at}: ${well.piece.part} has a shape to cut ${address} to`).not.toBeNull();
            // Under the rim, and all of the room inside it: the rect is the well's own, and narrower than the tile.
            const room = wellOf(COMMITTED, well.piece, well.rect);
            expect(same(room, well.rect), `${at}: ${well.piece.part} has rims`).toBe(false);
            expect(inside(room, well.rect), `${at}: ${well.piece.part}`).toBe(true);
            expect(item.rect, `${at}: ${address} lies over the whole well of ${well.piece.part}`).toEqual(room);
          }
          inKit.set(of.family, inKit.get(of.family)! + welled.length);
        }
      }
      // Every family of windows meets the kit's tile somewhere, so the walk above is no empty one.
      for (const family of FAMILIES) expect(inKit.get(family), `${screen}: portraits on a kit tile in the ${family} files`).toBeGreaterThan(NONE);
    }, G2_READS_FILES_MS);
  }

  it('stable: a mount\'s body laid whole on a tile of the kit lies inside that tile\'s well', () => {
    const tiles = new Map<string, number>(FAMILIES.map((f) => [f, NONE]));
    for (const of of carried('stable')) {
      const at = `stable/${of.name}`;
      const bound = boundOf(bindStable, 'stable', of);
      const onKit = [...placed(bound)].filter(({ el, tile }) => el.part !== undefined && el.part.startsWith(BODY) && shaped(tile?.part));
      let tile: Shape | undefined;
      let held = NONE;
      for (const item of composedAs(of, bound)) {
        if (item.piece === undefined) continue;
        if (shaped(item.piece.part)) { tile = item; continue; }
        if (!item.piece.part.startsWith(BODY) || tile === undefined || !inside(item.rect, tile.rect)) continue;
        expect(inside(item.rect, wellOf(COMMITTED, tile.piece!, tile.rect)), `${at}: ${item.piece.part} in the well of ${tile.piece!.part}`).toBe(true);
        held += [item].length;
      }
      expect(held, `${at}: the bodies on kit tiles`).toBe(onKit.length);
      tiles.set(of.family, tiles.get(of.family)! + held);
    }
    for (const family of FAMILIES) expect(tiles.get(family), `stable: bodies on a kit tile in the ${family} files`).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);
});
