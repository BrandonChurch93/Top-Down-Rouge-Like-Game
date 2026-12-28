// HOW A SINGLE PICTURE IS LAID IN ITS BOX BY THE PAINTER: whole in it (`contain`), or filling it (`cover`:
// research/round7/compose/SCHEMA.md l.95: "`cover` (default: fills the box, keeps its shape, crops)", l.96 the
// spot that stays in view "default `[0.5, 0.5]`"). One place for both, so that the painter (src/ui/paint.ts
// `art`) makes one call and the rule can be tested without a page.
//
// A picture laid whole is laid as before, by src/ui/art-size.ts (the lead's ruling of Dec 6, 2026, 2:17 AM MT:
// "a picture is never drawn larger than its file"), in the middle of its box.
//
// PICK (research/round7/compose/SCHEMA.md l.95, against the lead's ruling of Dec 6, 2026, 2:17 AM MT, named
// above; the screens' app builder's YES of Dec 10, 2026, 2:51 AM MT, carried by him to the lead): a picture that
// FILLS its box fills it, and is drawn larger than its file where the box is larger than what the file holds.
// The other reading leaves the Land view's lane on fog at the window's edges, which is the fault of row O1503.
// The land's file is 1,672 x 941 px and the upright phone's window 1,179 x 2,556: a larger file of the land is
// the sheets' builder's. TO UNDO THE PICK: the one line marked below.
import { Rectangle, Sprite, Texture } from 'pixi.js';
import { artSize } from './art-size';
import type { ArtSize } from './art-size';
import { spotOf } from './menu-pictures';
import type { PictureSpot } from './menu-pictures';

/** A rectangle in px: a box of the screen, or a piece of a file. */
export interface ArtRect { x: number; y: number; width: number; height: number }
/** A picture laid: the piece of its file that is shown (in the file's px) and where it is drawn (in the screen's). */
export interface ArtFill { cut: ArtRect; drawn: ArtRect }

const MIDDLE = 1 / 2; // the spot that stays in view, of a side (SCHEMA.md l.96, the default)
const MIDDLE_SPOT: PictureSpot = [MIDDLE, MIDDLE];
const NONE: ArtFill = { cut: { x: 0, y: 0, width: 0, height: 0 }, drawn: { x: 0, y: 0, width: 0, height: 0 } };

/**
 * A picture that fills its box: its shape kept, the box covered on both sides, what does not fit left out at
 * the two ends of the longer side by the spot that stays in view: of what does not fit, the spot's share is
 * left out at the left (at the top) and the rest at the right (at the bottom). `anchor` is the element's own
 * word (row O2806; SCHEMA.md l.96; the planning's composer, research/round7/compose/compose.py l.1168:
 * "dx, dy = (cw * sx - w) * a[0], (ch * sy - h) * a[1]"); with none, or a word that is no spot of the schema,
 * it is the middle and what does not fit is left out evenly. A file or a box with no size draws nothing.
 */
export function fillOf(box: ArtRect, file: ArtSize, anchor?: readonly number[]): ArtFill {
  if (!(file.width > 0) || !(file.height > 0) || !(box.width > 0) || !(box.height > 0)) return NONE;
  // PICK (see the head of this file). TO UNDO IT, this one line is capped at the file's own size (a scale of one): the
  // picture then stands at its file's size in the middle of a box larger than it, as a picture laid whole does.
  const scale = Math.max(box.width / file.width, box.height / file.height);
  const width = Math.min(box.width, file.width * scale);
  const height = Math.min(box.height, file.height * scale);
  const cut = { width: Math.min(file.width, width / scale), height: Math.min(file.height, height / scale) };
  const [across, down] = spotOf(anchor) ?? MIDDLE_SPOT;
  return {
    cut: { x: (file.width - cut.width) * across, y: (file.height - cut.height) * down, ...cut },
    drawn: { x: box.x + (box.width - width) * MIDDLE, y: box.y + (box.height - height) * MIDDLE, width, height },
  };
}

/** A picture laid whole in its box (src/ui/art-size.ts): the whole file, in the middle, never larger than the file. */
export function wholeOf(box: ArtRect, file: ArtSize): ArtFill {
  const size = artSize(box, file);
  if (!(size.width > 0) || !(size.height > 0)) return NONE;
  return { cut: { x: 0, y: 0, width: file.width, height: file.height }, drawn: { x: box.x + (box.width - size.width) * MIDDLE, y: box.y + (box.height - size.height) * MIDDLE, ...size } };
}

/** The pieces cut of a picture so far, by the picture: a piece is made once and goes when its picture does. */
const pieces = new WeakMap<Texture, Map<string, Texture>>();
function pieceOf(texture: Texture, cut: ArtRect): Texture {
  if (!(cut.width > 0) || !(cut.height > 0) || (cut.x === 0 && cut.y === 0 && cut.width === texture.width && cut.height === texture.height)) return texture;
  let mine = pieces.get(texture);
  if (mine === undefined) { mine = new Map(); pieces.set(texture, mine); }
  const key = [cut.x, cut.y, cut.width, cut.height].join(' ');
  let piece = mine.get(key);
  if (piece === undefined) {
    const frame = texture.frame;
    piece = new Texture({ source: texture.source, frame: new Rectangle(frame.x + cut.x, frame.y + cut.y, cut.width, cut.height) });
    mine.set(key, piece);
  }
  return piece;
}

/**
 * The picture of a file laid in a box by a fit, as the painter draws it: whole (`fills` false) or filling
 * the box (`fills` true), with the spot of it that stays in view where its element names one (`anchor`, as
 * `artLaid` of src/ui/item-art.ts tells it; a picture laid whole has none). The sprite stands where it is
 * drawn, at the size it is drawn.
 */
export function artSprite(texture: Texture, box: ArtRect, fills: boolean, anchor?: readonly number[], reference?: ArtSize): Sprite {
  // Mounted layers share one fit, including on large reveal pages. Only the
  // underlying cut sets the scale; extra canvas round a weapon is transparent.
  if (reference && !fills && reference.width > 0 && reference.height > 0) {
    const scale = Math.max(0, Math.min(box.width / reference.width, box.height / reference.height));
    const drawn = new Sprite(texture);
    drawn.setSize(texture.width * scale, texture.height * scale);
    drawn.position.set(box.x + (box.width - texture.width * scale) / 2, box.y + (box.height - texture.height * scale) / 2);
    return drawn;
  }
  const laid = fills ? fillOf(box, reference ?? texture, anchor) : wholeOf(box, texture);
  if (fills && reference && laid !== NONE) {
    laid.cut.x += (texture.width - reference.width) / 2;
    laid.cut.y += (texture.height - reference.height) / 2;
  }
  const drawn = new Sprite(pieceOf(texture, laid.cut));
  drawn.setSize(laid.drawn.width, laid.drawn.height);
  drawn.position.set(laid.drawn.x, laid.drawn.y);
  return drawn;
}
