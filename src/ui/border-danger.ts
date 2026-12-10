// What the app lays of danger at the HUD-safe border (game-plan/BALANCE-feel.md l.105, l.127, l.405): the
// attack-entry chevrons, the marks of a ring's gates, and the boss's marker. Held by tests/ui/border-danger.test.ts.
import type { State } from '../sim/contract/index';
import type { LayoutElement } from './layouts';
import type { WindowLayout } from './window-rule';

/** RED FIRST: the stand-in of the cure's own commit; it lays nothing. */
export function dangerOnBorder(_form: LayoutElement, _state: State, _lay: WindowLayout, _barShown: boolean, _row: number): LayoutElement[] {
  return [];
}
