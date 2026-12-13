// THE ENDING LAYS THE POINTED RULE FROM THE KIT (the keeper's row O3445, lent to the capture builder on
// Dec 13, 2026 by the third screens helper's yes by path: "src/ui/binders/campaign_ending.ts lays no pointed
// rule: all 12 carried files hold the stand-in `lettering divider`"; kin of the row O2373, the lead's ruling
// s2p of Dec 9, 2026: "each binder calls it once; the page road is not touched").
// The ending's carried files hold, under the title, an element of the kit's first `divider`, whose row says
// `fault`: the pointed rule's stand-in (src/ui/pointed-rule.ts, the second helper's: the kit's rows
// `divider.arm` and `divider.star`, laid arm, star, arm mirrored in the rule's own box). Held here, on every
// carried file of the ending, bound by the ending's own binder:
//   1. NO STAND-IN IS LEFT that is wide enough for its star.
//   2. EACH IS THE KIT'S THREE PARTS in the rule's own box, as wide and as high as the file gave its stand-in.
//   3. NOTHING ELSE OF A FILE IS TURNED: the ending still lays no value and no word (LR103).
//   4. IN THE FOUR WINDOWS the composer hands the painter the arm twice for each star, and a star in each.
// No name and no number of the game is typed: the star's shape is the kit's register's own, the count of the
// files the folder's own.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { MOMENT, bind, screens } from '../../../src/ui/binders/campaign_ending';
import { COMMITTED } from '../../../src/ui/kit-register';
import { RULE_ARM, RULE_STAR, layPointedRules } from '../../../src/ui/pointed-rule';
import { fits, pointed, pointedFaults, standIns } from './g3-rules';
import { WINDOWS, boundBy, everyFile, inWindow } from './screens3_helpers';

const FILES = screens.flatMap((screen) => everyFile(screen).map((carried) => ({ screen, ...carried })));
const [W, H] = [2, 3] as const;
/** Less than this of a unit of the layout is the arithmetic's own. */
const NEAR = 1e-3;

describe('the ending lays the pointed rule from the kit', () => {
  it('the kit holds the arm as a plate and the star as a piece, and every carried file of the ending holds a stand-in wide enough for its star', () => {
    expect(COMMITTED.parts[RULE_ARM]?.kind).toBe('plate');
    expect(COMMITTED.parts[RULE_STAR]?.kind).toBe('piece');
    expect(FILES.length).toBeGreaterThan(0);
    for (const { screen, moment, family, size, file } of FILES) expect(standIns(file.elements).some(fits), `${screen} ${moment} ${family}${size}`).toBe(true);
  });

  it('NO STAND-IN IS LEFT: no first divider and no holder of two hair lines and a diamond, where the rule is wide enough for its star', () => {
    const left: string[] = [];
    for (const { screen, moment, family, size, file } of FILES) {
      for (const el of standIns(boundBy(bind, screen, file)).filter(fits)) left.push(`${screen} ${moment} ${family}${size}: ${el.name}`);
    }
    expect(left, `${left.length} stand-ins left`).toEqual([]);
  });

  it('EACH IS THE KIT\'S THREE PARTS: arm, star in the middle at the box\'s height, arm mirrored, one for each stand-in of the file and as wide and as high as it was', () => {
    const faults: string[] = [];
    for (const { screen, moment, family, size, file } of FILES) {
      const was = standIns(file.elements).filter(fits);
      const rules = pointed(boundBy(bind, screen, file));
      const at = `${screen} ${moment} ${family}${size}`;
      if (rules.length !== was.length) faults.push(`${at}: ${rules.length} pointed rules for ${was.length} stand-ins`);
      for (const rule of rules) {
        for (const fault of pointedFaults(rule)) faults.push(`${at}, ${rule.name}: ${fault}`);
        const carried = was.filter((el) => el.name === rule.name);
        if (carried.length !== 1) faults.push(`${at}, ${rule.name}: the file names it ${carried.length} times`);
        else if (Math.abs(carried[0]!.box![W]! - rule.box![W]!) > NEAR || Math.abs(carried[0]!.box![H]! - rule.box![H]!) > NEAR) faults.push(`${at}, ${rule.name}: is not as wide and as high as the file's`);
      }
    }
    expect(faults, `${faults.length} faults`).toEqual([]);
  });

  it('NOTHING ELSE OF A FILE IS TURNED: what the binder leaves is the file as carried with its pointed rules laid, and no more', () => {
    for (const { screen, moment, family, size, file } of FILES) {
      const ruled = structuredClone(file.elements);
      expect(layPointedRules(ruled), `${screen} ${moment} ${family}${size}`).toBe(standIns(file.elements).filter(fits).length);
      expect(boundBy(bind, screen, file), `${screen} ${moment} ${family}${size}`).toEqual(ruled);
    }
  });

  it('IN THE FOUR WINDOWS the composer hands the painter the arm twice for each star, and a star in every window', () => {
    for (const screen of screens) {
      for (const window of WINDOWS) {
        const page = inWindow(bind, screen, MOMENT, window);
        expect(page, `${screen} ${window}`).not.toBeNull();
        const of = (part: string): number => page!.items.filter((item) => item.kind !== 'text' && item.piece?.part === part).length;
        expect(of(RULE_STAR), `${screen} ${window}: a star on show`).toBeGreaterThan(0);
        expect(of(RULE_ARM), `${screen} ${window}: two arms a star`).toBe(of(RULE_STAR) + of(RULE_STAR));
      }
    }
  });
});
