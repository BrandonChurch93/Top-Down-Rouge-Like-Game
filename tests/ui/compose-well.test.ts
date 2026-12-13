// A bar's fill lies in the well of its track (src/ui/compose.ts option `well`; G3's ask of Dec 3, 2026, 10:33 AM
// MT: "`wellOf(register, track's piece, track's rect)` for a bar's fill where the track has a picture").
// research/round7/compose/SCHEMA.md l.544: "a bar fill cut to the shape of its track's well. The element is a
// child of the track ... and it has no `box` (or the track's whole box) ... `amount` runs over the well from tip
// to tip". The well is read from the register the painter draws by; nothing of it is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { COMMITTED, NO_KIT, wellOf, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

/** A file composed with its lists moved as `scroll` says: the items, and the lists that scroll. */
function moved(file: LayoutFile, scroll: Record<string, number>): { items: Item[]; scrolls: { name: string; over: number }[] } {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const out = compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll, well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect) });
  return { items: out.items, scrolls: out.scrolls };
}

function composed(file: LayoutFile, register: KitRegister | null): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const well = register === null ? {} : { well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, ...well }).items;
}
const partOf = (item: Item | undefined): string | null => (item !== undefined && item.kind !== 'text' && item.piece !== undefined ? item.piece.part : null);
const pieceOf = (item: Item): Piece => (item as { piece: Piece }).piece;
const same = (a: Rect, b: Rect): boolean => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));

describe('a bar\'s fill in its track\'s well', () => {
  it('in every carried file: where the kit has the track\'s picture with a well the fill lies in it, its share of the well\'s width from the left tip; elsewhere it lies as before', () => {
    let fills = 0, inWell = 0, asBefore = 0;
    const tracksWithWell = new Set<string>(), tracksWithout = new Set<string>();
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      // The parts of the fills that ask a well, and of the tracks they are children of, as the file names them.
      const fillParts = new Set<string>(), trackParts = new Set<string>();
      for (const { el, outer } of everyElement(file)) {
        if (el.well !== true) continue;
        const track = outer[outer.length - 1];
        expect(track?.part, `${screen}/${name} "${el.name}": a fill is the child of a track that is a part`).toBeDefined();
        expect(el.part, `${screen}/${name} "${el.name}": a fill is a part`).toBeDefined();
        fillParts.add(el.part!);
        trackParts.add(track!.part!);
      }
      if (fillParts.size === 0) continue;
      const plain = composed(file, null), kit = composed(file, COMMITTED), none = composed(file, NO_KIT);
      expect(kit.length, `${screen}/${name}: the well moves a fill and lays or drops nothing`).toBe(plain.length);
      let track = -1;
      for (let i = 0; i < kit.length; i += 1) {
        const part = partOf(kit[i]);
        // With no pack in the tree (the stand-in tree) every item lies as with no `well` given.
        expect(same(none[i]!.rect, plain[i]!.rect), `${screen}/${name} item ${i}: no kit, no change`).toBe(true);
        if (part !== null && trackParts.has(part)) track = i;
        if (part === null || !fillParts.has(part)) {
          expect(same(kit[i]!.rect, plain[i]!.rect), `${screen}/${name} item ${i} ${part}: only a fill moves`).toBe(true);
          expect((kit[i] as { well?: unknown }).well, `${screen}/${name} item ${i} ${part}: only a fill names a track`).toBeUndefined();
          continue;
        }
        expect(track, `${screen}/${name} item ${i} ${part}: a fill follows its track`).toBeGreaterThanOrEqual(0);
        fills += 1;
        const where = `${screen}/${name} ${part} in ${partOf(kit[track])}`;
        const box = kit[track]!.rect, fill = kit[i]!.rect, before = plain[i]!.rect;
        // The fill's item names its track for the painter: the track's piece and the rect the track is drawn in, whole.
        const told = (kit[i] as { well?: { piece: Piece; rect: Rect } }).well;
        expect(told?.piece, `${where}: the fill tells its track's piece`).toEqual(pieceOf(kit[track]!));
        expect(told !== undefined && same(told.rect, box), `${where}: the fill tells its track's rect ${JSON.stringify(told?.rect)} of ${JSON.stringify(box)}`).toBe(true);
        const inner = wellOf(COMMITTED, pieceOf(kit[track]!), box);
        if (same(inner, box)) {
          // No picture of the track, or a picture with no well: the fill lies as it did.
          expect(same(fill, before), `${where}: no well, no change`).toBe(true);
          tracksWithout.add(partOf(kit[track])!);
          asBefore += 1;
          continue;
        }
        tracksWithWell.add(partOf(kit[track])!);
        inWell += 1;
        // The well is inside the track as drawn, and the fill is in the well: its left tip, its top and its height.
        expect(inner.x >= box.x && inner.y >= box.y && inner.x + inner.width <= box.x + box.width + 1e-9 && inner.y + inner.height <= box.y + box.height + 1e-9, `${where}: the well is inside the track`).toBe(true);
        expect(near(fill.x, inner.x) && near(fill.y, inner.y) && near(fill.height, inner.height), `${where}: fill ${JSON.stringify(fill)} in well ${JSON.stringify(inner)}`).toBe(true);
        // Its amount is its share of the track's width before; the same share of the well's width now (tip to tip).
        expect(before.x === box.x && before.y === box.y && before.height === box.height, `${where}: before, the fill lay on the track's whole box`).toBe(true);
        expect(near(fill.width, inner.width * (before.width / box.width)), `${where}: width ${fill.width} of well ${inner.width}, share ${before.width / box.width}`).toBe(true);
      }
    }
    console.log(`fills in a well: ${fills} drawn fills in the carried files; ${inWell} lie in the well of the kit's picture of their track (${[...tracksWithWell].sort().join(', ') || 'none'}); ${asBefore} lie as before, their track has no picture with a well (${[...tracksWithout].sort().join(', ') || 'none'})`);
    expect(fills).toBeGreaterThan(0);
    expect(inWell + asBefore).toBe(fills);
  }, patience('wellEveryFill'));

  it('a track with its fill laid in a list that scrolls: with the list moved the fill tells the rect its track is drawn in, moved as far', () => {
    // No carried file lays a bar in a list that scrolls, so one is made of a carried file: its own track, with its
    // fill, is laid again as the first row of its own list that scrolls. Nothing of the bar or the list is typed here.
    let made = 0, lists = 0, bars = 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const bar = everyElement(file).find(({ el }) => el.part !== undefined && el.box !== undefined && (el.children ?? []).some((c) => c.well === true && (c.amount ?? 0) > 0));
      const still = moved(file, {});
      const list = still.scrolls.find((l) => everyElement(file).some(({ el }) => el.name === l.name && el.clip === 'y'));
      if (bar === undefined || list === undefined) continue;
      lists += 1;
      const copy = JSON.parse(JSON.stringify(file)) as LayoutFile;
      const row = everyElement(copy).find(({ el }) => el.name === list.name && el.clip === 'y')!.el;
      const { pin: _pin, ...track } = JSON.parse(JSON.stringify(bar.el)) as LayoutElement & { pin?: unknown };
      const [, , w, h] = track.box as [number, number, number, number];
      row.children = [{ ...track, name: `${track.name} in the list`, box: [0, 0, w, h] }, ...(row.children ?? [])];
      const fillsOf = (items: Item[]): { told: { piece: Piece; rect: Rect }; track: Rect }[] => items.flatMap((item, i) => {
        const told = (item as { well?: { piece: Piece; rect: Rect } }).well;
        if (told === undefined) return [];
        let at = i - 1;
        while (at >= 0 && partOf(items[at]) !== told.piece.part) at -= 1;
        expect(at, `${screen}/${name} item ${i}: the fill's track`).toBeGreaterThanOrEqual(0);
        return [{ told, track: items[at]!.rect }];
      });
      const top = moved(copy, {});
      const over = top.scrolls.find((l) => l.name === list.name)?.over ?? 0;
      expect(over, `${screen}/${name}: the list still scrolls`).toBeGreaterThanOrEqual(1);
      // Moved by less than the bar is high, so the bar is cut by the list's window and not gone from it.
      const before = fillsOf(top.items);
      const laid = before.find((f) => !fillsOf(still.items).some((s) => same(s.told.rect, f.told.rect)));
      expect(laid, `${screen}/${name}: the bar laid in the list is drawn`).toBeDefined();
      const by = Math.min(over, laid!.track.height / 2);
      const after = fillsOf(moved(copy, { [list.name]: by }).items);
      for (const f of [...before, ...after]) expect(same(f.told.rect, f.track), `${screen}/${name}: told ${JSON.stringify(f.told.rect)}, the track stands at ${JSON.stringify(f.track)}`).toBe(true);
      // The bars in the list (the one laid here and the list's own) are the fills whose tracks moved, each up as far as the list did.
      const gone = before.filter((b) => !after.some((a) => same(a.told.rect, b.told.rect)));
      const come = after.filter((a) => !before.some((b) => same(a.told.rect, b.told.rect)));
      expect(gone.length, `${screen}/${name}: a bar moved with its list`).toBeGreaterThan(0);
      expect(come.length, `${screen}/${name}: no bar is lost by the move`).toBe(gone.length);
      for (const g of gone) expect(come.some((c) => c.told.rect.x === g.told.rect.x && near(g.told.rect.y - c.told.rect.y, by)), `${screen}/${name}: the bar at ${JSON.stringify(g.told.rect)} moved up by ${by}`).toBe(true);
      bars += gone.length;
      made += 1;
    }
    console.log(`a bar laid in a list that scrolls: ${made} of ${lists} carried files that hold a bar with a fill and a list that scrolls; ${bars} bars moved with their list, each fill telling its track's rect before and after`);
    expect(made).toBeGreaterThan(0);
    expect(made).toBe(lists);
  }, patience('wellInList'));
});
