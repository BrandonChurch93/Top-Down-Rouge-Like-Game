// The count of the washes of the danger marks (kit/REQUESTS.md R28; game-plan/GAME-PLAN-settings.md l.167:
// "In painting order, a mark's wash is not laid on a pixel where two washes already lie", and l.171, "one
// counter per pixel (a stencil)"). The view opens the gate before the wash parts of a mark and closes it
// before whatever is laid next; between the two the graphics card itself holds a pixel back. The count
// stands from the first wash of a picture to its last part.
//
// Two buffers hold it, a part drawn once:
// - the stencil counts the washes on a pixel: a part is laid where the count is under the cap, and raises it;
// - the depth holds the mark that last laid a wash on a pixel: a part is laid only where that is another
//   mark, so the parts of one mark's wash that lie over each other (a seam between two of them) lay and
//   count once. Every part of the scene is drawn at one depth, so the depth of a mark is set by the range.
//
// Nothing is asked of the graphics card here (a question to it waits for everything drawn before): what the
// gate found is not read, and what it leaves is said at after().
//
// Nothing here is a number of the game: the cap is handed in (kinds.ts, markWashCap).

import { COUNT_BITS } from './dim';

/** What of WebGL 2 the gate calls: so a test can stand a counted pixel in its place. */
export type WashGl = Pick<WebGL2RenderingContext,
  | 'STENCIL_TEST' | 'DEPTH_TEST' | 'STENCIL_BUFFER_BIT' | 'DEPTH_BUFFER_BIT' | 'GREATER' | 'NOTEQUAL' | 'LESS' | 'KEEP' | 'INCR'
  | 'enable' | 'disable' | 'stencilMask' | 'stencilFunc' | 'stencilOp' | 'clearStencil' | 'clearDepth' | 'clear'
  | 'depthFunc' | 'depthMask' | 'depthRange'>;

/** The label of a node of the view that turns the gate and is no part of the picture (view.ts, Turn). */
export const WASH_TURN = 'wash gate';

/** Every bit of a stencil, and the bits of its count: the one left is the dim's (dim.ts, DIM_BIT; R88). */
const ALL_BITS = 0xff;
/**
 * How many marks a picture tells apart by depth: far under what the least depth buffer of WebGL (16 bits)
 * tells apart, and far over the marks of a picture. Past it the depths come round again.
 */
const DEPTH_STEPS = 4096;

/** The depth of a mark's wash, above 0 and under 1 (the cleared depth), the same for the same mark. */
export function washDepth(mark: number): number {
  return (((mark - 1) % (DEPTH_STEPS - 1)) + 1) / DEPTH_STEPS;
}

export class WashGate {
  private on = false;
  private used = false;

  /** True between a before() and the after() or the end() that follows it. */
  get open(): boolean {
    return this.on;
  }

  /**
   * Before the wash parts of the mark `mark` (1 and up, a number of its own for each mark of the picture).
   * `fresh`: the first wash of a picture, which clears the two buffers; a later one finds the count the
   * marks before it left. Not to be called while a test of another's is on (a mask about the scene holds
   * the stencil): the view asks that of PixiJS and then lays the washes uncounted, as they were before the
   * gate.
   */
  before(gl: WashGl, mark: number, cap: number, fresh: boolean): void {
    if (!(mark >= 1)) throw new Error(`A mark's number for the wash's count is 1 or more, got ${mark}`);
    if (!(cap >= 1)) throw new Error(`The most washes on a pixel is 1 or more, got ${cap}`);
    if (!this.on) {
      // The count starts from nothing; the dim's bit, where the picture wrote it before its first wash, stands.
      if (fresh || !this.used) this.clear(gl, COUNT_BITS);
      gl.enable(gl.STENCIL_TEST);
      // Laid where the cap is greater than the count; a part laid raises the count. The dim's bit is not read.
      gl.stencilFunc(gl.GREATER, Math.min(cap, COUNT_BITS), COUNT_BITS);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      gl.enable(gl.DEPTH_TEST);
      // Laid where the last wash on the pixel was another mark's; a part laid writes its mark.
      gl.depthFunc(gl.NOTEQUAL);
      gl.depthMask(true);
      this.on = true;
      this.used = true;
    }
    const depth = washDepth(mark);
    gl.depthRange(depth, depth);
  }

  /**
   * Before a part that is no wash: the two tests off, and the count kept for the next mark's wash. It
   * leaves the depth's comparison and range as WebGL starts with them (nothing of PixiJS sets either). The
   * stencil's comparison and the depth's being written stay the gate's: the view has PixiJS forget the
   * comparison it last set, and lay its own depth test and depth mask again (view.ts, turnGate).
   */
  after(gl: WashGl): void {
    if (!this.on) return;
    gl.disable(gl.STENCIL_TEST);
    gl.disable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.depthRange(0, 1);
    this.on = false;
  }

  /**
   * After the last part of a picture: closed as after() closes it, and the two buffers cleared where the
   * gate used them, so that a mask laid later finds a stencil of 0. True where it did anything: the view
   * then has PixiJS lay its own state again.
   */
  end(gl: WashGl): boolean {
    if (!this.used) return false;
    this.after(gl);
    this.clear(gl, ALL_BITS);
    this.used = false;
    return true;
  }

  /** The bits `bits` of the stencil and the whole depth cleared; every bit of the stencil is written after it, as before it. */
  private clear(gl: WashGl, bits: number): void {
    gl.stencilMask(bits);
    gl.clearStencil(0);
    gl.depthMask(true);
    gl.clearDepth(1);
    gl.clear(gl.STENCIL_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (bits !== ALL_BITS) gl.stencilMask(ALL_BITS);
  }
}
