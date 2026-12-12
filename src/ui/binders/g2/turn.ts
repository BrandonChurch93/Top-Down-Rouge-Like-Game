// The turn of the figure on its plinth (Store, Outfitter, Loadout, Stable): a field of the screen's view, stepped by
// the two curved arrows. game-plan/GAME-PLAN-settings.md, the table of bindings by screen (l.276 on), the
// row "Store, Outfitter, Loadout, Stable | Turn the plinth": "tap the two curved gold arrows (45 deg per
// tap)", "`[` and `]` (or `J` and `L`) step 45 deg left/right", "`LT` and `RT` step 45 deg left/right".
// The step is read by its name in src/data (the plan's "Crisp 45 deg angle snaps on button press"). Not a
// binder: src/ui/bound.ts finds only the files of src/ui/binders/ itself.
import { proseNumber } from '../../../data/index';
import type { LayoutElement, LayoutFile } from '../../layouts';

/** The two arrows, by the ids their names give them (compose's controlId). */
export const TURN = { left: 'turn_left', right: 'turn_right' } as const;
/** A whole turn, in degrees: a unit of angle, not a number of the game. */
const WHOLE_TURN_DEG = 360;
/** The degrees one press turns the figure. */
export const turnStepDeg = (): number => proseNumber('reduce_motion_plinth_snap_deg');
/** The turn a view holds: the degrees the figure stands turned to the right of its front, from none to under a whole turn. */
export const turnOf = (view: { turn?: number }): number => view.turn ?? 0;

/**
 * The turn after a press on one of the two arrows; null where the control is neither. PICK (the plan's row
 * names the step and not what a turn is counted from, nor that a pick or a tab sets it back): the turn is
 * counted to the right of the front, a press to the left takes one step off and a press to the right puts
 * one on, round and round; it stays through a pick and a tab, so the same press the other way undoes it.
 * FROM BETWEEN TWO STEPS (a held key, a drag or the Right Stick turns the plinth smoothly, the same row of the
 * plan; row O2723, floor reader 4's ask of Dec 10, 2026, 7:06 PM MT) a press goes to the NEXT WHOLE STEP that
 * way and no further: the plan's "Crisp 45 deg angle snaps on button press" is a snap to a step, and so the
 * front, the one stand that shows the figure's own picture, is reached again by taps. PICK (the row names no
 * stand a tap lands on from between): the next whole step that way. To undo: add the step to the turn as it is.
 */
export function turned(turn: number, control: string): number | null {
  const way = control === TURN.left ? -1 : control === TURN.right ? 1 : 0;
  if (way === 0) return null;
  const step = turnStepDeg(), steps = turn / step;
  // To the right the first whole step past the turn, to the left the first before it; from a whole step, one step.
  const to = (way > 0 ? Math.floor(steps) + way : Math.ceil(steps) + way) * step;
  return ((to % WHOLE_TURN_DEG) + WHOLE_TURN_DEG) % WHOLE_TURN_DEG;
}
/** A view after a press on an arrow: the view with its turn; null where the control is neither arrow. */
export function turnView<V extends { turn?: number }>(view: V, control: string): V | null {
  const turn = turned(turnOf(view), control);
  return turn === null ? null : { ...view, turn };
}

/** The composed stand-in of a turned figure (the Store's moment `preview_turned`: the art of a turned figure is owed) and the picture it stands in for. */
export const TURNED = { moment: 'preview_turned', name: 'PLACEHOLDER TURNED', art: 'preview art ' } as const;
export const turnedOn = (elements: LayoutElement[]): boolean => elements.some((el) => el.name === TURNED.name);

/**
 * What the composed files can show of a turn: where the figure stands turned from its front, the stand-in
 * of the moment `preview_turned` takes the picture's place; at the front the picture of a sibling (`front`)
 * takes the stand-in's. With no sibling at hand the file stays. Returns the picture laid back, for the
 * caller to set to the thing picked.
 */
export function showTurn(elements: LayoutElement[], turn: number, sibling: (moment: string) => LayoutFile | null, front: string): LayoutElement | null {
  const stand = elements.findIndex((el) => el.name === TURNED.name), art = elements.findIndex((el) => el.name.startsWith(TURNED.art));
  if (turn !== 0 && stand < 0 && art >= 0) {
    const from = sibling(TURNED.moment)?.elements.find((el) => el.name === TURNED.name);
    if (from !== undefined) elements.splice(art, 1, structuredClone(from));
  } else if (turn === 0 && stand >= 0) {
    const from = sibling(front)?.elements.find((el) => el.name.startsWith(TURNED.art));
    if (from !== undefined) { const back = structuredClone(from); elements.splice(stand, 1, back); return back; }
  }
  return null;
}

/**
 * The build's own composed stand-ins of a turned figure (pipeline/compose/layouts/, carried as not approved:
 * Brandon has not seen them), for the three screens the planning composed no turn for. `turned` is the moment
 * that holds the stand-in, `front` the moment it was laid over, `art` the head of the figure's picture's name.
 * `own`: the stand-in takes the box of the picture it stands in for (the Stable's is laid in the mount's own
 * box, pipeline/compose/moments/stable.py); else it keeps the box its file gives it (the Outfitter's is the
 * figure's box on the plinth, the library's own form), and is laid only where the file's plinth is its own.
 */
export interface Stand { turned: string; front: string; art: string; own: boolean }
export const STANDS = {
  stable: { turned: 'stall_turned_not_approved', front: 'stall_save_a', art: 'mount art ', own: true },
  outfitter: { turned: 'look_turned_not_approved', front: 'owned_equip', art: 'preview art ', own: false },
  // The Loadout's (floor reader 1's red (d) of rev 278; pipeline/compose/moments/loadout.py): the figure that rides out, in its own box.
  loadout: { turned: 'ride_turned_not_approved', front: 'save_a', art: 'preview ', own: true },
} as const satisfies Record<string, Stand>;
const PLINTH = 'plinth';

interface Place { list: LayoutElement[]; at: number; el: LayoutElement }
/** The first element a test holds for, with the list that holds it, however deep. */
function place(elements: LayoutElement[], is: (el: LayoutElement) => boolean): Place | null {
  for (const [at, el] of elements.entries()) {
    if (is(el)) return { list: elements, at, el };
    const within = el.children === undefined ? null : place(el.children, is);
    if (within !== null) return within;
  }
  return null;
}
const sameBox = (a: number[] | undefined, b: number[] | undefined): boolean => a !== undefined && b !== undefined && a.length === b.length && a.every((n, i) => n === b[i]);
/** A stand-in in another box: its own children keep their edges' distance from its edges. */
function boxed(stand: LayoutElement, box: number[]): LayoutElement {
  const was = stand.box;
  if (was === undefined) return stand;
  const grown = box.map((n, i) => n - was[i]!).slice(-was.length / 2);
  for (const kid of stand.children ?? []) if (kid.box !== undefined) kid.box = kid.box.map((n, i) => (i < grown.length ? n : n + grown[i - grown.length]!));
  stand.box = [...box];
  return stand;
}

/**
 * The turn on a screen whose stand-in is the build's own (STANDS): where the figure stands turned from its
 * front and the file holds the figure's picture, the stand-in of the sibling `turned` takes the picture's
 * place, wherever in the file it lies; at the front, on the file of the stand-in itself, the picture of the
 * sibling `front` takes the stand-in's. With no sibling at hand (the moment is not carried) the file stays.
 * Returns the picture laid back, for the caller to set to the thing picked.
 */
export function standTurned(elements: LayoutElement[], turn: number, sibling: (moment: string) => LayoutFile | null, of: Stand): LayoutElement | null {
  const isArt = (el: LayoutElement): boolean => el.name.startsWith(of.art) && el.picture !== undefined;
  const isStand = (el: LayoutElement): boolean => el.name === TURNED.name;
  const stand = place(elements, isStand), art = place(elements, isArt);
  if (turn !== 0 && stand === null && art !== null) {
    const file = sibling(of.turned);
    const from = file === null ? null : place(file.elements, isStand)?.el;
    if (file === null || from === null || from === undefined) return null;
    if (of.own) { if (art.el.box !== undefined) art.list.splice(art.at, 1, boxed(structuredClone(from), art.el.box)); return null; }
    const plinth = (list: LayoutElement[]): number[] | undefined => place(list, (el) => el.name === PLINTH)?.el.box;
    if (sameBox(plinth(elements), plinth(file.elements))) art.list.splice(art.at, 1, structuredClone(from));
  } else if (turn === 0 && stand !== null) {
    const file = sibling(of.front);
    const from = file === null ? null : place(file.elements, isArt)?.el;
    if (from !== null && from !== undefined) {
      const back = structuredClone(from);
      // A stand-in in the picture's own box hands that box back: a picture's box is its file's, not the front's.
      if (of.own && stand.el.box !== undefined) back.box = [...stand.el.box];
      stand.list.splice(stand.at, 1, back);
      return back;
    }
  }
  return null;
}
