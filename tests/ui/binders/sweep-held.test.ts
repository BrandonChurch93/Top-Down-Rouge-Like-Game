// THE SWEEP's last figures (the lead's order of Dec 5, 2026, 3:10 PM MT: "every layout of the screens and the
// HUD where a number that can grow sits in a box no wider than its sample's text, with the largest value the
// game can put there"; LEAD-RULINGS.md LR363; game-plan/GAME-PLAN-text.md l.34: "never smaller type"): the
// figures the sweep found to fit, held so that a new carried file cannot lose the fit unseen.
// Held here on the carried files' own boxes (the binders of these set the figure only and lay no box anew:
// src/ui/binders/pause.ts, chest.ts, results.ts for the total, src/ui/bind.ts bindHud for the health), in every
// carried file that holds them (each moment, the four families, the three Text sizes):
//   Pause's Gold so far, Kills and Hits taken: a figure of one digit up to the digits of the most a wallet
//     keeps (the data's `wallet_gold_max`) is never wider than its box;
//   the HUD's health, the chest's gold and the results' total gold: a figure of one digit up to the digits
//     named below is never wider than its box.
// NOT HELD (a scratch probe of this test's own shape, STATED): one digit more is drawn smaller: the health of
// four digits on the upright phone alone, the chest's gold of five digits, the total of six. The largest the
// game puts there is fewer by src/data (work/reports/screens_helper_2.md, THE SWEEP, points 3 and 4).
// No number of the game is typed: the figures are the test's own digits, the widest of the face.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { count, each, named } from '../../../src/ui/bind';
// The screens of the results, where the chest's key says the ride's total.
import { screens as RESULTS } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, widths, wordWidth } from '../../../src/ui/own-words';
import { layoutsOf, screenFolders } from '../fit/walk';

const DIGITS = '0123456789';
const [W, H] = [2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-6;
/** Pause's values that grow, by the keys of their labels: a value bears its label's name with its own last word. */
const PAUSE = ['run.pause.stat_gold', 'run.pause.stat_kills', 'run.pause.stat_hits'] as const;
const [LABEL, VALUE] = [/ label$/, ' value'] as const;
/** The words with a figure in them, by their keys, each with the names of its figures. */
const KEYED = { health: { key: 'run.hud.health', vars: ['hp', 'max_hp'] }, chest: { key: 'run.chest.gold', vars: ['amount'] } } as const;
/**
 * The digits each is held at: counts of the test, what the sweep found the carried files to hold and the data
 * to reach (the health three digits each side, the chest's gold four, the results' total five).
 */
const HELD = { health: 3, chest: 4, total: 5 } as const;

/** The figure of `digits` digits made of the widest digit of an element's face at a file's size. */
function figure(el: LayoutElement, file: LayoutFile, digits: number): number {
  const wide = [...DIGITS].sort((a, b) => wordWidth(el, file, b)! - wordWidth(el, file, a)!)[0]!;
  return Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits));
}
/** Whether an element's words are wider than its box on one line, or taller than it on the lines it may take. */
function narrow(el: LayoutElement, file: LayoutFile): string | null {
  if ((el.lines ?? 1) <= 1) { const need = wordWidth(el, file)!; return over(need, el.box![W]!) ? `${need.toFixed(2)} units of words in a box of ${el.box![W]}` : null; }
  const need = needOf(el, file)!;
  return need.height > el.box![H]! + NEAR ? `${need.lines} lines ask ${need.height} of height in a box of ${el.box![H]}` : null;
}

describe('the sweep: the figures that fit, held', () => {
  beforeAll(async () => { await widths(); });

  it('Pause\'s Gold so far, Kills and Hits taken hold a figure of every count of digits a wallet keeps, in every carried file that holds them', () => {
    const most = String(settingNumber('wallet_gold_max')).length;
    let files = 0, held = 0;
    const told: string[] = [];
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const values = [...each(file.elements)].filter((el) => (PAUSE as readonly string[]).includes(el.text_key ?? '')).map((label) => named(file.elements, label.name.replace(LABEL, VALUE))).filter((el): el is LayoutElement => el?.box !== undefined && el.size !== undefined);
      if (values.length === 0) continue;
      files += 1;
      for (const el of values) for (let digits = 1; digits <= most; digits++) {
        const said = count(figure(el, file, digits));
        const fault = narrow({ ...el, text: said } as LayoutElement, file);
        held += 1;
        if (fault !== null) told.push(`${screen}/${name}: ${el.name} ${said}: ${fault}`);
      }
    }
    console.log(`Pause's values: ${files} files, ${held} figures laid, ${told.length} narrower than their words${told.length > 0 ? `; the first: ${told.slice(0, 3).join(' | ')}` : ''}`);
    expect(files).toBeGreaterThan(0);
    expect(held).toBeGreaterThan(files);
    expect(told).toEqual([]);
  });

  it('the HUD\'s health, the chest\'s gold and the results\' total gold hold a figure of the digits named, in every carried file that holds them', () => {
    const files: Record<string, number> = {};
    let held = 0;
    const told: string[] = [];
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) for (const el of each(file.elements)) {
      const kind = (Object.keys(KEYED) as (keyof typeof KEYED)[]).find((k) => KEYED[k].key === el.text_key);
      if (kind === undefined || el.box === undefined || el.size === undefined) continue;
      const what = kind === 'chest' && (RESULTS as readonly string[]).includes(screen) ? 'total' : kind;
      files[what] = (files[what] ?? 0) + 1;
      for (let digits = 1; digits <= HELD[what]; digits++) {
        const said = count(figure(el, file, digits));
        const given = { ...el, vars: { ...el.vars, ...Object.fromEntries(KEYED[kind].vars.map((v) => [v, said])) } } as LayoutElement;
        const fault = narrow(given, file);
        held += 1;
        if (fault !== null) told.push(`${screen}/${name}: ${el.name} ${said}: ${fault}`);
      }
    }
    console.log(`the health, the chest's gold, the total: ${Object.entries(files).map(([k, n]) => `${k} in ${n} places`).join(', ')}; ${held} figures laid, ${told.length} narrower than their words${told.length > 0 ? `; the first: ${told.slice(0, 3).join(' | ')}` : ''}`);
    for (const what of Object.keys(HELD)) expect(files[what] ?? 0, what).toBeGreaterThan(0);
    expect(told).toEqual([]);
  });
});
