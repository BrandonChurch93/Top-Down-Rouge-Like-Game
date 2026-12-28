import { RIDE_OUT } from './binders/loadout';
import { controlId } from './compose';
import type { LayoutFile } from './layouts';
import { pctOf, WAIT_WORDS } from './wait-progress';
import { hasWords } from './words';

// The phone deck has no spare row below Ride Out. Use its fixed-size gold face for the
// whole wait, reserving room for three digits so the label doesn't resize as files arrive.
const LABEL_EM = 16;

export function loadoutWait(file: LayoutFile, share: number, has: (key: string) => boolean = hasWords): LayoutFile | null {
  return buttonWait(file, RIDE_OUT, share, has);
}

export function buttonWait(file: LayoutFile, control: string, share: number, has: (key: string) => boolean): LayoutFile | null {
  const at = file.elements.findIndex(el => el.box !== undefined && controlId(el, 0) === control);
  if (at < 0) return null;
  const elements = file.elements.slice();
  const button = elements[at]!;
  const size = Math.floor(button.box![2]! / LABEL_EM);
  elements[at] = {
    ...button, state: 'pressed',
    ...(has(WAIT_WORDS) ? {
      control, text_key: WAIT_WORDS, vars: { pct: pctOf(share) },
      size: Math.min(button.size ?? size, size), lines: 1,
    } : {}),
  };
  return { ...file, elements };
}
