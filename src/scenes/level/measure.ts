// Measuring what a painter of src/world/ lays, where the scene must stand a mark of its own clear of it
// (kit/REQUESTS.md R39: a damage number clear of the painted health mark). The painter is asked to lay the
// thing at the place (0, 0) into a sink that keeps no part and only reads how high the parts reach.
import type { WorldPainter, WorldShape, WorldSink } from '../../contracts/world';
import { asWorldItem } from './kinds';
import type { DrawItem } from './kinds';
import { layItem } from './table';
import type { PictureSink } from './table';

/**
 * The share of a unit shape's scale that lies over its middle: a box is one wide and one tall, so half of
 * it; every other unit shape is of radius 1 (src/contracts/world.ts, WorldShape), so the whole of it.
 */
function over(shape: WorldShape): number {
  // The fading box lies as `box` does (shapes.ts).
  return shape === 'box' || shape === 'fade' || DIGIT.test(shape) ? 0.5 : 1;
}

/** A stand-in's digit is a box one tall about its middle (shapes.ts, "A digit in a box 1 tall"). */
const DIGIT = /^d[0-9]$/;

class Top implements WorldSink {
  top = 0;
  /** How far under the place the lowest part reaches (lowUnder). */
  low = 0;

  add(shape: WorldShape, _x: number, y: number, _sx: number, sy: number): void {
    this.reach(y - Math.abs(sy) * over(shape));
    this.reach(y + Math.abs(sy) * over(shape));
  }

  picture(_frame: string, _x: number, y: number, _sx: number, sy: number, _rot: number, _tint: number, _alpha: number, _ax?: number, ay?: number): void {
    // The frame's top lies its anchor's share of its height over the anchor; mirrored top to bottom (a
    // negative height), the rest of it does. With no anchor handed the middle is taken.
    const share = ay ?? 0.5;
    this.reach(y - Math.abs(sy) * (sy < 0 ? 1 - share : share));
    this.reach(y + Math.abs(sy) * (sy < 0 ? share : 1 - share));
  }

  private reach(y: number): void {
    // y runs down the screen: the highest part has the least y, the lowest the greatest.
    if (-y > this.top) this.top = -y;
    if (y > this.low) this.low = y;
  }
}

const sink = new Top();

/** The same sink with the screen's two words a figure is sized by (table.ts, PartSink.pointL and numbersPt). */
class FigureTop extends Top implements PictureSink {
  pointL = 0;
  numbersPt?: { readonly big: number; readonly plain: number };
}

const figure = new FigureTop();

/**
 * How far over its own place the highest part of a damage figure reaches as it is LAID at this moment of its
 * rise, in L: by the painter registered for the row `number`, else by the stand-in (table.ts, layItem), sized
 * as the picture sizes it (`pointL`: one point of the screen in L, 0 for no screen; `numbersPt`: the app's two
 * sizes, null where it handed none). No sum of a painter is copied: the figure is laid into a sink that keeps
 * no part. The item is left as it was handed.
 */
export function figureTopOver(it: DrawItem, pointL: number, numbersPt: { readonly big: number; readonly plain: number } | null): number {
  const x = it.x;
  const y = it.y;
  it.x = 0;
  it.y = 0;
  figure.top = 0;
  figure.pointL = pointL;
  if (numbersPt) figure.numbersPt = numbersPt;
  else delete figure.numbersPt;
  try {
    layItem(it, figure);
  } finally {
    it.x = x;
    it.y = y;
  }
  return figure.top;
}

/** The box about what is laid for an item, about its own place, in L on the ground (y runs down). */
export interface LaidBox { x0: number; y0: number; x1: number; y1: number }

/** A sink that keeps no part and reads the box the parts reach about (0, 0), with the screen's two words. */
class Laid implements PictureSink {
  any = false;
  readonly box: LaidBox = { x0: 0, y0: 0, x1: 0, y1: 0 };
  pointL = 0;
  numbersPt?: { readonly big: number; readonly plain: number };

  /** The strongest a part was laid with (its opacity), 0 where none was. */
  strongest = 0;

  add(shape: WorldShape, x: number, y: number, sx: number, sy: number, _rot: number, _colour: number, alpha: number): void {
    const rx = Math.abs(sx) * over(shape);
    const ry = Math.abs(sy) * over(shape);
    if (alpha > this.strongest) this.strongest = alpha;
    this.reach(x - rx, y - ry, x + rx, y + ry);
  }

  picture(_frame: string, x: number, y: number, sx: number, sy: number, _rot: number, _tint: number, alpha: number, ax?: number, ay?: number): void {
    if (alpha > this.strongest) this.strongest = alpha;
    const shareX = ax ?? 0.5;
    const shareY = ay ?? 0.5;
    const left = x - Math.abs(sx) * (sx < 0 ? 1 - shareX : shareX);
    const top = y - Math.abs(sy) * (sy < 0 ? 1 - shareY : shareY);
    this.reach(left, top, left + Math.abs(sx), top + Math.abs(sy));
  }

  private reach(x0: number, y0: number, x1: number, y1: number): void {
    const b = this.box;
    if (!this.any) {
      this.any = true;
      b.x0 = x0; b.y0 = y0; b.x1 = x1; b.y1 = y1;
      return;
    }
    if (x0 < b.x0) b.x0 = x0;
    if (y0 < b.y0) b.y0 = y0;
    if (x1 > b.x1) b.x1 = x1;
    if (y1 > b.y1) b.y1 = y1;
  }
}

const laid = new Laid();

/**
 * The box about every part of an item as it is LAID, about its own place, in L: by the painter registered
 * for its row, else by the stand-in (table.ts, layItem), sized as the picture sizes it (figureTopOver's two
 * words). A turned part is measured as if it were not turned; a picture's whole frame counts, its clear rim
 * with it. Null where nothing is laid. The item is left as it was handed; the box is written into `into`.
 */
export function laidBoxOf(it: DrawItem, pointL: number, numbersPt: { readonly big: number; readonly plain: number } | null, into: LaidBox): LaidBox | null {
  const x = it.x;
  const y = it.y;
  it.x = 0;
  it.y = 0;
  laid.any = false;
  laid.strongest = 0;
  laid.pointL = pointL;
  if (numbersPt) laid.numbersPt = numbersPt;
  else delete laid.numbersPt;
  try {
    layItem(it, laid);
  } finally {
    it.x = x;
    it.y = y;
  }
  if (!laid.any) return null;
  into.x0 = laid.box.x0; into.y0 = laid.box.y0; into.x1 = laid.box.x1; into.y1 = laid.box.y1;
  return into;
}

/**
 * The strongest (the opacity) a part of the item measured last by laidBoxOf was laid with; 0 where nothing
 * was laid. How far a damage figure has faded is read from this, never from a painter's sums (model.ts,
 * stackNumbers: "a number not yet half faded").
 */
export function laidStrongest(): number {
  return laid.strongest;
}

/**
 * How far over the item's place the highest part reaches that `painter` lays for it, in L; 0 where it lays
 * nothing, or nothing over the place. The item is laid at (0, 0) and is the caller's to fill (kind, look,
 * form, size, value). A turned part is measured as if it were not turned.
 */
export function topOver(painter: WorldPainter, it: DrawItem): number {
  it.x = 0;
  it.y = 0;
  sink.top = 0;
  painter(asWorldItem(it), sink);
  return sink.top;
}

/**
 * How far UNDER the item's place the lowest part reaches that `painter` lays for it, in L; 0 where it lays
 * nothing, or nothing under the place. As topOver: the item is laid at (0, 0) and is the caller's to fill; a
 * turned part is measured as if it were not turned. For a health mark's lower edge (model.ts).
 */
export function lowUnder(painter: WorldPainter, it: DrawItem): number {
  it.x = 0;
  it.y = 0;
  sink.low = 0;
  painter(asWorldItem(it), sink);
  return sink.low;
}

/**
 * A sink that keeps no part and reads how high a painter's parts reach at a moment of a picture: it carries
 * the moment (`now`) and the pixel (`pixelL`) the picture's own sink carries, so the painter lays the key it
 * lays in that picture. A picture is measured TURNED about its anchor (a body leans); a shape as it lies.
 * It gives no `shapeOf`: a line the draw makes round a body (an elite's rim, a hit's white) is not laid into
 * it (src/contracts/world.ts, WorldSink.shapeOf: "Absent: this sink cannot make it (a sink that measures"),
 * so the top is the body's own dark edge.
 */
class Drawn implements WorldSink {
  now = 0;
  pixelL = 0;
  top = 0;

  add(shape: WorldShape, _x: number, y: number, _sx: number, sy: number): void {
    this.reach(y - Math.abs(sy) * over(shape));
  }

  picture(_frame: string, _x: number, y: number, sx: number, sy: number, rot: number, _tint: number, _alpha: number, ax?: number, ay?: number): void {
    const shareX = ax ?? 0.5;
    const shareY = ay ?? 0.5;
    const left = -Math.abs(sx) * (sx < 0 ? 1 - shareX : shareX);
    const up = -Math.abs(sy) * (sy < 0 ? 1 - shareY : shareY);
    const right = left + Math.abs(sx);
    const down = up + Math.abs(sy);
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    // The frame's four corners turned about its anchor: the highest of them.
    this.reach(y + left * s + up * c);
    this.reach(y + right * s + up * c);
    this.reach(y + left * s + down * c);
    this.reach(y + right * s + down * c);
  }

  private reach(y: number): void {
    // y runs down the screen: the highest part has the least y.
    if (-y > this.top) this.top = -y;
  }
}

const drawn = new Drawn();

/**
 * Whether a sink is the one a body's top is measured into (drawnTopOver): a painter is asked with it OUTSIDE
 * the draw, with a moment that may not be the picture's and, for a body's rest, an item that is no body of
 * the state. For a test whose painter counts or keeps what it is asked: the askings of the draw are those
 * for which this says false.
 */
export function measuresTop(sink: WorldSink): boolean {
  return sink === drawn;
}

/**
 * How far over the item's place the highest part reaches that `painter` lays for it AT THE MOMENT `now` of a
 * picture whose device pixel is `pixelL` long (0 for no screen), in L; 0 where it lays nothing, or nothing
 * over the place. For a body: its top as drawn in that picture, the key and the pose the painter gives it
 * there (model.ts, the health mark's lift). The item is laid at (0, 0) and left as it was handed.
 */
export function drawnTopOver(painter: WorldPainter, it: DrawItem, now: number, pixelL: number): number {
  const x = it.x;
  const y = it.y;
  it.x = 0;
  it.y = 0;
  drawn.top = 0;
  drawn.now = now;
  drawn.pixelL = pixelL;
  try {
    painter(asWorldItem(it), drawn);
  } finally {
    it.x = x;
    it.y = y;
  }
  return drawn.top;
}

/** The box of the pictures a painter lays: L on the ground, y down the screen. */
export interface PictureBox { x0: number; y0: number; x1: number; y1: number }

class Pictures implements WorldSink {
  any = false;
  readonly box: PictureBox = { x0: 0, y0: 0, x1: 0, y1: 0 };

  add(): void {
    // A shape is no picture: a painter's coded shadow lies flat on the ground and is not what stands.
  }

  picture(_frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, _alpha: number, ax?: number, ay?: number): void {
    // The frame about its anchor, before it is turned: a negative size mirrors it about the anchor.
    const shareX = ax ?? 0.5;
    const shareY = ay ?? 0.5;
    const left = -Math.abs(sx) * (sx < 0 ? 1 - shareX : shareX);
    const top = -Math.abs(sy) * (sy < 0 ? 1 - shareY : shareY);
    const right = left + Math.abs(sx);
    const bottom = top + Math.abs(sy);
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    // Turned about the anchor: the box that holds its four corners.
    this.corner(x + left * c - top * s, y + left * s + top * c);
    this.corner(x + right * c - top * s, y + right * s + top * c);
    this.corner(x + left * c - bottom * s, y + left * s + bottom * c);
    this.corner(x + right * c - bottom * s, y + right * s + bottom * c);
  }

  private corner(x: number, y: number): void {
    const b = this.box;
    if (!this.any) {
      b.x0 = x; b.x1 = x; b.y0 = y; b.y1 = y;
      this.any = true;
      return;
    }
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
}

const pictures = new Pictures();

/**
 * The box that holds every picture `painter` lays for the item where the item stands, in L on the ground;
 * null where it lays no picture (a painter whose pack is not entered yet lays none). The shapes it lays (a
 * coded shadow) are not counted. The whole frame counts, its
 * clear rim with it: the box is never smaller than what is seen. The box is the measure's own, used again
 * at the next call: read it, do not keep it.
 */
export function boxOf(painter: WorldPainter, it: DrawItem): PictureBox | null {
  pictures.any = false;
  painter(asWorldItem(it), pictures);
  return pictures.any ? pictures.box : null;
}

/** The box of the paint a painter lays: L on the ground, y down the screen. */
export interface PaintedBox { x0: number; y0: number; x1: number; y1: number }

/** A sink that keeps no part and reads the box every part reaches where it is laid, a turned part as turned. */
class Paint implements WorldSink {
  any = false;
  readonly box: PaintedBox = { x0: 0, y0: 0, x1: 0, y1: 0 };
  pointL = 0;

  add(shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number): void {
    this.turned(x, y, Math.abs(sx) * over(shape), Math.abs(sy) * over(shape), rot);
  }

  picture(_frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, _alpha: number, ax?: number, ay?: number): void {
    // The frame about its anchor, before it is turned (Pictures, above), then about its own middle.
    const shareX = ax ?? 0.5;
    const shareY = ay ?? 0.5;
    const mx = Math.abs(sx) * (0.5 - (sx < 0 ? 1 - shareX : shareX));
    const my = Math.abs(sy) * (0.5 - (sy < 0 ? 1 - shareY : shareY));
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    this.turned(x + mx * c - my * s, y + mx * s + my * c, Math.abs(sx) / 2, Math.abs(sy) / 2, rot);
  }

  /** A part of the half sides `hx`, `hy` about its middle, turned by `rot`: the box that holds its corners. */
  private turned(x: number, y: number, hx: number, hy: number, rot: number): void {
    const c = Math.abs(Math.cos(rot));
    const s = Math.abs(Math.sin(rot));
    const rx = c * hx + s * hy;
    const ry = s * hx + c * hy;
    const b = this.box;
    if (!this.any) {
      this.any = true;
      b.x0 = x - rx; b.y0 = y - ry; b.x1 = x + rx; b.y1 = y + ry;
      return;
    }
    if (x - rx < b.x0) b.x0 = x - rx;
    if (y - ry < b.y0) b.y0 = y - ry;
    if (x + rx > b.x1) b.x1 = x + rx;
    if (y + ry > b.y1) b.y1 = y + ry;
  }
}

const paint = new Paint();

/**
 * The box that holds every part `painter` lays for the item where the item stands, shapes and pictures, in
 * L on the ground, on a screen of which one point is `pointL` (0: none): a turned part by the box of its
 * corners (a round shape by the box of its square, so the box is never smaller than what is seen). Null
 * where it lays nothing. The box is written into `into`. Asked for the gold cue's stand clear of the HUD's
 * parts over the field (model.ts, comingHold; the lead's order of Dec 9, 2026, 7:00 AM MT, row O2289).
 */
export function paintedBoxOf(painter: WorldPainter, it: DrawItem, pointL: number, into: PaintedBox): PaintedBox | null {
  paint.any = false;
  paint.pointL = pointL;
  painter(asWorldItem(it), paint);
  if (!paint.any) return null;
  into.x0 = paint.box.x0; into.y0 = paint.box.y0; into.x1 = paint.box.x1; into.y1 = paint.box.y1;
  return into;
}

/** The box of a picture in the ground turned by `rot` about a place (give-way.ts, GiveWay), and how many pictures the painter laid. */
export interface TurnedBox extends PictureBox { rot: number; pictures: number }

class Turned implements WorldSink {
  any = false;
  /** Whether every picture the painter lays stands (turnedBoxOf, `all`). */
  all = false;
  px = 0;
  py = 0;
  cos = 1;
  sin = 0;
  readonly box: TurnedBox = { x0: 0, y0: 0, x1: 0, y1: 0, rot: 0, pictures: 0 };

  add(): void {
    // A shape is no picture.
  }

  picture(_frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, _alpha: number, ax?: number, ay?: number): void {
    this.box.pictures++;
    if (!this.all || this.box.pictures === 1) {
      // Each picture anew: the box is the last one's alone (turnedBoxOf). Where all of them stand, the box
      // holds them all, in the frame of the first one's turn.
      this.any = false;
      this.box.rot = rot;
      this.cos = Math.cos(rot);
      this.sin = Math.sin(rot);
    }
    const shareX = ax ?? 0.5;
    const shareY = ay ?? 0.5;
    const left = -Math.abs(sx) * (sx < 0 ? 1 - shareX : shareX);
    const top = -Math.abs(sy) * (sy < 0 ? 1 - shareY : shareY);
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    for (const cx of [left, left + Math.abs(sx)]) {
      for (const cy of [top, top + Math.abs(sy)]) {
        // The corner on the ground, then in the frame of the first picture's turn about the item's place.
        const gx = x + cx * c - cy * s - this.px;
        const gy = y + cx * s + cy * c - this.py;
        this.corner(this.px + gx * this.cos + gy * this.sin, this.py - gx * this.sin + gy * this.cos);
      }
    }
  }

  private corner(x: number, y: number): void {
    const b = this.box;
    if (!this.any) {
      b.x0 = x; b.x1 = x; b.y0 = y; b.y1 = y;
      this.any = true;
      return;
    }
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
}

const turned = new Turned();

/**
 * The box of the picture that STANDS of those `painter` lays for the item, in the frame of that picture: the
 * ground turned about the item's place by the picture's own turn (`rot`), so the box of a picture that is
 * turned is the picture's own, not the larger box that holds it on the ground. For a standing solid that
 * gives way (give-way.ts): its picture is cut along its own sides. A picture that is not turned: its box on
 * the ground, `rot` 0. `pictures`: how many pictures the painter laid. Null where it lays none. The box is
 * the measure's own, used again at the next call.
 * PICK (src/contracts/world.ts gives a picture no word that says whether it stands or lies on the ground;
 * the painter of the solids lays a painted shadow first and the solid after it, src/world/floors/solids.ts,
 * painterOf): of the pictures a painter lays for a solid the LAST is the solid, and every one before it lies
 * on the ground under it. To undo: a word of the contract for a picture that lies flat, read here.
 * `all`: EVERY picture the painter lays stands, and the box holds them all, in the frame of the first one's
 * turn (the caller's to say: model.ts, decideGives, for a raised row, which the floors' painter lays as one
 * picture a clump of pikes and nothing flat under them; the lead's word of Dec 5, 2026, 7:45 PM MT).
 */
export function turnedBoxOf(painter: WorldPainter, it: DrawItem, all = false): TurnedBox | null {
  turned.any = false;
  turned.all = all;
  turned.box.pictures = 0;
  turned.px = it.x;
  turned.py = it.y;
  painter(asWorldItem(it), turned);
  return turned.any ? turned.box : null;
}
