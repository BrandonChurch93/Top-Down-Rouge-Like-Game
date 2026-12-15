// THE POINTED RULE ON A SCREEN THAT CARRIES A COPY OF ANOTHER SCREEN BEHIND IT (G3, Dec 10, 2026; found on my
// own stills of piece 7, the pointed rule laid from the kit in the binders of mine that still drew it by code).
// A prompt or a notice is composed over a copy of the screen it opens on: the Abandon prompt over the Loadout
// and over Main, the Resume panel and the save notices over Main and the Title. The copy holds that screen's
// pointed rules as its own files hold them: the Loadout's three (over the rider, the starter group and the
// mount group) and the rule of the lettering under the game's name.
// PICK (rule 24 (1); the lead's rule of the round, "nothing rides that makes a thing worse than main"): a
// binder of mine lays the kit's rule in what is its own and LEAVES A COPIED RULE AS ITS OWN SCREEN'S BINDER
// LEAVES IT, so that nothing behind a prompt changes its look the moment the prompt opens. Those screens'
// binders lay no pointed rule yet (src/ui/binders/loadout.ts: the second helper's row O2373, "not now" by his
// word of Dec 10, 12:23 AM MT; title.ts and main_menu.ts: the lettering's rule is in no one's piece by his
// record), so the copied rules stay by code.
// STAND-IN (ui.copied-rule): the names below are the day's state of those three binders, not a rule of the
// look. tests/ui/binders/g3-pointed-rules.test.ts reads from those binders, on their own files, which rules
// they leave by code, and holds a copy to the same: the day one of them lays its rule that test turns red, and
// the cure is to take the name out here (the whole file goes when the set is empty).
// DEC 11, 2026 (the keeper's row O2885, the second helper's find): THE DAY'S STATE MOVED. The Loadout and Main
// lay their pointed rules from the kit (src/ui/binders/g2/pointed.ts, row O2373), and Main's lettering with
// them; the Title's binder still leaves the lettering's rule by code. Main and the Title hold that rule by
// ONE name, so the name alone no longer tells: a copy of Main that kept it by code changed its drawing the
// moment a panel opened over Main. A copied rule stays by code now only in A COPY OF THE TITLE.
// PICK (rule 24 (1); J40): a copy of the Title is told as the files tell it, by the wallet: Main holds the
// menu's wallet on every file and the Title on none (src/ui/binders/g2/wallet.ts `isWallet`, the second
// helper's own telling of a wallet and of its twin above a prompt's dim). The test above holds the answer on
// every carried file by where the rule stands, with no wallet in its reckoning, so a file that broke the
// telling turns it red.
// THE SET IS EMPTY TODAY (Dec 12, 2026; the keeper's row O2373, this one line lent to the second helper by the
// third's word of 6:23 PM MT): the Title's binder lays the rule under the game's name from the kit as Main's
// does (src/ui/binders/title.ts), so no screen leaves a copied rule by code and a copy is laid as its own is.
// Pure: no canvas, no state.
import { each } from './bind';
import { isWallet } from './binders/g2/wallet';
import type { LayoutElement } from './layouts';
import { layPointedRules } from './pointed-rule';

/** The pointed rules that the Title's own binder leaves by code and files of mine carry a copy of, by the name the files give them. */
export const COPIED_RULES: ReadonlySet<string> = new Set<string>();
/** Whether a tree is laid over a copy of the Title: it holds no wallet, where a copy of Main holds the menu's. */
export const overTitle = (elements: LayoutElement[]): boolean => ![...each(elements)].some(isWallet);

/**
 * Every stand-in of the pointed rule in a tree is laid as the kit's three parts (src/ui/pointed-rule.ts), but a
 * rule copied from the Title, which stays as the file has it. Tells how many it laid.
 */
export function layOwnPointedRules(elements: LayoutElement[]): number {
  const copied = overTitle(elements) ? [...each(elements)].filter((el) => COPIED_RULES.has(el.name)).map((el) => ({ el, as: structuredClone(el) })) : [];
  const laid = layPointedRules(elements);
  let back = 0;
  for (const { el, as } of copied) {
    if (JSON.stringify(el) === JSON.stringify(as)) continue;
    for (const key of Object.keys(el)) delete (el as unknown as Record<string, unknown>)[key];
    Object.assign(el, as);
    back++;
  }
  return laid - back;
}
