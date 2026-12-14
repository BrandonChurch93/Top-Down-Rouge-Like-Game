/// <reference types="vite/client" />
// The layout of a screen with the run's content laid over it. Every file of src/ui/binders/ is a binder:
// it exports `screens` (the screen ids it binds) and `bind` (src/ui/bind.ts, Binder). A file is found by
// being there: nothing is listed by hand, so two people add binders without touching one file.
import type { BinderModule } from './bind';
import type { State } from '../sim/contract/index';
import { bindScreenCaps, screenElements } from './device-caps';
import type { RunUi } from './flow';
import { KEPT_SCREEN, bindKept, keptMoment } from './kept-notice';
import type { LayoutFile } from './layouts';

const found = import.meta.glob<BinderModule>('./binders/*.ts', { eager: true });

/** The binder of each screen id. Two files that name one screen are a fault, told at once. */
export const BINDERS: Record<string, BinderModule['bind']> = {};
for (const [path, mod] of Object.entries(found)) {
  for (const id of mod.screens) {
    if (id in BINDERS) throw new Error(`Two binders name the screen "${id}" (the second is ${path}).`);
    BINDERS[id] = mod.bind;
  }
}

/** The file as it stands when the screen was opened from outside at a fixed moment (live false); else a copy with the binder's content, laid on the moment of the device used last and with its caps where `moment` names the moment the file is of. The file itself is never changed. */
export function bound(screen: string, file: LayoutFile, state: State | null, ui: RunUi, live: boolean, sibling: (moment: string) => LayoutFile | null = () => null, view?: unknown, flashing?: string, moment?: string): LayoutFile {
  // The line of what a Restart kept stands in the Found banner's file and place, by its own binder
  // (src/ui/kept-notice.ts): a screen has one binder by its file, and this notice has no file of its own.
  const binder = screen === KEPT_SCREEN && state !== null && keptMoment(state, ui) !== null ? bindKept : BINDERS[screen];
  if (!live || binder === undefined) return file;
  // THE CAPS OF EVERY SCREEN FOLLOW THE DEVICE USED LAST (rows O3154 to O3158; src/ui/device-caps.ts), where
  // the caller hands the name of the moment the file is of: the screen is bound on the moment the data's
  // builder laid for that device where one is carried (`screenElements`), and after the binder its caps bear
  // the letters the app says (`bindScreenCaps`).
  const copy: LayoutFile = { ...file, elements: moment === undefined ? structuredClone(file.elements) : screenElements(file, { ui, sibling }, moment) };
  binder(copy.elements, { screen, state, ui, file: copy, carried: file, sibling, ...(view === undefined ? {} : { view }), ...(flashing === undefined ? {} : { flashing }) });
  if (moment !== undefined) bindScreenCaps(copy.elements, { ui });
  return copy;
}
