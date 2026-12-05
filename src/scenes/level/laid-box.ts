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
