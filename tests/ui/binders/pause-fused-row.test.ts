// ON PAUSE, THE BUILD ROW OF A FUSED WEAPON READS THE FUSION'S OWN NAME, THEN `Fused` (row O3236 of the keeper's
// list, its finder's line as the keeper passed it, Dec 11, 2026, 6:57 PM MT: "the FUSED row is right on main
// and no test of main names its word (run.pause.item_fused): hold it in your test so the cure does not turn
// it").
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR498 (2): "A final form's row reads its name, then `Evolved`
// (`run.pause.item_evolved`) or `Fused` (`run.pause.item_fused`) for `Rank N`, no marks, no third line".
//
// WHY THE TWO FORMS DIFFER IN THE BINDER (READ: src/sim/weapons/recipes.ts, `makeRecipe`): a weapon that
// evolves keeps its base weapon's id in its slot and tells the form; a fusion's slot holds the fusion's own id.
// So the name of a fused row is the name of the slot's own item, and the cure of the evolved row's name (the
// final form's, src/ui/item-art.ts `shownItem`) must leave it so.
//
// THE BED, as the evolved row's test lays its own (tests/app/pause-final-form-name.test.ts, floor reader 3's):
// a ride of the first level on a quiet field through the core, the starter's slot told fused by hand in the
// words the rules write (the fusion's id and `form`), Pause opened by its own control.
//
// WHAT IS HELD, in each window of the showcase and for every fusion of the data: the words drawn before
// `Fused` are the fusion's name as the catalogue has it; no rank is drawn on that row; the starter's own name
// stands nowhere on the page. No name and no number of the game is typed: the fusions are the data's.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../../src/app/core';
import { fusions } from '../../../src/data/weapons';
import { nameOf, words } from '../../../src/ui/words';
import { composed, makeCore, quietField } from '../../app/helpers';
import { WINDOWS } from './screens3_helpers';

const FIRST_LEVEL = 'LA1.1';
const PAUSE = 'pause';
const BUILD = 'pause_build';
const FUSED_WORD = words('run.pause.item_fused');
const FUSIONS = Object.keys(fusions);

/** A ride of the first level paused at its first step, the starter's slot told fused into `fusion`. */
function paused(window: string, fusion: string): { core: Core; base: string; rank: number } {
  const core = makeCore(window, undefined, quietField);
  core.rideAt(FIRST_LEVEL, true);
  core.step();
  const slot = core.state()!.build.weapons[0]!;
  const base = slot.item;
  const rank = slot.rank;
  slot.item = fusion;
  slot.form = 'fusion';
  expect(core.act(PAUSE), 'Pause opens').not.toBe('none');
  core.step();
  expect(core.screen()).toMatchObject({ id: PAUSE, moment: BUILD });
  return { core, base, rank };
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
/** The words drawn next before a word of the page. */
function before(core: Core, word: string): string | undefined {
  const all = texts(core);
  const at = all.indexOf(word);
  return at < 1 ? undefined : all[at - 1];
}

describe('Pause, the Build tab: a fused row reads the fusion\'s own name, then `Fused` (LR498 (2); O3236)', () => {
  it('the bed: the data holds fusions, each of a name of its own', () => {
    expect(FUSIONS.length).toBeGreaterThan(0);
    for (const fusion of FUSIONS) expect(nameOf(fusion), `the catalogue names ${fusion}`).not.toBe(fusion);
  });

  for (const window of WINDOWS) {
    it(`${window}: every fused row reads the fusion's name before \`Fused\`, no rank, and not the starter's name`, () => {
      for (const fusion of FUSIONS) {
        const { core, base, rank } = paused(window, fusion);
        expect(before(core, FUSED_WORD), `${fusion}: the words before \`Fused\``).toBe(nameOf(fusion));
        expect(texts(core), `${fusion}: no rank on a fused row`).not.toContain(words('run.pause.item_rank', { rank }));
        expect(texts(core), `${fusion}: the starter's name`).not.toContain(nameOf(base));
      }
    });
  }
});
