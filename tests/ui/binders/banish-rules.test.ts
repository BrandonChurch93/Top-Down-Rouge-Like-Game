// THE POINTED RULES OF THE BANISH PROMPT (the look sample's line banish_confirm 78: "The divider under
// `BANISH?`", both moments, four shapes). The carried files of the prompt lay the pointed rule by code, two
// hair lines and a diamond of `pips`: the prompt's own under its title, and the hand's own under the head of the
// panel the prompt stands over. THE LAYING is not this helper's: one call of `layPointedRules`
// (src/ui/pointed-rule.ts, G2's) at the end of `bind` in src/ui/binders/level_up.ts, laid by the weapons helper
// for the hand and the prompt alike (tests/ui/level-up-head-rule.test.ts holds the hand's on the upright
// phone). THIS FILE IS THE PROOF OVER THE PROMPT'S FILES, every one of them (the shapes, the three text sizes),
// bound under a hand a real first ride deals, with a card of it asked for: no rule by code is left, and each is
// the kit's three parts in the box the file gave it. No name and no number of the game is typed.
// SHOWN FAILING FIRST on the case the page's door `openScreen` shows, the file laid by no binder: with `bind` a
// function that lays nothing, the last three clauses are red (a rule by code left; no pointed rule; no star).
import '../fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { HandOverlay, State } from '../../../src/sim/contract/index';
import { bind, screens } from '../../../src/ui/binders/level_up';
import { COMMITTED } from '../../../src/ui/kit-register';
import { RULE_ARM, RULE_STAR } from '../../../src/ui/pointed-rule';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../fit/patience';
import { byCode, pointed, pointedFaults } from './g3-rules';
import { FAMILIES, WINDOWS, boundBy, everyFile, inWindow, momentsOf } from './screens3_helpers';

const [HAND, PROMPT] = screens;
const SEED = 1;
const FIRST_CARD = 0;

/** The state of a first ride at its first hand, the first card of it asked to be banished. */
function atPrompt(): State {
  const sim = createSim(firstRideStart(), SEED, 'computer', buildModules());
  while (sim.state.run.overlay?.kind !== 'hand') sim.step([]);
  const state = structuredClone(sim.state);
  (state.run.overlay as HandOverlay).banishAsk = FIRST_CARD;
  return state;
}

describe('the pointed rules of the Banish prompt', () => {
  let state: State;
  beforeAll(() => { state = atPrompt(); }, RIDES_LOOP_MS);

  it('the kit holds the arm and the star, and every shape\'s files of the prompt carry a rule by code', () => {
    expect(COMMITTED.parts[RULE_ARM]?.kind).toBe('plate');
    expect(COMMITTED.parts[RULE_STAR]?.kind).toBe('piece');
    expect(PROMPT).not.toBe(HAND);
    for (const family of FAMILIES) expect([family, everyFile(PROMPT).some((c) => c.family === family && byCode(c.file.elements).length > 0)]).toEqual([family, true]);
  }, READS_FILES_MS);

  it('NO RULE BY CODE IS LEFT on a file of the prompt, with a card asked for and with no run on hand: where a file carries one, a pointed rule of the kit stands under the same name', () => {
    let rules = 0;
    for (const of of [state, null]) {
      for (const { moment, family, size, file } of everyFile(PROMPT)) {
        const at = `${moment} ${family}${size}${of === null ? ', no run' : ''}`;
        const was = byCode(file.elements);
        const bound = boundBy(bind, PROMPT, file, of);
        expect(byCode(bound).map((el) => el.name), `${at}: rules by code left`).toEqual([]);
        expect(pointed(bound).map((el) => el.name), `${at}: the pointed rules`).toEqual(was.map((el) => el.name));
        rules += was.length;
      }
    }
    expect(rules).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('EACH IS THE KIT\'S THREE PARTS: arm, star in the middle at the box\'s height, arm mirrored, as wide and as high as the rule by code the file carried', () => {
    let seen = 0;
    for (const { moment, family, size, file } of everyFile(PROMPT)) {
      const carried = byCode(file.elements);
      pointed(boundBy(bind, PROMPT, file, state)).forEach((rule, i) => {
        const at = `${moment} ${family}${size}, ${rule.name}`;
        expect(rule.box!.slice(2), `${at}: as wide and as high as the file's`).toEqual(carried[i]!.box!.slice(2));
        expect(pointedFaults(rule), at).toEqual([]);
        seen += 1;
      });
    }
    expect(seen).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('IN THE FOUR WINDOWS the composer hands the painter two arms a star, and a star in every window', () => {
    for (const window of WINDOWS) {
      let stars = 0;
      for (const moment of momentsOf(PROMPT)) {
        const page = inWindow(bind, PROMPT, moment, window, state);
        if (page === null) continue;
        const of = (part: string): number => page.items.filter((item) => item.kind !== 'text' && item.piece?.part === part).length;
        expect(of(RULE_ARM), `${window} ${moment}: two arms a star`).toBe(of(RULE_STAR) + of(RULE_STAR));
        stars += of(RULE_STAR);
      }
      expect(stars, window).toBeGreaterThan(0);
    }
  }, READS_FILES_MS);
});
