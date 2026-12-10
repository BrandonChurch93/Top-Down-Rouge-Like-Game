// A BINDER THAT LAYS THE POINTED RULE FROM THE KIT (the keeper's row O2373; the lead's ruling s2p of Dec 9, 2026:
// "each binder calls it once; the page road is not touched").
//
// The carried files hold the pointed rule's stand-in (the kit's first `divider`, whose row says `fault`, or two
// hairlines by code with a diamond of `pips` between them); src/ui/pointed-rule.ts `layPointedRules` turns each
// into the kit's three parts in the rule's own box, which it does not move. The Pause, the Settings, the chest and
// the results call it at the foot of their own `bind`. The binders of the menus are laid as one hand over
// another (`walleted`, `headed`, `cleared`): `pointed` is the outermost of them, so the rule is laid ONCE, after
// every other hand has laid the tree, on the whole of it (a screen dimmed under a prompt with it).
import type { Binder } from '../../bind';
import { layPointedRules } from '../../pointed-rule';

/** The binder given, and after it the pointed rules of its tree laid from the kit. */
export const pointed = (bind: Binder): Binder => (elements, ctx) => {
  bind(elements, ctx);
  layPointedRules(elements);
};
