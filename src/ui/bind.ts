// What a screen shows of the run on hand: a layout file holds the sample content of its moment (the cards
// of a painted hand, a clock at a painted time); a binder lays the state's own content over a copy of it,
// element by element, by the element's name. A screen opened from outside at a moment (Game.openScreen)
// is shown as its file stands. Binders are added in BINDERS, one per screen id.
import type { State } from '../sim/contract/index';
import type { RunUi } from './flow';
import type { LayoutElement, LayoutFile } from './layouts';

export interface BindContext { state: State; ui: RunUi; file: LayoutFile }
export type Binder = (elements: LayoutElement[], ctx: BindContext) => void;

/** Every element of a tree, parents first. */
export function* each(elements: LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { yield el; if (el.children) yield* each(el.children); }
}
export function find(elements: LayoutElement[], test: (el: LayoutElement) => boolean): LayoutElement | null {
  for (const el of each(elements)) if (test(el)) return el;
  return null;
}
export const named = (elements: LayoutElement[], name: string): LayoutElement | null => find(elements, (el) => el.name === name);
/** Put words on an element in the place of its sample: the words are the caller's, read from the data or the state. */
export function setText(el: LayoutElement | null, text: string): void {
  if (el === null) return;
  delete el.text_key;
  delete el.name_id;
  delete el.vars;
  el.text = text;
}

export const BINDERS: Record<string, Binder> = {};

/** The layout of a screen with the run's content laid over it; the file itself is never changed. */
export function bound(file: LayoutFile, state: State | null, ui: RunUi): LayoutFile {
  const binder = BINDERS[file.screen_id];
  if (state === null || binder === undefined) return file;
  const copy: LayoutFile = { ...file, elements: structuredClone(file.elements) };
  binder(copy.elements, { state, ui, file: copy });
  return copy;
}
