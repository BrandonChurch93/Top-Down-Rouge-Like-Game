// The listed weapons' pictures held down inside an enemy danger mark and round a drawn enemy missile
// (kit/REQUESTS.md R88; game-plan/BALANCE-weapons.md l.1208 to l.1210: "inside an enemy danger mark, the
// listed weapons draw at this share of their opacity (after `vfx_brightness_pct`); the mark itself is never
// dimmed", `effect_in_mark_alpha`; game-plan/BALANCE-feel.md l.206, round a drawn missile), to the pixel.
//
// How (the scene's, said to the lead on Dec 4, 2026, 5:56 AM MT, taken on Dec 5, 2:07 AM MT): one bit of the
// picture's stencil. Before the first listed part of a picture the view lays, with the colour off, the marks
// of the picture as their own painter paints them and a round about each missile: the bit is set where they
// lie. Every run of listed parts is then laid twice: once where the bit is not set, at its own strength, and
// once where it is set, at the share. The order of the picture and each part's own blending stay as they
// are; two marks that lie over each other dim once; nothing of a mark is touched. After the last part the
// bit is cleared.
//
// The wash's count (wash.ts) keeps the other seven bits: the two never read each other's.
//
// Nothing is asked of the graphics card here (a question to it waits for everything drawn before).
// Nothing here is a number of the game: the share is handed in where the parts are laid (view.ts).

/** What of WebGL 2 the dim calls: so a test can stand a pixel in its place. */
export type DimGl = Pick<WebGL2RenderingContext,
  | 'STENCIL_TEST' | 'STENCIL_BUFFER_BIT' | 'ALWAYS' | 'EQUAL' | 'NOTEQUAL' | 'KEEP' | 'REPLACE'
  | 'enable' | 'disable' | 'stencilMask' | 'stencilFunc' | 'stencilOp' | 'clearStencil' | 'clear' | 'colorMask'>;

/** The label of a node of the view that turns the dim and is no part of the picture (view.ts, DimTurn). */
export const DIM_TURN = 'dim turn';

/** The stencil's bit of the dim, and the bits left to the wash's count. */
export const DIM_BIT = 0x80;
export const COUNT_BITS = 0x7f;
/** Every bit of a stencil. */
const ALL_BITS = 0xff;

/**
 * The turns of a picture, in the order they stand in it:
 * - `write`: before the marks laid for the bit: the bit cleared, the colour off, every part sets the bit;
 * - `written`: after them: the colour on, the test off;
 * - `out`: before a run of listed parts: laid where the bit is not set;
 * - `in`: before the same run laid again at the share: laid where the bit is set;
 * - `off`: after it: the test off;
 * - `clear`: after the last part of the layer: the bit cleared, so that a mask laid later finds a stencil of 0.
 */
export type DimMode = 'write' | 'written' | 'out' | 'in' | 'off' | 'clear';
export const DIM_MODES: readonly DimMode[] = ['write', 'written', 'out', 'in', 'off', 'clear'];

/**
 * One turn. `held`: the stencil is another's (a mask about the scene holds it): the bit is neither written
 * nor read, the marks laid for it and the second laying of a run are laid with the colour off, and so the
 * listed parts are drawn whole, as they were before the dim. True where the stencil's own state was moved:
 * the view then has PixiJS forget the comparison it last set (view.ts, turnDim).
 */
export function turnDim(gl: DimGl, mode: DimMode, held: boolean): boolean {
  if (held) {
    if (mode === 'write' || mode === 'in') gl.colorMask(false, false, false, false);
    else if (mode === 'written' || mode === 'off') gl.colorMask(true, true, true, true);
    return false;
  }
  switch (mode) {
    case 'write':
      gl.enable(gl.STENCIL_TEST);
      gl.stencilMask(DIM_BIT);
      gl.clearStencil(0);
      gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.stencilFunc(gl.ALWAYS, DIM_BIT, DIM_BIT);
      gl.stencilOp(gl.REPLACE, gl.REPLACE, gl.REPLACE);
      gl.colorMask(false, false, false, false);
      return false;
    case 'written':
      gl.colorMask(true, true, true, true);
      gl.stencilMask(ALL_BITS);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      gl.disable(gl.STENCIL_TEST);
      return true;
    case 'out':
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.NOTEQUAL, DIM_BIT, DIM_BIT);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      return false;
    case 'in':
      gl.stencilFunc(gl.EQUAL, DIM_BIT, DIM_BIT);
      return false;
    case 'off':
      gl.disable(gl.STENCIL_TEST);
      return true;
    case 'clear':
      gl.stencilMask(DIM_BIT);
      gl.clearStencil(0);
      gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.stencilMask(ALL_BITS);
      return true;
    default:
      throw new Error(`The dim has no turn "${String(mode)}": its turns are ${DIM_MODES.join(', ')}`);
  }
}
