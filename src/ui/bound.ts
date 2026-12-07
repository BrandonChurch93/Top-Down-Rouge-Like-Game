/// <reference types="vite/client" />
// The layout of a screen with the run's content laid over it. Every file of src/ui/binders/ is a binder:
// it exports `screens` (the screen ids it binds) and `bind` (src/ui/bind.ts, Binder). A file is found by
// being there: nothing is listed by hand, so two people add binders without touching one file.
import type { BinderModule } from './bind';
import type { State } from '../sim/contract/index';
import type { RunUi } from './flow';
import type { LayoutElement, LayoutFile } from './layouts';

const found = import.meta.glob<BinderModule>('./binders/*.ts', { eager: true });

/** The binder of each screen id. Two files that name one screen are a fault, told at once. */
export const BINDERS: Record<string, BinderModule['bind']> = {};
for (const [path, mod] of Object.entries(found)) {
  for (const id of mod.screens) {
    if (id in BINDERS) throw new Error(`Two binders name the screen "${id}" (the second is ${path}).`);
    BINDERS[id] = mod.bind;
  }
}

/**
 * THE CHEST'S SHOW STANDS ON ITS OWN GROUND (kit/addenda/045-the-chests-show-on-a-darker-ground.md, rule 1: "On
 * every moment of the chest's show, from the chest landing to the close of its summary, and under a lesson laid
 * over it, the ground between the field and the show is black at `chest_show_ground_black`"; rule 4: "the page
 * answering the layouts' `"dim": "play"` with the chest's value on a chest moment"). The carried files of the
 * chest's screen say live play's ground; the page lays the styles' row of the chest in its place
 * (src/data/ui/styles.json `dim_layer_chest`, made by the data from the setting: no strength is typed here).
 * Level up, Evolve and Pause are other screens and keep the word their files carry (rule 2).
 */
const CHEST_SCREEN = 'chest', GROUND_OF_PLAY = 'play', GROUND_OF_CHEST = 'chest';
function ownGround(elements: LayoutElement[]): LayoutElement[] {
  let moved = false;
  const next = elements.map((el) => {
    const children = el.children === undefined ? undefined : ownGround(el.children);
    if (el.dim !== GROUND_OF_PLAY && children === el.children) return el;
    moved = true;
    return { ...el, ...(el.dim === GROUND_OF_PLAY ? { dim: GROUND_OF_CHEST } : {}), ...(children === undefined ? {} : { children }) };
  });
  return moved ? next : elements;
}

/** The file as it stands when the screen was opened from outside at a fixed moment (live false); else a copy with the binder's content. The file itself is never changed. */
export function bound(screen: string, carried: LayoutFile, state: State | null, ui: RunUi, live: boolean, sibling: (moment: string) => LayoutFile | null = () => null, view?: unknown, flashing?: string): LayoutFile {
  // The chest's own ground, on every file of its screen, bound or opened from outside.
  const grounded = screen === CHEST_SCREEN ? ownGround(carried.elements) : carried.elements;
  const file: LayoutFile = grounded === carried.elements ? carried : { ...carried, elements: grounded };
  const binder = BINDERS[screen];
  if (!live || binder === undefined) return file;
  const copy: LayoutFile = { ...file, elements: structuredClone(file.elements) };
  binder(copy.elements, { screen, state, ui, file: copy, sibling, ...(view === undefined ? {} : { view }), ...(flashing === undefined ? {} : { flashing }) });
  return copy;
}
