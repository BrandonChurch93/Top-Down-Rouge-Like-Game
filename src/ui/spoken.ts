// The name of a control that is drawn with no word: what the key legend calls it, and a screen reader.
//
// game-plan/LEAD-RULINGS.md LR242 (5): "On the computer the key legend names the key with the word from
// `menu.common.back`; that key and a new `menu.common.close` (`CLOSE`, PROPOSAL) are also the controls' names
// for a screen reader." The two controls are the icon boxes of LR242 (1) and (2): the left arrow of a view that
// replaces the whole screen, and the X at the top right corner of a panel. Each is "No word" on the screen, so
// its name is nowhere in its layout; it is here, by its key of the words' table (game-plan/GAME-PLAN-text.md
// l.361, l.362).
import type { LayoutElement } from './layouts';
import { words } from './words';

/** The part of the kit both controls are (LR242: "the icon box"). */
export const ICON_BOX = 'button.iconbox';
/** The icon of each of the two, with the key of its name. */
export const SPOKEN_KEYS: Readonly<Record<string, string>> = {
  'icon.back': 'menu.common.back',
  'icon.close': 'menu.common.close',
  'icon.close.light': 'menu.common.close',
};

/** The key of the name of a control drawn with no word; null for every other element (a worded button says its own words). */
export function spokenKey(el: LayoutElement): string | null {
  return el.part === ICON_BOX && el.icon !== undefined ? SPOKEN_KEYS[el.icon] ?? null : null;
}
/** The name itself, in the words of the table. */
export function spokenName(el: LayoutElement): string | null {
  const key = spokenKey(el);
  return key === null ? null : words(key);
}
