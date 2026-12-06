// THE WORDS OF THE RUN'S TOP STRIP STAND CENTRED (the lead's rule of Dec 5, 2026, 10:01 PM MT, on Brandon's
// word of 9:31 PM after playing: "Your level, how many kills you have, and so on. Pretty much everything is
// misaligned inside of its container"): every word of the strip stands centred BOTH WAYS in the CLEAR ROOM of
// its plate, "the room the plate leaves between its own inner edges once its seal or icon and that icon's gap
// are taken off. Across: the middle of the word's drawn ink at the middle of that room. Up and down: the middle
// of the digits' or capitals' height at the middle of the plate (the ink, not the line box)", at every length of
// the value; and "the coin and the skull are centred up and down in their plates as well". It changes the align
// of the composed layouts (LR492 (1)) "for these words alone"; no carried file is edited and no value is typed:
// the plate's inner edges are the kit's own (`clear_from` of its row of the register, src/ui/kit-register.ts
// `clearOf`), the icon's gap is the file's own (the word's carried left edge), and where the ink of a word
// stands in its letters' advance is the face's own (src/ui/face-ink.json, made by tests/ui/fit/face-ink.py).
//
// `stripWords` gives a copy of a file's top row in which a word of the strip carries its clear room as its box
// and is marked to be set by its ink (`ink`); the composer lays the copy (src/ui/compose.ts) and the painter
// sets a marked word by `inkPlace` (src/ui/paint.ts). No Pixi here: plain data and sums.
import ink from './face-ink.json';
import type { LayoutElement } from './layouts';
import type { Rect } from './window-rule';

/** The words of the strip: the HUD's own family of keys (src/data/text.json), and no word of another family. */
export const STRIP_KEYS = 'run.hud.';

/** A word of a layout that is set by its ink. */
export type Inked = LayoutElement & { ink?: true };

/**
 * What a part leaves clear, as the register tells it of the box it is drawn in. A plate: how far in from its
 * left and its right end its own art stops in the rows its content stands in, in the box's units. A piece (a
 * seal, an icon): the whole picture, which is no room across of its own.
 */
export type Clear = { kind: 'plate'; left: number; right: number } | { kind: 'piece' };

type Box = [number, number, number, number];
const boxOf = (el: LayoutElement): Box | null => (el.box !== undefined && el.hidden !== true && el.box[2]! > 0 && el.box[3]! > 0 ? (el.box as Box) : null);
const HALF = 2;
const midX = (b: Box): number => b[0] + b[2] / HALF;
const midY = (b: Box): number => b[1] + b[3] / HALF;
const holds = (b: Box, x: number, y: number): boolean => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
const rowsMeet = (a: Box, b: Box): boolean => a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const isStripWord = (el: LayoutElement): boolean => el.text_key !== undefined && el.text_key.startsWith(STRIP_KEYS) && (el.lines ?? 1) === 1;

/**
 * A file's top row with the strip's words in their clear rooms. A word of the strip stands on the last part
 * laid before it that holds its middle:
 *  on a plate: its room runs, up and down, the plate's height; across, from the plate's inner left edge, or
 *    from what stands on the plate before the word where that is further in (a seal or an icon laid on the
 *    plate before the word: the word's own carried left edge, which is that piece's end and the file's gap after
 *    it; a plate laid OVER this one's head, as the level's plate lies over the health bar's: that plate's end),
 *    to the plate's inner right edge;
 *  on a piece (the count of level-ups waiting, on the seal): the piece's box;
 *  on nothing (the clock): its own box.
 * The icon or seal before a word on its plate is laid with its middle at the plate's middle, up and down.
 * A word on a part the register does not tell of (`clearOf` null: no picture, a stand-in) is left as carried.
 * The file is given back itself where it holds no word of the strip.
 */
export function stripWords<F extends { elements: LayoutElement[] }>(file: F, clearOf: (part: LayoutElement, box: Rect) => Clear | null): F {
  let laid: LayoutElement[] | null = null;
  const parts = file.elements.map((el, index) => ({ el, index, box: boxOf(el) })).filter((p): p is { el: LayoutElement; index: number; box: Box } => p.el.part !== undefined && p.box !== null);
  const clear = (p: { el: LayoutElement; box: Box }): Clear | null => clearOf(p.el, { x: 0, y: 0, width: p.box[2], height: p.box[3] });
  file.elements.forEach((word, at) => {
    const own = boxOf(word);
    if (own === null || !isStripWord(word)) return;
    const [x, y] = [midX(own), midY(own)];
    const under = parts.filter((p) => p.index < at && holds(p.box, x, y));
    const on = under[under.length - 1];
    let room: Box = own;
    if (on !== undefined) {
      const of = clear(on);
      if (of === null) return;
      if (of.kind === 'piece') room = on.box;
      else {
        let left = on.box[0] + of.left;
        const right = on.box[0] + on.box[2] - of.right;
        for (const other of parts) {
          if (other === on || !rowsMeet(other.box, on.box)) continue;
          const end = other.box[0] + other.box[2];
          // Before the word, and reaching into the plate.
          if (!(midX(other.box) < x && end > on.box[0] && other.box[0] < on.box[0] + on.box[2])) continue;
          const kind = clear(other)?.kind;
          if (kind === 'piece' && other.index > on.index && other.index < at) {
            left = Math.max(left, end, own[0]);
            // The piece itself: its middle at the plate's, up and down.
            const dy = midY(on.box) - midY(other.box);
            if (dy !== 0) { laid ??= file.elements.slice(); laid[other.index] = { ...laid[other.index]!, box: [other.box[0], other.box[1] + dy, other.box[2], other.box[3]] }; }
          } else if (kind === 'plate' && other.index > on.index) left = Math.max(left, end);
        }
        if (right > left) room = [left, on.box[1], right - left, on.box[3]];
      }
    }
    laid ??= file.elements.slice();
    const set: Inked = { ...laid[at]!, box: room, align: 'center', ink: true };
    laid[at] = set;
  });
  return laid === null ? file : { ...file, elements: laid };
}

/** Where a word's ink stands in its letters, in px at the word's size: how far after the first letter's start it begins, how far before the last letter's end it ends, and how high its capitals and figures stand over the baseline. */
export interface WordInk { left: number; right: number; caps: number }
interface FaceInk { caps: number; sides: Record<string, [number, number] | undefined> }
const FACES = (ink as unknown as { weights: Record<string, FaceInk | undefined> }).weights;

/** The ink of a word on one line at a size and weight; null where the table has no such weight or lacks the word's first or last letter. */
export function wordInk(text: string, sizePx: number, weight: number): WordInk | null {
  const face = FACES[String(weight)];
  const letters = [...text];
  const first = letters[0];
  const last = letters[letters.length - 1];
  if (face === undefined || first === undefined || last === undefined) return null;
  const [a, b] = [face.sides[first], face.sides[last]];
  if (a === undefined || b === undefined) return null;
  return { left: a[0] * sizePx, right: b[1] * sizePx, caps: face.caps * sizePx };
}

/** How high the capitals and figures of the face stand over the baseline at a size and weight, in px; null where the table has no such weight. */
export function capsOf(sizePx: number, weight: number): number | null {
  const face = FACES[String(weight)];
  return face === undefined ? null : face.caps * sizePx;
}

/**
 * The row a word's canvas is put on so that the middle of its capitals' height stands at the middle of its
 * room, up and down (the lead's ruling of Dec 5, 2026, 11:52 PM MT, on Brandon's word of 9:31 PM: "the composer
 * marks every one-line word that stands in the middle of its box and the painter sets it by its ink (the
 * strip's inkPlace, the capitals' height)"). `caps`: the capitals' height, in px of the canvas; `baseline`: the
 * row of the canvas its letters stand on; `fit`: the scale the canvas is drawn at. A whole pixel, as the canvas
 * draws its letters on whole rows: the ink's middle is within half a pixel of the room's.
 */
export function inkRow(room: Rect, caps: number, baseline: number, fit: number): number {
  return Math.round(room.y + room.height / HALF - (Math.round(baseline) - caps / HALF) * fit);
}

/**
 * Where a word's canvas is put so that the middle of its ink stands at the middle of its room, both ways.
 * `letters`: the width of the word's letters in the canvas (its advance, with no room after the last letter);
 * `baseline`: the row of the canvas its letters stand on; `fit`: the scale the canvas is drawn at. The canvas
 * is put on a whole pixel (its letters are drawn on whole rows), so the ink's middle is within half a pixel of the room's.
 */
export function inkPlace(room: Rect, of: WordInk, letters: number, baseline: number, fit: number): { x: number; y: number } {
  const x = room.x + room.width / HALF - ((of.left + letters - of.right) / HALF) * fit;
  return { x: Math.round(x), y: inkRow(room, of.caps, baseline, fit) };
}
