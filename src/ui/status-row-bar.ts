// THE ROW OF STATUS MARKS UNDER THE BOSS'S BAR, FROM A RUN'S STATE AND A BAR'S FILE (the keeper's row O2008): NOT
// BUILT YET. The names the tests ask for stand here and lay nothing.
import type { State } from '../sim/contract/index';
import type { BarFight } from './hud-top';
import type { LayoutElement, LayoutFile } from './layouts';
import type { Stacks } from './status-row';
import { layoutWindow, referenceSize, referenceWindow } from './window-rule';
import type { Family, WindowLayout } from './window-rule';

export const BAR = 'boss health bar';
export function referenceLayout(family: Family): WindowLayout {
  const ref = referenceSize(family);
  return layoutWindow(referenceWindow(family, { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt }));
}
export type StacksReader = (state: State, enemyId: number) => Stacks;
export const stacksOf: StacksReader = () => ({});
export function barStatuses(_state: State, _reader: StacksReader = stacksOf): { shown: string[]; stacks: Stacks } { return { shown: [], stacks: {} }; }
export function bindStatusRow(_elements: LayoutElement[], _file: Pick<LayoutFile, 'shape' | 'text_scale'>, _state: State, _fight: BarFight | null, _lay?: WindowLayout, _reader: StacksReader = stacksOf): void { /* not built */ }
