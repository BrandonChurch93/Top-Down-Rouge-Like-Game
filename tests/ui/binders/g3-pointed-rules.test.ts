// THE POINTED RULE IS LAID FROM THE KIT ON THE SCREENS G3 BINDS (rule 24 (6), the next open row of my unit: the
// order 2.11 `divider` of research/round7/compose/STAND-INS.md Part 2 on every screen of mine, as the look
// sample's lines evolve_fuse_choice 145 and banish_confirm 78 have it; the kit's rows `divider.arm` and
// `divider.star`, laid arm, star, arm mirrored in the rule's own box by src/ui/pointed-rule.ts, G2's).
// The carried files of these screens hold the pointed rule's stand-in in two forms: a holder of two hair lines
// by code with a diamond of `pips` between them, and an element of the kit's first `divider`, whose row says
// `fault`. Held here, on every carried file of the thirteen screens, bound by the screen's own binder:
//   1. NO STAND-IN IS LEFT that is wide enough for its star, with no run on hand and with a ride on hand.
//   2. EACH IS THE KIT'S THREE PARTS in the rule's own box, as wide and as high as the file gave its stand-in.
//   3. A COPY OF ANOTHER OWNER'S SCREEN LOOKS AS THAT SCREEN LOOKS (found on my stills, Dec 10, 12:20 AM MT: the
//      Abandon prompt carries the Loadout's pickers and Main's lettering behind it, the Resume panel and the save
//      notices the lettering; those screens' own binders, the second helper's, lay no pointed rule yet, his row
//      O2373, and the lettering's is no one's by his word of 12:23 AM). A rule of theirs is by code in my file
//      where their binder leaves it by code on their own, read here from their binders and not typed: the day
//      they lay it this clause turns red, and the cure is mine (drop the leaving-out of src/ui/own-rules.ts).
//   4. IN THE FOUR WINDOWS the composer hands the painter the arm twice for each star.
// The choice of a change holds the same in tests/ui/binders/change-pointed-rule.test.ts. No name and no number
// of the game is typed: the star's shape is the kit's register's own.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import type { Binder } from '../../../src/ui/bind';
import * as abandon from '../../../src/ui/binders/abandon_confirm';
import * as achievements from '../../../src/ui/binders/codex_achievements';
import * as armoury from '../../../src/ui/binders/codex_armoury';
import * as bestiary from '../../../src/ui/binders/codex_bestiary';
import * as erase from '../../../src/ui/binders/delete_save';
import * as evolution from '../../../src/ui/binders/evolution';
import * as fusion from '../../../src/ui/binders/fusion';
import * as bring from '../../../src/ui/binders/import_save';
import * as swatch from '../../../src/ui/binders/kit_swatch';
import * as loadout from '../../../src/ui/binders/loadout';
import * as main from '../../../src/ui/binders/main_menu';
import * as resume from '../../../src/ui/binders/resume_panel';
import * as revive from '../../../src/ui/binders/revive_prompt';
import * as notices from '../../../src/ui/binders/save_notices';
import * as lessons from '../../../src/ui/binders/teach_captions';
import * as title from '../../../src/ui/binders/title';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import { RULE_ARM, RULE_STAR } from '../../../src/ui/pointed-rule';
import { RIDES_LOOP_MS } from '../fit/patience';
import { fits, pointed, pointedFaults, standIns } from './g3-rules';
import { WINDOWS, boundBy, everyFile, inWindow, momentsOf } from './screens3_helpers';

/** Every binder of mine whose carried files hold a stand-in of the pointed rule, by its screen. */
const BINDERS: readonly { screens: readonly string[]; bind: Binder }[] = [abandon, achievements, armoury, bestiary, erase, evolution, fusion, bring, swatch, resume, revive, notices, lessons];
const ALL = BINDERS.flatMap(({ screens, bind }) => screens.map((screen) => ({ screen, bind })));
/**
 * The screens of other owners that screens of mine carry a copy of behind a prompt or a notice (the Loadout
 * under the Abandon prompt; Main and the Title under the Abandon prompt, the Resume panel and the save notices).
 */
const THEIRS: readonly { screens: readonly string[]; bind: Binder }[] = [loadout, main, title];
const THEIR_FILES = THEIRS.flatMap(({ screens, bind }) => screens.flatMap((screen) => everyFile(screen).map(({ file }) => ({ screen, bind, file }))));
const namesOf = (rules: LayoutElement[]): string[] => rules.filter(fits).map((el) => el.name);
/** The names of the pointed rule's stand-ins in those screens' carried files, and of those their own binders leave by code. */
const THEIR_RULES = new Set(THEIR_FILES.flatMap(({ file }) => namesOf(standIns(file.elements))));
const THEIRS_BY_CODE = new Set(THEIR_FILES.flatMap(({ screen, bind, file }) => namesOf(standIns(boundBy(bind, screen, file)))));
const SEED = 1;
const [W, H] = [2, 3] as const;
/** Less than this of a unit of the layout is the arithmetic's own. */
const NEAR = 1e-3;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

/** A first ride one step in: a run on hand with no chest, no prompt and no change open. */
function riding(): State {
  const sim = createSim(firstRideStart(), SEED, 'computer', buildModules());
  sim.step([]);
  return sim.state;
}

describe('the pointed rule is laid from the kit on the screens G3 binds', () => {
  it('the kit holds the arm as a plate and the star as a piece, and every one of the thirteen screens carries a stand-in wide enough for its star', () => {
    expect(COMMITTED.parts[RULE_ARM]?.kind).toBe('plate');
    expect(COMMITTED.parts[RULE_STAR]?.kind).toBe('piece');
    for (const { screen } of ALL) expect(everyFile(screen).some((c) => standIns(c.file.elements).some(fits)), screen).toBe(true);
  });

  it('NO STAND-IN OF ITS OWN IS LEFT, with no run on hand and with a ride on hand: no holder of two hair lines and a diamond, no first divider, where the rule is wide enough for its star', () => {
    const left: string[] = [];
    let rules = 0;
    for (const state of [null, riding()]) {
      for (const { screen, bind } of ALL) {
        for (const { moment, family, size, file } of everyFile(screen)) {
          const bound = boundBy(bind, screen, file, state === null ? null : structuredClone(state));
          for (const el of standIns(bound).filter(fits).filter((el) => !THEIRS_BY_CODE.has(el.name))) left.push(`${screen} ${moment} ${family}${size}${state === null ? ', no run' : ', riding'}: ${el.name}`);
          rules += pointed(bound).length;
        }
      }
    }
    expect(left.slice(0, SHOWN), `${left.length} stand-ins left`).toEqual([]);
    expect(rules).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('EACH IS THE KIT\'S THREE PARTS: arm, star in the middle at the box\'s height, arm mirrored, and a rule the file names once is as wide and as high as its stand-in was', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const { screen, bind } of ALL) {
      for (const { moment, family, size, file } of everyFile(screen)) {
        const was = standIns(file.elements);
        for (const rule of pointed(boundBy(bind, screen, file))) {
          const at = `${screen} ${moment} ${family}${size}, ${rule.name}`;
          for (const fault of pointedFaults(rule)) faults.push(`${at}: ${fault}`);
          const carried = was.filter((el) => el.name === rule.name);
          if (carried.length === 1 && (Math.abs(carried[0]!.box![W]! - rule.box![W]!) > NEAR || Math.abs(carried[0]!.box![H]! - rule.box![H]!) > NEAR)) faults.push(`${at}: is not as wide and as high as the file's`);
          seen += 1;
        }
      }
    }
    expect(faults.slice(0, SHOWN), `${faults.length} faults`).toEqual([]);
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('A COPY OF ANOTHER OWNER\'S SCREEN LOOKS AS THAT SCREEN LOOKS: a rule of the Loadout, of Main or of the Title that a file of mine carries behind a prompt is by code where that screen\'s own binder leaves it by code, and the kit\'s where it lays the kit\'s', () => {
    const faults: string[] = [];
    let copies = 0;
    for (const { screen, bind } of ALL) {
      for (const { moment, family, size, file } of everyFile(screen)) {
        const carried = namesOf(standIns(file.elements)).filter((name) => THEIR_RULES.has(name));
        if (carried.length === 0) continue;
        const bound = boundBy(bind, screen, file);
        const left = namesOf(standIns(bound));
        for (const name of new Set(carried)) {
          const [was, is] = [carried.filter((n) => n === name).length, left.filter((n) => n === name).length];
          const want = THEIRS_BY_CODE.has(name) ? was : 0;
          if (is !== want) faults.push(`${screen} ${moment} ${family}${size}, ${name}: ${is} of ${was} by code, where its own screen ${want === 0 ? 'lays the kit\'s' : 'leaves it by code'}`);
          copies += was;
        }
      }
    }
    expect(faults.slice(0, SHOWN), `${faults.length} faults`).toEqual([]);
    expect(copies).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('IN THE FOUR WINDOWS the composer hands the painter the arm twice for each star, and a star on every one of the thirteen screens', () => {
    for (const { screen, bind } of ALL) {
      let stars = 0;
      for (const window of WINDOWS) {
        for (const moment of momentsOf(screen)) {
          const page = inWindow(bind, screen, moment, window);
          if (page === null) continue;
          const of = (part: string): number => page.items.filter((item) => item.kind !== 'text' && item.piece?.part === part).length;
          expect(of(RULE_ARM), `${screen} ${window} ${moment}: two arms a star`).toBe(of(RULE_STAR) + of(RULE_STAR));
          stars += of(RULE_STAR);
        }
      }
      expect(stars, `${screen}: stars on show`).toBeGreaterThan(0);
    }
  }, RIDES_LOOP_MS);
});
