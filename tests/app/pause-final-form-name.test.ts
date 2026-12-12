// ON PAUSE, THE BUILD ROW OF A WEAPON THAT HAS EVOLVED READS THE FINAL FORM'S NAME, NOT THE BASE WEAPON'S.
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR498 (2): "A final form's row reads its name, then `Evolved`
// (`run.pause.item_evolved`) or `Fused` (`run.pause.item_fused`) for `Rank N`, no marks, no third line, in
// the gold-rimmed `slot.hud.final`". game-plan/GAME-PLAN-text.md l.757: "An evolved form or fusion: its one or
// two sentences ... On the Pause the Build row of a final form shows its name, then `run.pause.item_evolved`
// or `run.pause.item_fused` where `run.pause.item_rank` stands on a ranked row, no pips and no third line".
// game-plan/rulings/LR491.md l.686: "The Pause's Build row of a final form reads its name, then `Evolved` or
// `Fused` where `Rank N` stands". The composed sample of that row is the final form by its own name:
// research/round7/compose/list/text_fit.md l.3496, `run.pause.item_evolved` on the element
// "Sunderlance final form" (Sunderlance is the catalogue's `Evolved name` of the Knight's Lance).
//
// ON MAIN (c8fa7029), MEASURED on the four windows on a real ride paused at its first step, the starter's slot
// told evolved: the row draws the picture of the final form (assets/items/evolved_crimson_oath.webp), then
// "Greatsword", then "Evolved": the base weapon's name under the final form's picture. READ:
// src/ui/binders/pause.ts l.135 sets `nameOf(slot.item)`, and a slot that has evolved keeps the base weapon's
// id and tells the form (src/sim/weapons/recipes.ts l.123 to l.125; src/ui/item-art.ts `shownItem` gives the
// picture by the form). A fusion's slot holds the fusion's own id, so its row reads its own name.
//
// THE BED: a ride of the first level on a quiet field through the core (tests/app/helpers.ts), the starter's
// slot told evolved by hand in the one word the rules write (`form`, recipes.ts l.125), Pause opened by its own
// control; the Build tab is the one Pause opens on.
//
// WHAT IS HELD: that the words drawn before `Evolved` are the final form's name as the catalogue has it, and
// that the base weapon's name stands nowhere on the page; and, as guards that pass on main, that a ranked row
// reads the weapon's own name before its rank, and that the evolved row reads `Evolved` where the rank stood
// under the final form's picture. NOT HELD HERE: a fused row; the gold rim; the Stats tab; the results' rows
// (game-plan/SCREENS-run.md l.820 names its samples by the base weapons).
// No name of the game is typed: the weapon is the ride's own starter, its final form the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { weapons } from '../../src/data/index';
import { shownItem } from '../../src/ui/item-art';
import { nameOf, words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { composed, makeCore, quietField } from './helpers';

const FIRST_LEVEL = 'LA1.1';
const PAUSE = 'pause';
const BUILD = 'pause_build';
const EVOLVED_WORD = words('run.pause.item_evolved');

/** A ride of the first level paused at its first step, the starter's slot as it joined or told evolved. */
function paused(window: string, evolved: boolean): { core: Core; base: string; final: string; rank: number } {
  const core = makeCore(window, undefined, quietField);
  core.rideAt(FIRST_LEVEL, true);
  core.step();
  const slot = core.state()!.build.weapons[0]!;
  const final = weapons[slot.item]!.armoury['Evolved ID']!;
  if (evolved) slot.form = 'evolved';
  expect(core.act(PAUSE), 'Pause opens').not.toBe('none');
  core.step();
  expect(core.screen()).toMatchObject({ id: PAUSE, moment: BUILD });
  return { core, base: slot.item, final, rank: slot.rank };
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const pictures = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined ? [item.art.address] : []));
/** The words drawn next before a word of the page. */
function before(core: Core, word: string): string | undefined {
  const all = texts(core);
  const at = all.indexOf(word);
  return at < 1 ? undefined : all[at - 1];
}

describe('Pause, the Build tab: "A final form\'s row reads its name, then `Evolved`" (LR498 (2))', () => {
  it('the bed: the starter has a final form of another name in the catalogue', () => {
    const { base, final } = paused('wide', false);
    expect(final).not.toBe(base);
    expect(shownItem({ item: base, form: 'evolved' })).toBe(final);
    expect(nameOf(final)).not.toBe(nameOf(base));
  });

  for (const window of WINDOWS) {
    it(`${window}: the bed: a ranked row reads the weapon's own name, then its rank`, () => {
      const { core, base, rank } = paused(window, false);
      expect(before(core, words('run.pause.item_rank', { rank }))).toBe(nameOf(base));
      expect(texts(core)).not.toContain(EVOLVED_WORD);
    });

    it(`${window}: the bed: the evolved row reads \`Evolved\` where the rank stood, under the final form's picture`, () => {
      const { core, final, rank } = paused(window, true);
      expect(texts(core)).toContain(EVOLVED_WORD);
      expect(texts(core)).not.toContain(words('run.pause.item_rank', { rank }));
      expect(pictures(core).some((address) => address.includes(final)), `a picture of ${final} is drawn`).toBe(true);
    });

    it(`${window}: the evolved row reads the final form's name before \`Evolved\``, () => {
      const { core, final } = paused(window, true);
      expect(before(core, EVOLVED_WORD)).toBe(nameOf(final));
    });

    it(`${window}: the base weapon's name stands nowhere on the page once it has evolved`, () => {
      const { core, base } = paused(window, true);
      expect(texts(core)).not.toContain(nameOf(base));
    });
  }
});
