// The walk of the turned elements of the carried files (src/ui/layouts.ts `rotate`), for the tests of the turn
// (tests/ui/turned-pieces.test.ts, tests/ui/turned-groups.test.ts; O1280, the lead's ruling of Dec 5, 2026,
// 4:22 AM MT). Each turned element is read alone: the file is composed with no turn at all, with that one
// element's turn, and with that one element at half its strength, which marks the items that are its own
// (an element's strength reaches its own items and its children's, and no other's).
// No number of the game is typed: the turns and the boxes are the files' own.
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Rect } from '../../src/ui/window-rule';
import { composedOf } from './binders/g2-kit';
import { everyElement, layoutsOf } from './fit/walk';

/** Less than this of a pixel is the arithmetic's own. */
export const NEAR = 1e-6;
export type Point = { x: number; y: number };
export const middle = (r: Rect): Point => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
export const at = (a: Point, b: Point): boolean => Math.abs(a.x - b.x) < NEAR && Math.abs(a.y - b.y) < NEAR;

/** One turned element of a carried file, read alone. */
export interface Turned {
  screen: string; file: string; who: string;
  /** The element as its file has it. */
  el: LayoutElement;
  /** Its turn, in degrees clockwise. */
  turn: number;
  /** The element stands inside another turned element. */
  nested: boolean;
  /** The file composed with no turn at all. */
  plain: Item[];
  /** The file composed with this element's turn alone. */
  alone: Item[];
  /** Which items are the element's own and its children's, by their place in the two lists. */
  mine: number[];
  /** The file composed with a face added to the element and no turn: the first of its items is its box, in px. */
  boxed: () => Rect;
}

const turnOf = (el: LayoutElement): number => (el.rotate !== undefined && el.rotate !== 0 ? el.rotate : 0);
const itemsOf = (file: LayoutFile, elements: LayoutElement[]): Composed => composedOf(file, elements);
/** A face of the test's own, laid on an element to read its box: any colour will do. */
const MARK = '#000';

/** Every turned element of one screen's carried files, each read alone; `kids` picks the ones with children or the ones with none. */
export function turnedOf(screen: string, kids: boolean): { files: number; turned: Turned[] } {
  const out: Turned[] = [];
  let files = 0;
  for (const { file, name } of layoutsOf(screen)) {
    files += 1;
    const told = everyElement(file);
    if (!told.some(({ el }) => turnOf(el) !== 0)) continue;
    const bare = structuredClone(file.elements);
    const copy = everyElement({ ...file, elements: bare });
    for (const { el } of copy) delete el.rotate;
    let plain: Item[] | null = null;
    told.forEach(({ el, who, outer }, i) => {
      const turn = turnOf(el);
      if (turn === 0 || (el.children !== undefined && el.children.length > 0) !== kids) return;
      plain ??= itemsOf(file, bare).items;
      const twin = copy[i]!.el;
      twin.rotate = turn;
      const alone = itemsOf(file, bare).items;
      delete twin.rotate;
      const was = twin.opacity;
      twin.opacity = (was ?? 1) / 2;
      const marked = itemsOf(file, bare).items;
      if (was === undefined) delete twin.opacity; else twin.opacity = was;
      const base = plain;
      const mine = marked.length === base.length ? base.flatMap((item, at) => (item.alpha !== marked[at]!.alpha ? [at] : [])) : [];
      const boxed = (): Rect => {
        const keep = { fill: twin.fill, part: twin.part, picture: twin.picture, icon: twin.icon };
        Object.assign(twin, { fill: MARK });
        delete twin.part; delete twin.picture; delete twin.icon;
        const faced = itemsOf(file, bare).items;
        for (const [key, value] of Object.entries(keep)) if (value === undefined) delete (twin as unknown as Record<string, unknown>)[key]; else (twin as unknown as Record<string, unknown>)[key] = value;
        const first = faced.findIndex((item, at) => base[at] === undefined || JSON.stringify(item) !== JSON.stringify(base[at]));
        return faced[first]!.rect;
      };
      out.push({ screen, file: name, who, el, turn, nested: outer.some((o) => turnOf(o) !== 0), plain: base, alone, mine, boxed });
    });
  }
  return { files, turned: out };
}

/** An item with what tells its turn taken off: what is left is the item as it stands with no turn. */
export function upright(item: Item): Item {
  const bare = { ...item } as Record<string, unknown>;
  delete bare.turn;
  delete bare.about;
  return bare as unknown as Item;
}

/** A round mark that stands on a point: turned about that point it is the same picture. */
export const roundAt = (item: Item, point: Point): boolean =>
  (item.kind === 'ellipse' || item.kind === 'ring') && item.wash === undefined && Math.abs(item.rect.width - item.rect.height) < NEAR && at(middle(item.rect), point);
