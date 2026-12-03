// The turn of the figure on its plinth (Store, Outfitter, Stable): a field of the screen's view, stepped by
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
 */
export function turned(turn: number, control: string): number | null {
  const way = control === TURN.left ? -1 : control === TURN.right ? 1 : 0;
  if (way === 0) return null;
  return (((turn + way * turnStepDeg()) % WHOLE_TURN_DEG) + WHOLE_TURN_DEG) % WHOLE_TURN_DEG;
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
