// The hint of the first buy (`run.defeat.first_buy_hint`, "Your gold can buy {upgrade}.") in the Defeat layouts
// the game carries: with EVERY thing the first defeat's gold can buy in its blank, in mixed case, the words fit
// the hint's own box, at every window and every Text size that holds the hint.
//
// MIXED CASE is the plan's word (game-plan/GAME-PLAN-text.md, the row `{upgrade}`: "It stands inside a sentence,
// so it is filled with the name in mixed case"). The data writes a kind's name in capitals alone; a name in
// capitals is judged too and its misses are PRINTED, not held: red first on Dec 6, 2026, 12:57:56 PM MT this
// test asked both and two kinds in capitals took a second line where the box holds one.
//
// The lead's order of Dec 6, 2026, 12:56 PM MT: "every fill is proven to fit its line in the ... Defeat layouts
// before he shows it; name him the longest fill in px for each of the four windows." The family of fills is
// ./first-buy-fills (read from the data; tests/data/blank-fills.test.ts holds it against the plan's model). The
// measure is the screens' own, read and not changed here: tests/ui/fit/measure.ts `judge` (the plan's lint with
// the widths of the plan's typefaces, src/ui/face-widths.json) and tests/ui/fit/walk.ts.
//
// No number is typed: the box, the size and the lines are the layout's; the widths are the face's.
import { describe, expect, it } from 'vitest';
import textData from '../../src/data/text.json';
import { judge } from '../ui/fit/measure';
import { everyElement, layoutsOf, screenFolders } from '../ui/fit/walk';
import { nameInSentence } from '../../src/data/index';
import { UPGRADE_BLANK, firstBuyFills, firstBuyHintKey } from './first-buy-fills';

const strings = (textData as unknown as { strings: Record<string, string> }).strings;
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
const px = (n: number): string => n.toFixed(1);

describe('the hint of the first buy, with every thing the first defeat\'s gold can buy', () => {
  it('fits its own box in every Defeat layout that holds it, with every name in mixed case; what each window takes is printed', () => {
    const key = firstBuyHintKey();
    const written = firstBuyFills();
    const mixed = [...new Set(written.map(nameInSentence))];
    const capitals = written.filter((f) => nameInSentence(f) !== f);
    const said = (fill: string): string => strings[key]!.replace(`{${UPGRADE_BLANK}}`, fill);
    const misses: string[] = [];
    const shapes = new Set<string>();
    let layouts = 0;
    for (const screen of screenFolders()) for (const held of layoutsOf(screen)) for (const { el, who } of everyElement(held.file)) {
      if (el.text_key !== key) continue;
      layouts += 1;
      shapes.add(held.file.shape);
      const judged = mixed.map((fill) => ({ fill, ...judge(el, held.file, said(fill)) }));
      for (const j of judged) if (!j.fits) misses.push(`${screen}/${held.name} "${who}" with {${UPGRADE_BLANK}} = "${j.fill}": ${j.used} lines of ${j.allowed}, the widest ${px(j.widest)} px in ${px(j.roomW)} px, over by ${px(j.overX)} px across and ${px(j.overY)} px down`);
      // what takes most: the most lines first, then the widest line
      const most = judged.reduce((a, b) => (b.used > a.used || (b.used === a.used && b.widest > a.widest) ? b : a));
      const inCapitals = capitals.map((fill) => ({ fill, ...judge(el, held.file, said(fill)) })).filter((j) => !j.fits);
      console.log(`first-buy hint: ${held.name} (${held.file.shape}, Text size ${held.file.text_scale}): size ${px(most.size)} px, room ${px(most.roomW)} by ${px(most.roomH)} px; in mixed case the fill that takes most is "${most.fill}": ${most.used} line(s), its widest line ${px(most.widest)} px`
        + `; in capitals ${inCapitals.length} of ${capitals.length} do not fit${inCapitals.length > 0 ? ` (${inCapitals.map((j) => `"${j.fill}" ${j.used} lines, ${px(j.overY)} px too tall`).join('; ')})` : ''}`);
    }
    expect(layouts, 'layouts that hold the hint').toBeGreaterThan(0);
    expect(shapes.size, 'windows that hold the hint').toBeGreaterThan(1);
    expect(capitals.length, 'names the data writes in capitals').toBeGreaterThan(0);
    expect(misses, `${misses.length} fills of the hint in mixed case do not fit a layout`).toEqual([]);
  }, READS_CARRIED_FILES_MS);
});
