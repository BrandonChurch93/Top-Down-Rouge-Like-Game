// The fixed bindings of the Remap keys view, for the tests that hold a bound list to its composed file
// (src/ui/binders/remap_keys.ts `FIXED`; the lead's ruling fr7zh of Dec 11, 2026, on floor reader 7's fault 44:
// "the cap of Esc in the row of Pause is the fixed binding shown, not a slot a player sets"). No word and no
// key is typed here: which slot is fixed is read off the list, by the word its cap bears.
import { FIXED, deviceOn, keysOn, rowsOn } from '../../../src/ui/binders/remap_keys';
import type { LayoutElement } from '../../../src/ui/layouts';

/** Whether a slot of a list shows a fixed binding. */
export const fixedOn = (elements: LayoutElement[], action: string, slot: number): boolean => FIXED[deviceOn(elements)].includes(keysOn(elements)[action]?.[slot] ?? '');
/**
 * A bound tree without the switch the binder lays on a fixed binding's slot (its PICK of a look: such a slot
 * is switched off, and nothing else of it is touched): what is left is held to the file as composed. That the
 * switch lies on those slots and on no other is held by tests/ui/binders/remap_keys.test.ts. A copy.
 */
export function unfixed(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  for (const { action, slots } of rowsOn(copy)) slots.forEach((slot, i) => { if (fixedOn(copy, action, i)) delete slot.off; });
  return copy;
}
