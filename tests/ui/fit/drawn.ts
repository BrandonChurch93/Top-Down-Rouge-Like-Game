// THE READER OF WHAT IS DRAWN (O500; the lead's rule of Dec 3, 2026, 6:48 PM MT): of one part in one state in
// one box, how the painter draws it, read from what the painter itself reads (src/ui/kit-register.ts `lay`,
// `rowOf`, `codeOf`, `rampBands`, `dashesOf`; src/ui/state-look.ts `stateLook`; src/ui/compose.ts PAINTED_DEAD)
// in the painter's own order (src/ui/paint.ts `painted`, `coded`, `stroked`, `look`, `inState`). No Pixi, no
// picture: plain data and sums. tests/ui/kit_lacking.test.ts holds every verdict of this file to the painter's
// draw calls on a carried file; tests/ui/stills/drawn3.mjs holds it to the pixels of a browser.
//
// (1) A part with no row of `register.parts` is drawn BY CODE where `by_code` holds a row of its name, of a kind
//     the painter has a drawer for (a ramp's bands, a dashed plate's face and dashes, a glyph's strokes), and the
//     drawer has paint for the box. Anything else of a part with no row is the stand-in: not drawn.
// (2) A state is drawn where the row names a picture for it (and the register holds that picture), or where it
//     is one of the styles' own (`rowOf` then gives the part's own row) and the painter lays a look for it that
//     is not the plain part: a colour matrix that moves a colour, or a glow that carries alpha and lies somewhere
//     the part's own picture does not (a blur, or a step aside). Not drawn, each with its reason:
//       painted_as    the part's picture is the state's own (the row's `painted_as`, compose.ts PAINTED_DEAD):
//                     the painter lays no look on it, and nothing differs from the plain part;
//       no_look       the styles give the state no filter and no effect (`filled`), or one this painter cannot draw;
//       no_change     the look is there and moves nothing;
//       no_treatment  the painter lays the part with no look at all (a part drawn by code, a floor laid as tiles);
//       no_picture    the row names a picture for the state and the register holds none of that name;
//       not_of_styles neither the row nor the styles name the state: the stand-in.
//     THE READING of "the styles name that state for that part" (STATED): the styles' states are one list for
//     every part (src/data/ui/styles.json `states` names no part); which part bears a state is the layout's to
//     say, and whether the part takes the look is the painter's (`painted_as`, PAINTED_DEAD, a picture of its own).
import { PAINTED_DEAD, parsePaint } from '../../../src/ui/compose';
import { glyphStrokes } from '../../../src/ui/icon-strokes';
import { codeOf, dashesOf, lay, rampBands, rowOf, type KitRegister, type Piece } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import { stateLook, type Look } from '../../../src/ui/state-look';
import type { Rect } from '../../../src/ui/window-rule';

/** `how`: by what a thing is drawn (`row`, `code`, `picture`, `look`), or why it is not (the list above; for a part `no_row`, `no_drawer`, `no_paint`). */
export interface Verdict { drawn: boolean; how: string }
/** `state` is null where the piece names no state, and where its part is not drawn (a state of nothing is not counted twice). */
export interface Drawn { part: Verdict; state: Verdict | null }

const yes = (how: string): Verdict => ({ drawn: true, how });
const no = (how: string): Verdict => ({ drawn: false, how });

/**
 * An element's box as the layout writes it, in the layout's units. A bar's fill with no box of its own lies in
 * its track's well (the composer gives it its box): it is read in a box of one unit, which says only that it has one.
 */
export const boxOf = (el: LayoutElement): Rect => ({ x: el.box?.[0] ?? 0, y: el.box?.[1] ?? 0, width: el.box?.[2] ?? 1, height: el.box?.[3] ?? 1 });

const COLS = 5; // a colour matrix is four rows of five (src/ui/state-look.ts `Look`)
const moves = (matrix: readonly number[]): boolean => matrix.some((v, i) => v !== (i % COLS === Math.floor(i / COLS) ? 1 : 0));

/** True where a look is not the plain part: its matrix moves a colour, or one of its glows shows beside the part's own picture. */
export function changes(look: Look): boolean {
  if (look.matrix !== null && moves(look.matrix)) return true;
  return look.glows.some((glow) => glow.alpha > 0 && (glow.blur > 0 || glow.dx !== 0 || glow.dy !== 0));
}

/** A part with no picture: by the drawer of its row of `by_code`, or not at all. */
function byCode(register: KitRegister, piece: Piece, rect: Rect): Verdict {
  const code = codeOf(register, piece);
  if (code === null) return no('no_row');
  if (code.row.kind === 'ramp') return rampBands(code.row, rect).length > 0 ? yes('code') : no('no_paint');
  if (code.row.kind === 'dashed') {
    const dashes = dashesOf(code.row, piece.pt, rect);
    if (dashes === null || parsePaint(dashes.face.color) === null || parsePaint(dashes.stroke) === null) return no('no_paint');
    return dashes.face.alpha > 0 || dashes.lines.length + dashes.arcs.length > 0 ? yes('code') : no('no_paint');
  }
  if (code.row.kind === 'glyph') return glyphStrokes(code.row, rect) !== null ? yes('code') : no('no_paint');
  return no('no_drawer');
}

export function drawnOf(register: KitRegister, piece: Piece, rect: Rect): Drawn {
  const row = register.parts[piece.part];
  if (row === undefined) {
    const part = byCode(register, piece, rect);
    if (!part.drawn || piece.state === undefined) return { part, state: null };
    // The drawer of a part by code lays no look: its state is drawn nowhere, whatever the styles say of it.
    const coded = codeOf(register, piece)!.row;
    return { part, state: no('painted_as' in coded && coded.painted_as === piece.state ? 'painted_as' : 'no_treatment') };
  }
  const part = yes('row');
  if (piece.state === undefined) return { part, state: null };
  const hit = rowOf(register, piece);
  const named = row.states !== undefined && Object.hasOwn(row.states, piece.state);
  if (hit === null) return { part, state: no(named ? 'no_picture' : 'not_of_styles') };
  if (named) return { part, state: yes('picture') };
  // One of the styles' own, on the part's own row: the painter's `look`, in its order.
  const laid = lay(register, piece, rect);
  if (laid.kind === 'stand_in') return { part, state: no('no_paint') };
  if (laid.kind === 'tiles') return { part, state: no('no_treatment') };
  if (PAINTED_DEAD.includes(piece.part) || row.painted_as === piece.state) return { part, state: no('painted_as') };
  const look = stateLook(piece.state);
  if (look === null) return { part, state: no('no_look') };
  return { part, state: changes(look) ? yes('look') : no('no_change') };
}
