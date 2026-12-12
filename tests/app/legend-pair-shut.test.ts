// ROW O3034 (the keeper's; the lead's fr8r192 (2) of Dec 11, 2026 gave the pick to the scaffold builder): THE KEY
// LEGEND'S PAIR OF A CONTROL THAT TAKES NO PRESS IS LEFT OUT, held on the composer alone.
//
// THE PLAN (READ on main caf5e0f3):
//   game-plan/LEAD-RULINGS.md l.329, LR242 (5): "On the computer the key legend names the key with the word";
//   game-plan/GAME-PLAN-exact-rules.md l.129, H6: "starting, resuming, buying, importing, exporting new progress
//     or deleting is disabled there";
//   game-plan/LEAD-RULINGS.md l.445, rule DR (a dimmed thing owes a reason line);
//   game-plan/SCREENS-menus.md l.544: "not a disabled Resume".
// THE PICK (the scaffold builder, Dec 11, 2026, 1:50 AM MT; the plan has no line for a legend under a dead
// control): the pair, the cap and its word, is not drawn while the control it names is refused; the other pairs
// stand where the file laid them, nothing moved into its place.
// THE CODE: src/ui/compose.ts `shutPairs`, gathered with `shutEls` from `ComposeOptions.shut`.
//
// HELD HERE, on the carried files of the Pause in the window that has its own keyboard, at every Text size, each
// legend group composed alone with a telling of this file's own (no core, no save):
//   CONTROL  the files carry a legend whose word names a control of the same file, and a pair more;
//   (1)      told that control is refused, the group is drawn as a file that never carried the pair is: item
//            for item; told nothing is refused, as with no telling at all;
//   (2)      a cap and a word that stand ON a control are no pair of a legend: on a control told refused, a cap
//            and the control's own word laid on it are both still drawn.
// The road of the page that lost the claim is held in tests/app/old-tab-pause.test.ts, (d) (floor reader 8's).
// NOT HELD HERE: a legend a binder lays that no carried file holds; the touch windows (their carried Pause
// holds no cap).
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { compose, controlId, takesPress } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { WINDOW_NAMES, layoutFile, makeCore, windowOf } from './helpers';

/** The Pause's screen and its carried moments (src/ui/layouts/pause/: the files' own names). */
const PAUSE = 'pause';
const MOMENTS = ['pause_build', 'pause_stats'] as const;
/** The windows that have their own keyboard (src/app/core.ts: "a touch window has what was told it"). */
const KEYED = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object').filter((name) => !windowOf(name).touch);

interface Pair { group: LayoutElement; cap: LayoutElement; word: LayoutElement; key: string }
/** The legend's pairs as a file carries them: in a group that is no control, a plate with its letters and the bare word of a text key just after it. */
function pairsOf(file: LayoutFile): Pair[] {
  const out: Pair[] = [];
  (function read(list: readonly LayoutElement[]): void {
    for (const group of list) {
      const kids = group.children ?? [];
      if (!takesPress(group)) kids.forEach((word, i) => {
        const cap = kids[i - 1];
        if (cap === undefined || cap.part === undefined || cap.text === undefined || cap.role !== undefined) return;
        if (word.text_key === undefined || word.part !== undefined || word.role !== undefined || word.children !== undefined) return;
        out.push({ group, cap, word, key: word.text_key });
      });
      read(kids);
    }
  })(file.elements);
  return out;
}
/** The controls of a file, by the ids they are pressed by (no card among the Pause's: the count of cards is none). */
function controlsOf(file: LayoutFile): Map<string, LayoutElement> {
  const out = new Map<string, LayoutElement>();
  (function read(list: readonly LayoutElement[]): void {
    for (const el of list) { if (takesPress(el)) out.set(controlId(el, 0), el); read(el.children ?? []); }
  })(file.elements);
  return out;
}

describe('row O3034: the key legend\'s pair of a control that takes no press is left out', () => {
  for (const window of KEYED) {
    const core = makeCore(window);
    const lay = core.layout();
    const drawn = (file: LayoutFile, el: LayoutElement, shut?: (id: string) => boolean): Composed =>
      compose({ ...file, elements: [el] }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, ...(shut ? { shut } : {}) });
    const texts = (page: Composed): string[] => page.items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

    for (const moment of MOMENTS) for (const scale of textScales()) {
      const file = layoutFile(PAUSE, moment, lay.family, scale);
      const controls = controlsOf(file);
      const named = pairsOf(file).filter((pair) => controls.has(pair.key));
      const at = `${window}, ${moment} at Text ${scale}`;

      it(`${at}: CONTROL: the file carries a legend pair whose word names a control of the file, and a pair more in its group`, () => {
        expect(named.length).toBeGreaterThan(0);
        for (const pair of named) {
          expect(pairsOf(file).filter((other) => other.group === pair.group).length, `the pairs of "${pair.group.name}"`).toBeGreaterThan(1);
          expect(texts(drawn(file, pair.group)), `"${words(pair.key)}" is drawn where nothing is told`).toContain(words(pair.key));
        }
      });

      it(`${at}: (1) told the control is refused, the legend is drawn as a file without the pair is; told nothing is refused, as with no telling`, () => {
        for (const pair of named) {
          const without: LayoutElement = { ...pair.group, children: pair.group.children!.filter((el) => el !== pair.cap && el !== pair.word) };
          const calm = drawn(file, pair.group);
          const refused = drawn(file, pair.group, (id) => id === pair.key);
          expect(refused.items, `the pair of "${pair.key}" is not drawn, the rest stands`).toEqual(drawn(file, without).items);
          expect(refused.items.length, 'and that is fewer items than the whole legend').toBeLessThan(calm.items.length);
          expect(texts(refused)).not.toContain(words(pair.key));
          expect(drawn(file, pair.group, () => false).items, 'nothing refused: the whole legend').toEqual(calm.items);
        }
      });

      it(`${at}: (2) a cap and a word laid ON the control are no legend pair: both are still drawn on the control told refused`, () => {
        for (const pair of named) {
          const control = controls.get(pair.key)!;
          const laidOn: LayoutElement = { ...control, children: [...(control.children ?? []), pair.cap, pair.word] };
          const count = (page: Composed, text: string): number => texts(page).filter((one) => one === text).length;
          const refused = drawn(file, laidOn, (id) => id === pair.key);
          const calm = drawn(file, laidOn);
          expect(refused.controls.find((c) => c.id === pair.key)?.enabled, 'the control is drawn dead').toBe(false);
          expect(count(refused, pair.cap.text!), `the cap "${pair.cap.text}" stands`).toBe(count(calm, pair.cap.text!));
          expect(count(calm, pair.cap.text!)).toBeGreaterThan(0);
          expect(count(refused, words(pair.key)), `the word "${words(pair.key)}" stands as often as on the live control`).toBe(count(calm, words(pair.key)));
          expect(refused.items.length, 'no item is left out').toBe(calm.items.length);
        }
      });
    }
  }
});
