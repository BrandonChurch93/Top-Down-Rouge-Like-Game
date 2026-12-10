// THE BADGE OF A CHANGE IS AS WIDE AS ITS WORD'S BADGE IS COMPOSED (the cards and chests builder's row CP2 of
// Dec 9, 2026, 11:34 PM MT, named mine by the lead's s2ab: "with two Evolutions ready the word Evolution stands
// on the plate laid for Fusion and runs past its ends").
//
// The file of a choice among changes holds a card composed as an evolution and a card composed as a fusion,
// each with its badge as wide as its own word asks (game-plan/GAME-PLAN-text.md l.218, l.219:
// `run.chest.choice_badge_evolve`, `run.chest.choice_badge_fuse`). The binder gives a card the word of the
// change it shows and the plate kept the width of the file's card: the longer word on the shorter plate ran
// past its ends, the shorter on the longer stood with bare room beside it.
//
// PICK (rule 24 (1); no rule of the composed look names the badge of a card that shows the other kind): a
// badge takes the width the SAME file composes for the badge of the word it now says, from its own leading
// edge, where the file composes one; else it stays as it is. Reasons: the composer made that width for that
// word at that Text size on that shape, so no width is reckoned or typed here; and the badge keeps its place.
import type { LayoutElement } from '../../layouts';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** The keys of the badges' words begin so (game-plan/GAME-PLAN-text.md l.218, l.219). */
const KEY_BADGE = 'run.chest.choice_badge_';

const kids = (el: LayoutElement): LayoutElement[] => el.children ?? [];
function* each(list: readonly LayoutElement[]): Generator<LayoutElement> { for (const el of list) { yield el; yield* each(kids(el)); } }
const isBadge = (el: LayoutElement): boolean => el.box !== undefined && el.text_key?.startsWith(KEY_BADGE) === true;

/**
 * The widths a file composes for its badges, by the word's key: read BEFORE the binder gives the cards their
 * words. Returns the fitting, to be run AFTER it: every badge takes the width composed for the word it says.
 * A word the file composes at two widths is left out (no file does; then nothing is chosen for it here).
 */
export function badgeFit(elements: readonly LayoutElement[]): (bound: readonly LayoutElement[]) => void {
  const composed = new Map<string, number | null>();
  for (const el of each(elements)) {
    if (!isBadge(el)) continue;
    const wide = el.box![W]!;
    const held = composed.get(el.text_key!);
    composed.set(el.text_key!, held === undefined || held === wide ? wide : null);
  }
  return (bound) => {
    for (const el of each(bound)) {
      if (!isBadge(el)) continue;
      const wide = composed.get(el.text_key!);
      if (wide === undefined || wide === null) continue;
      el.box = [el.box![X]!, el.box![Y]!, wide, el.box![H]!];
    }
  };
}
