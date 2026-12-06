// The detail on demand of the Level Up hand (kit/addenda/037, rule 4). RED FIRST: nothing is drawn yet.
import type { CardTold } from '../../sim/cards/told';
import type { HandCard, State } from '../../sim/contract/index';
import type { BindContext, Binder } from '../bind';
import type { LayoutElement } from '../layouts';

/** The fact the app gives of a finger at rest (the apps builder's word of Dec 6, 2026, 12:47 PM MT): the card's visible position, or the tool's own id as the layout names it, or null. */
export type HandDetail = { card: number } | { tool: string } | null;

export function handDetail(_elements: LayoutElement[], _ctx: Pick<BindContext, 'state' | 'file'>, _detail: HandDetail | undefined, _tell?: (state: State, card: HandCard) => CardTold): LayoutElement | null {
  return null;
}

/** No screen is bound here (src/ui/bound.ts finds every file of this folder): the drawing is called by the hand's binder. */
export const screens = [] as const;
export const bind: Binder = () => {};
