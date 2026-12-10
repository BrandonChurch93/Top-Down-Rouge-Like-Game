// The boxes of the bodies' pictures of one picture (kit/REQUESTS.md R123; src/contracts/world.ts,
// WorldSink.laidBox): "the box on the ground about every picture laid SO FAR in this picture for one body".
// The view writes one as it lays (view.ts, picture and piece), and the sink answers a painter from it. No
// object is made at a picture once the store has grown to the crowd, and no map: a body's item lays its
// pictures one after another, so the store is a row of boxes in the order the bodies were laid, and an
// asking walks it (a mark asks once for its maker; the bodies of a picture are the cap's few hundred).
import type { LaidBox } from '../../contracts/world';

/** A box in L that is written: the store's own answer, used again at the next asking. */
export interface BoxAnswer { x0: number; y0: number; x1: number; y1: number }

export class LaidBoxes {
  /** The id of each row's body, and the place of its item in the list. */
  private readonly ids: number[] = [];
  private readonly items: number[] = [];
  /** Four numbers a row: x0, y0, x1, y1. */
  private readonly at: number[] = [];
  private count = 0;
  private readonly answer: BoxAnswer = { x0: 0, y0: 0, x1: 0, y1: 0 };

  /** A new picture: no body has laid. */
  reset(): void {
    this.count = 0;
  }

  /** How many rows the picture holds: the bodies' items that laid a picture so far. */
  get rows(): number {
    return this.count;
  }

  /**
   * A picture laid for the body `id` by the item at the place `item` of the list: its four corners are the
   * rectangle from (lx0, ly0) to (lx1, ly1) about (x, y), in L, turned by `rot` about (x, y). The two
   * corners may be said either way round (a mirrored picture runs the other way).
   */
  note(id: number, item: number, x: number, y: number, lx0: number, ly0: number, lx1: number, ly1: number, rot: number): void {
    let x0: number;
    let y0: number;
    let x1: number;
    let y1: number;
    if (rot === 0) {
      x0 = x + Math.min(lx0, lx1);
      x1 = x + Math.max(lx0, lx1);
      y0 = y + Math.min(ly0, ly1);
      y1 = y + Math.max(ly0, ly1);
    } else {
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      const ax = lx0 * c - ly0 * s;
      const ay = lx0 * s + ly0 * c;
      const bx = lx1 * c - ly0 * s;
      const by = lx1 * s + ly0 * c;
      const cx = lx0 * c - ly1 * s;
      const cy = lx0 * s + ly1 * c;
      const dx = lx1 * c - ly1 * s;
      const dy = lx1 * s + ly1 * c;
      x0 = x + Math.min(ax, bx, cx, dx);
      x1 = x + Math.max(ax, bx, cx, dx);
      y0 = y + Math.min(ay, by, cy, dy);
      y1 = y + Math.max(ay, by, cy, dy);
    }
    const last = this.count - 1;
    const at = this.at;
    if (last >= 0 && this.items[last] === item && this.ids[last] === id) {
      const k = last * 4;
      if (x0 < at[k]!) at[k] = x0;
      if (y0 < at[k + 1]!) at[k + 1] = y0;
      if (x1 > at[k + 2]!) at[k + 2] = x1;
      if (y1 > at[k + 3]!) at[k + 3] = y1;
      return;
    }
    const k = this.count * 4;
    this.ids[this.count] = id;
    this.items[this.count] = item;
    at[k] = x0;
    at[k + 1] = y0;
    at[k + 2] = x1;
    at[k + 3] = y1;
    this.count++;
  }

  /**
   * The box of the row at the place `i`, counted from 0 in the order the rows were first written, or null
   * where `i` is no place of a row (past the last, under 0, no whole number): the store's own object,
   * written again at the next asking (WorldSink.coverBox: "read it, do not keep it").
   */
  row(i: number): LaidBox | null {
    if (!(i >= 0 && i < this.count) || !Number.isInteger(i)) return null;
    const at = this.at;
    const out = this.answer;
    const k = i * 4;
    out.x0 = at[k]!; out.y0 = at[k + 1]!; out.x1 = at[k + 2]!; out.y1 = at[k + 3]!;
    return out;
  }

  /**
   * The box about every picture laid so far for the body `id`, or null where none was: the store's own
   * object, written again at the next asking (WorldSink.laidBox: "read it, do not keep it"). A body laid by
   * more than one item of its kind before the asking has the box about them all.
   */
  of(id: number): LaidBox | null {
    const at = this.at;
    const out = this.answer;
    let found = false;
    for (let i = 0; i < this.count; i++) {
      if (this.ids[i] !== id) continue;
      const k = i * 4;
      if (!found) {
        out.x0 = at[k]!; out.y0 = at[k + 1]!; out.x1 = at[k + 2]!; out.y1 = at[k + 3]!;
        found = true;
        continue;
      }
      if (at[k]! < out.x0) out.x0 = at[k]!;
      if (at[k + 1]! < out.y0) out.y0 = at[k + 1]!;
      if (at[k + 2]! > out.x1) out.x1 = at[k + 2]!;
      if (at[k + 3]! > out.y1) out.y1 = at[k + 3]!;
    }
    return found ? out : null;
  }
}

/**
 * The boxes of the makers of standing marks, kept from picture to picture (the lead's ruling of Dec 4, 2026,
 * 11:03 PM MT, point 1; work/OWED.md O1347): "For the maker of a mark that stands, laidBox answers the box
 * about every picture laid for that body since its mark first stood, kept about the body's place, grown and
 * never shrunk, forgotten when the mark is gone and at a level's end." Why: a body's frames are trimmed each
 * to its own paint, so the box of one picture changes as the frame does while the body stands still, and the
 * ends of a mark's line, cut at that box, came and went with it (the marks' painter's strip of the upright
 * phone, MARKS 23).
 * It is of the picture alone: written by what the view laid, read by a painter, and nothing of the rules
 * reads it. It holds what was DRAWN: a picture made with none drawn before it has the box of that picture.
 * The view says, picture by picture: `begin`; `stands(id)` for every mark listed with a maker; `grow` after
 * a maker's item has laid; `end`, which forgets the makers no mark was listed for. `clear` at a level's end.
 * PICK (the ruling says "its mark" of one mark; a body may have two standing at once): the box is kept from
 * the first picture a mark of the body stands in to the first picture none does, one box a body, not one a
 * mark. To undo: key the rows by the hazard's id as well.
 * No object is made at a picture but the row of a maker newly seen.
 */
export class GrownBoxes {
  /** The row of each maker. */
  private readonly rowOf = new Map<number, number>();
  private readonly ids: number[] = [];
  /** The picture each row's mark was last listed in, and the picture its body last laid in. */
  private readonly stood: number[] = [];
  private readonly laidIn: number[] = [];
  /** Four numbers a row, about the body's place: x0, y0, x1, y1. Six with the place itself at its last picture. */
  private readonly at: number[] = [];
  private count = 0;
  private picture = 0;
  private readonly answer: BoxAnswer = { x0: 0, y0: 0, x1: 0, y1: 0 };
  private static readonly ROW = 6;

  /** A new picture. */
  begin(): void {
    this.picture++;
  }

  /** A mark is listed in this picture whose maker is the body `id`. */
  stands(id: number): void {
    let row = this.rowOf.get(id);
    if (row === undefined) {
      row = this.count++;
      this.rowOf.set(id, row);
      this.ids[row] = id;
      // No picture of the body is in the box yet.
      this.laidIn[row] = -1;
      const k = row * GrownBoxes.ROW;
      this.at[k] = 0; this.at[k + 1] = 0; this.at[k + 2] = 0; this.at[k + 3] = 0; this.at[k + 4] = 0; this.at[k + 5] = 0;
    }
    this.stood[row] = this.picture;
  }

  /** Whether a mark of the body `id` was listed in this picture so far. */
  has(id: number): boolean {
    const row = this.rowOf.get(id);
    return row !== undefined && this.stood[row] === this.picture;
  }

  /**
   * The body `id`, a maker (`has`), has laid in this picture: `box` is the box about its pictures of this
   * picture so far, and (x, y) the body's place in it. The kept box grows by it, about the place.
   */
  grow(id: number, x: number, y: number, box: LaidBox): void {
    const row = this.rowOf.get(id);
    if (row === undefined) return;
    const at = this.at;
    const k = row * GrownBoxes.ROW;
    const x0 = box.x0 - x;
    const y0 = box.y0 - y;
    const x1 = box.x1 - x;
    const y1 = box.y1 - y;
    if (this.laidIn[row] === -1) {
      at[k] = x0; at[k + 1] = y0; at[k + 2] = x1; at[k + 3] = y1;
    } else {
      if (x0 < at[k]!) at[k] = x0;
      if (y0 < at[k + 1]!) at[k + 1] = y0;
      if (x1 > at[k + 2]!) at[k + 2] = x1;
      if (y1 > at[k + 3]!) at[k + 3] = y1;
    }
    at[k + 4] = x;
    at[k + 5] = y;
    this.laidIn[row] = this.picture;
  }

  /**
   * The grown box of the maker `id` at its place of this picture, or null where the body is no maker of a
   * mark listed in this picture or has laid nothing in it (the caller then says what the picture itself
   * holds: for a maker that laid nothing, null). The store's own object, written again at the next asking.
   */
  of(id: number): LaidBox | null {
    const row = this.rowOf.get(id);
    if (row === undefined || this.stood[row] !== this.picture || this.laidIn[row] !== this.picture) return null;
    const at = this.at;
    const k = row * GrownBoxes.ROW;
    const out = this.answer;
    const x = at[k + 4]!;
    const y = at[k + 5]!;
    out.x0 = at[k]! + x; out.y0 = at[k + 1]! + y; out.x1 = at[k + 2]! + x; out.y1 = at[k + 3]! + y;
    return out;
  }

  /** The picture is laid: a maker no mark was listed for in it is forgotten. */
  end(): void {
    let kept = 0;
    for (let row = 0; row < this.count; row++) {
      const id = this.ids[row]!;
      if (this.stood[row] !== this.picture) { this.rowOf.delete(id); continue; }
      if (kept !== row) {
        this.ids[kept] = id;
        this.stood[kept] = this.stood[row]!;
        this.laidIn[kept] = this.laidIn[row]!;
        const from = row * GrownBoxes.ROW;
        const to = kept * GrownBoxes.ROW;
        for (let i = 0; i < GrownBoxes.ROW; i++) this.at[to + i] = this.at[from + i]!;
        this.rowOf.set(id, kept);
      }
      kept++;
    }
    this.count = kept;
  }

  /** A level's end: every box is forgotten. */
  clear(): void {
    this.rowOf.clear();
    this.count = 0;
  }

  /** How many makers are kept: for the measure and the test. */
  get rows(): number {
    return this.count;
  }
}
