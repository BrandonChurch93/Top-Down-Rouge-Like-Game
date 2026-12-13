// WHAT STANDS WHOLE IN VIEW UNDER ITS TAG (the map's row O3735).
// THE PLAN: game-plan/rulings/LR511.md l.174, (17)(ae): "a thing is NEW from the moment it is revealed, won or
// granted until it has stood whole in view once in its own place (a tile in its tab, a row in its list); a focus
// or a tap on it counts as that." The lead's g2s235a (3): a new mount whose row got no room wears no tag in that
// view and STAYS NEW; its NEW ends when its tile has stood whole in view once WITH its tag.
// WHAT THIS FILE IS: a reading of bound elements, pure; it changes nothing and asks no deed. It names the tiles
// that wear a tag (./stable-tag `TAG`) and stand, tile and tag both, whole in the page and whole in every
// forebear that shows only what lies inside it, as the lists stand scrolled. What the page does with the names
// is the page's (src/ui/binders/stable.ts `seenControl`).
// THE STORE READS BY IT TOO (the map's row O3821; the lead's g2s245a (3): "(ae) holds for every thing"): its tag
// is a child of its tile, so the one reading is `wholeWith`, which is told what a tile's tag is, and the
// Stable's `wholeUnderTag` is that reading with the Stable's own tag (src/ui/binders/store.ts `stoodWhole`).
import rules from '../../../data/ui/rules.json';
import type { LayoutElement } from '../../layouts';
import { TAG } from './stable-tag';

/** How far a list stands scrolled, in the layout's units, as the page holds it; a list at rest gives nought. */
export type Scrolled = (list: LayoutElement) => number;

/** Less than this of a unit is the arithmetic's own (the composer's HAIR). */
const HAIR = 1e-6;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const SHAPES = rules.shapes as unknown as Record<string, { pt: number[] }>;
const AT_REST: Scrolled = () => 0;

interface Placed { el: LayoutElement; box: number[]; up: Placed[] }
/** Every element that has a box, with its box on the page as the lists stand scrolled, and its boxed forebears. */
function placed(elements: LayoutElement[], scrolled: Scrolled, ox: number, oy: number, up: Placed[], out: Placed[]): Placed[] {
  for (const el of elements) {
    const b = el.box;
    const here: Placed | null = b === undefined ? null : { el, box: [ox + b[X]!, oy + b[Y]!, b[W]!, b[H]!], up };
    if (here !== null) out.push(here);
    // What a list holds moves up by as much as the list stands scrolled.
    placed(el.children ?? [], scrolled, here?.box[X] ?? ox, (here?.box[Y] ?? oy) - scrolled(el), here === null ? up : [...up, here], out);
  }
  return out;
}
/** No side of `b` lies more than a hair outside `o`; a list that scrolls down alone (`clip: "y"`) is asked up and down alone. */
const wholeIn = (o: number[], b: number[], downAlone: boolean): boolean =>
  (downAlone || (b[X]! >= o[X]! - HAIR && b[X]! + b[W]! <= o[X]! + o[W]! + HAIR)) && b[Y]! >= o[Y]! - HAIR && b[Y]! + b[H]! <= o[Y]! + o[H]! + HAIR;
const clips = (el: LayoutElement): boolean => el.clip !== undefined && el.clip !== false;
/** Whole in the page and whole in every forebear that shows only what lies inside it. */
const inView = (p: Placed, page: number[]): boolean => wholeIn(page, p.box, false) && p.up.every((f) => !clips(f.el) || wholeIn(f.box, p.box, f.el.clip === 'y'));

/**
 * The tiles that stand whole in view WITH their tags: of `tiles`, each that wears a tag (the first placed
 * element that `tagOf` owns for that tile) where the tile and the tag both stand whole in view. `shape` is the
 * file's (its page is the data's, src/data/ui/rules.json `shapes`); a shape the data does not hold names
 * nothing. A tile that wears no tag is not named (the lead's g2s235a (3): it stays new).
 */
export function wholeWith(elements: LayoutElement[], tiles: readonly LayoutElement[], tagOf: (tile: LayoutElement, el: LayoutElement) => boolean, shape: string, scrolled: Scrolled = AT_REST): LayoutElement[] {
  const pt = SHAPES[shape]?.pt;
  if (pt === undefined) return [];
  const page = [0, 0, pt[X]!, pt[Y]!];
  const all = placed(elements, scrolled, 0, 0, [], []);
  return tiles.filter((tile) => {
    const at = all.find((p) => p.el === tile), tag = all.find((p) => tagOf(tile, p.el));
    return at !== undefined && tag !== undefined && inView(at, page) && inView(tag, page);
  });
}
/** The Stable's: the tag is an element named by the tag's mark and the tile's name (./stable-tag). */
export function wholeUnderTag(elements: LayoutElement[], tiles: readonly LayoutElement[], shape: string, scrolled: Scrolled = AT_REST): LayoutElement[] {
  return wholeWith(elements, tiles, (tile, el) => el.name === `${TAG}${tile.name}`, shape, scrolled);
}
