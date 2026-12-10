// THE MARKS OF ONE BODY IN THE LAST PICTURE, AS PAINTED (ROW A of the lead's mail of Dec 6, 2026, 6:34 PM MT,
// asked by the apps builder for the edge marker that gives way: "ONE WORD OF THE SCENE, read only: for the id
// of a body, the apex of its live mark AS PAINTED, in window pixels (or none), and whether its mark touches a
// given box; today markOver(list, box) names no owner. Your pick of the name and the shape").
// The word is LevelView.ownMarks (view.ts); this file keeps what it answers from. It reads the rules' state
// for ONE thing, which body laid a hazard (Hazard.ownerId) and its phase, at the picture it was drawn in; the
// place and the paint are the drawn list's own and the drawn container's.
// PICKS (the order names "the apex of its live mark" and "a given box" and no more; no plan line):
//  - THE OWNER is the rules' Hazard.ownerId, of an enemy's mark and of a boss's alike (the item's `maker`,
//    kinds.ts, is undefined on a boss's mark, and the marker's body may be a boss). A mark of the field
//    (ownerId under 0) is nobody's. To undo: ask `owner === 'enemies'` in picture().
//  - A LIVE MARK is one that stands in the picture, from its tell on (a warning under the marker's plate is
//    as much hidden as a strike), and each answer says its `phase`, so a reader that wants the strike alone
//    asks it. A spent mark is none. To undo: the reader's own filter, or one here.
//  - THE APEX is the mark's own place as the scene lists it (src/contracts/world.ts, WorldItem, kind hazard):
//    a fan's apex, a round mark's and a ring's middle, a lane's first end. To undo: of().
//  - EVERY mark of the body is answered, not one: a body may have two standing (an aura and a fan), and which
//    of them matters is the reader's. One entry for each item the scene lists of it but its line (kinds.ts,
//    DrawItem.line: the same mark listed once more).
//  - A DANGER mark alone (the kind `hazard`), as markOver counts (in-mark.ts): not a notice (the kind
//    `warning`), not a missile in flight (the kind `shot`).
//  - THE PIXELS are the canvas's own, as resize() gave them (src/contracts/level-scene.ts: "in device
//    pixels"), the corner of the canvas their nought. To undo: a scale handed by the reader.
//  - THE BOX is said in those pixels; where the picture is rolled by a shake, the box asked is the upright
//    box of the ground about its four corners: more than the plate, never less, so the answer is never false
//    where paint of the mark lies under the plate.
import type { State } from '../../sim/contract/index';
import { boxInPaintedMark } from './in-mark';
import type { DrawItem } from './kinds';

/** One mark of a body's own in the last picture (LevelView.ownMarks). */
export interface OwnMark {
  /** The rules' id of the hazard (Hazard.id). */
  hazard: number;
  /** As it stood in that picture: `tell` before it can hurt, `live` while it hurts. */
  phase: 'tell' | 'live';
  /** Its own place AS PAINTED, in the canvas's pixels: a fan's apex, a round mark's middle, a lane's first end. */
  x: number;
  y: number;
  /** Whether the box asked touches this mark as painted (its shape grown by the paint's outset, its cuts kept); false where no box was asked. */
  over: boolean;
}

const NONE: readonly DrawItem[] = [];

export class OwnMarks {
  /** The body that laid each hazard standing in the last picture, by the hazard's id; and those of them that hurt. */
  private readonly owner = new Map<number, number>();
  private readonly live = new Set<number>();
  private list: readonly DrawItem[] = NONE;
  /** The drawn container's own numbers at that picture: its scale, its pivot on the ground, its roll and its place in the canvas. */
  private k = 1;
  private pivotX = 0;
  private pivotY = 0;
  private cos = 1;
  private sin = 0;
  private atX = 0;
  private atY = 0;
  /** The answer and its entries, the scene's own, used again at the next asking. */
  private readonly out: OwnMark[] = [];
  private readonly pool: OwnMark[] = [];

  /** After a picture of the world is laid: its list, the state it was drawn from, and the container as it was set. */
  picture(state: State, list: readonly DrawItem[], k: number, pivotX: number, pivotY: number, roll: number, atX: number, atY: number): void {
    this.owner.clear();
    this.live.clear();
    for (const h of state.hazards) {
      if (h.phase === 'spent' || h.ownerId < 0) continue;
      this.owner.set(h.id, h.ownerId);
      if (h.phase === 'live') this.live.add(h.id);
    }
    this.list = list;
    this.k = k;
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.cos = Math.cos(roll);
    this.sin = Math.sin(roll);
    this.atX = atX;
    this.atY = atY;
  }

  /** Nothing is kept of a picture: a level's end, a new run. */
  reset(): void {
    this.owner.clear();
    this.live.clear();
    this.list = NONE;
    this.out.length = 0;
  }

  /**
   * The marks of the body `id` in the last picture; with a box of the canvas (two corners, either way round),
   * whether each is under it. `outset`: how far the paint lies past the card (in-mark.ts, markOutsetL).
   */
  of(id: number, outset: number, x0?: number, y0?: number, x1?: number, y1?: number): readonly OwnMark[] {
    const out = this.out;
    out.length = 0;
    if (id < 0) return out;
    const boxed = x0 !== undefined && y0 !== undefined && x1 !== undefined && y1 !== undefined;
    // The box on the ground: the upright box about the four corners of the canvas's box, each laid back.
    let gx0 = 0;
    let gy0 = 0;
    let gx1 = 0;
    let gy1 = 0;
    if (boxed) {
      gx0 = Infinity; gy0 = Infinity; gx1 = -Infinity; gy1 = -Infinity;
      for (const px of [x0, x1]) {
        for (const py of [y0, y1]) {
          const dx = px - this.atX;
          const dy = py - this.atY;
          const gx = this.pivotX + (dx * this.cos + dy * this.sin) / this.k;
          const gy = this.pivotY + (dy * this.cos - dx * this.sin) / this.k;
          gx0 = Math.min(gx0, gx); gy0 = Math.min(gy0, gy); gx1 = Math.max(gx1, gx); gy1 = Math.max(gy1, gy);
        }
      }
    }
    for (const it of this.list) {
      if (it.kind !== 'hazard' || it.line === true || this.owner.get(it.id) !== id) continue;
      const n = out.length;
      const mark = this.pool[n] ?? (this.pool[n] = { hazard: 0, phase: 'tell', x: 0, y: 0, over: false });
      const lx = (it.x - this.pivotX) * this.k;
      const ly = (it.y - this.pivotY) * this.k;
      mark.hazard = it.id;
      mark.phase = this.live.has(it.id) ? 'live' : 'tell';
      mark.x = this.atX + lx * this.cos - ly * this.sin;
      mark.y = this.atY + lx * this.sin + ly * this.cos;
      mark.over = boxed && boxInPaintedMark(it, gx0, gy0, gx1, gy1, outset);
      out.push(mark);
    }
    return out;
  }
}
