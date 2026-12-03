// An icon beside words (R58 of the kit's painter; research/round7/compose/SCHEMA.md l.122 to l.124 and l.136,
// compose.py l.1373 to l.1396): the icon and the words are one group, `gap` apart, placed in the word's room by
// the word's `align` (side `top`: the icon over the words, the group placed by `valign`). The composer tells the
// icon's height, gap and side on the word (compose.ts `Beside`); where the two lie hangs on the width of the
// words as drawn, so the sums are here for the painter. No Pixi and no number of the game: plain sums.
import { rowOf, type KitRegister, type Piece } from './kit-register';
import type { Rect } from './window-rule';

/** The icon of a group as it is laid: its width and height, the room between it and the words, and its side of them. */
export interface IconRoom { width: number; height: number; gap: number; side: 'left' | 'right' | 'top' }

/**
 * How wide an icon `h` high is: its picture's own shape where the register has one of its name (the picture
 * less its bleed; a turned picture as it is read), else as wide as high (a glyph's box is square).
 */
export function iconWidth(register: KitRegister, piece: Piece, h: number): number {
  const row = rowOf(register, piece)?.row;
  if (row === undefined) return h;
  const [w, tall] = row.turned === true ? [row.size[1], row.size[0]] : row.size;
  const innerW = w - (row.bleed?.left ?? 0) - (row.bleed?.right ?? 0);
  const innerH = tall - (row.bleed?.top ?? 0) - (row.bleed?.bottom ?? 0);
  return innerW > 0 && innerH > 0 ? (h * innerW) / innerH : h;
}

/** The room the words are fitted in: the word's room less the icon and the gap, on the icon's side of it. */
export function wordsRoom(rect: Rect, icon: IconRoom): Rect {
  if (icon.side === 'top') return { ...rect, y: rect.y + icon.height + icon.gap, height: Math.max(0, rect.height - icon.height - icon.gap) };
  const taken = icon.width + icon.gap;
  return { ...rect, x: icon.side === 'left' ? rect.x + taken : rect.x, width: Math.max(0, rect.width - taken) };
}

type How = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
/** Where a length starts in a room: at its start, its end, or about its middle. */
const startOf = (from: number, room: number, length: number, how: How): number => (how === 'left' || how === 'top' ? from : how === 'right' || how === 'bottom' ? from + room - length : from + (room - length) / 2);

/**
 * Where the icon and the words lie in the word's room, the words as large as they were drawn. Side by side: the
 * group (icon, gap, words) is placed across by `align`, and each of the two stands by `valign` of its own height.
 * The icon on top: the group (icon, gap, words) is placed down by `valign`, and each lies across by `align` of
 * its own width. A group larger than the room hangs out of it by the same rule (the compose tool's page does).
 */
export function groupOf(rect: Rect, icon: IconRoom, words: { width: number; height: number }, align: 'left' | 'center' | 'right', valign: 'top' | 'middle' | 'bottom'): { icon: Rect; words: { x: number; y: number } } {
  if (icon.side === 'top') {
    const y = startOf(rect.y, rect.height, icon.height + icon.gap + words.height, valign);
    return {
      icon: { x: startOf(rect.x, rect.width, icon.width, align), y, width: icon.width, height: icon.height },
      words: { x: startOf(rect.x, rect.width, words.width, align), y: y + icon.height + icon.gap },
    };
  }
  const x = startOf(rect.x, rect.width, icon.width + icon.gap + words.width, align);
  const first = icon.side === 'left';
  return {
    icon: { x: first ? x : x + words.width + icon.gap, y: startOf(rect.y, rect.height, icon.height, valign), width: icon.width, height: icon.height },
    words: { x: first ? x + icon.width + icon.gap : x, y: startOf(rect.y, rect.height, words.height, valign) },
  };
}
