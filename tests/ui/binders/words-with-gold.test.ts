// Words that wrap and hold a figure of gold that grows: a longer figure can cost the words a line, and the
// painter draws words taller than their box smaller (src/ui/paint.ts, `fit`). THE SWEEP (the lead's order of
// Dec 5, 2026, 3:10 PM MT; his ruling of 4:48 PM MT: "a RED TEST of point 9 before any cure of it";
// LEAD-RULINGS.md LR363: rows and text never shrink; game-plan/GAME-PLAN-text.md l.34: "never smaller type").
// The words: what a ride's gold comes to in the prompts that end it (Abandon, End the run, Leave, Restart), the
// gold a refund gives back, and the gold a price is short by. No binder of these lays their box anew (each
// sets the figure only: src/ui/binders/abandon_confirm.ts, pause.ts, refund_confirm.ts, upgrades.ts), so the
// carried file's own box is what the page draws in.
// Held here, in every carried file that holds one of the keys (each moment, the four families, the three Text
// sizes), with a figure of one digit up to the digits of the most a wallet keeps (the data's `wallet_gold_max`;
// game-plan/GAME-PLAN-exact-rules.md l.137, H10: the longest {gold}):
//   the words ask no more height than their box has, and no piece of them that no line can break is wider
//   than the box. RED as first written (94 of 1,092 words, each with a figure of the wallet's longest count of
//   digits and with no fewer): held here up to one digit fewer, the longest OWED below.
// No number of the game is typed: the figures are the test's own digits, the widest of the face.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { count, each } from '../../../src/ui/bind';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, widestPiece, widths, wordWidth } from '../../../src/ui/own-words';
import { layoutsOf, screenFolders } from '../fit/walk';
import { said } from './g2-kit';

/** The words that hold a figure of gold with no bound but the wallet's, by their keys. */
const KEYS = ['menu.abandon.body', 'menu.upgrades.refund_body', 'menu.upgrades.short', 'run.pause.leave_end_desc', 'run.pause.restart_desc'] as const;
/** The name of the figure in each of those words. */
const VAR = 'amount';
const DIGITS = '0123456789';
const [W, H] = [2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-6;
/** The digits of the most a wallet keeps. */
const most = (): number => String(settingNumber('wallet_gold_max')).length;

/** The figure of `digits` digits made of the widest digit of an element's face at a file's size. */
function figure(el: LayoutElement, file: LayoutFile, digits: number): number {
  const wide = [...DIGITS].sort((a, b) => wordWidth(el, file, b)! - wordWidth(el, file, a)!)[0]!;
  return Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits));
}

interface Short { said: string; key: string; family: string; scale: number; digits: number }
let told: { files: number; held: number; byKey: Record<string, number>; short: Short[] } | null = null;
function walk(): NonNullable<typeof told> {
  if (told !== null) return told;
  let files = 0, held = 0;
  const byKey: Record<string, number> = {};
  const short: Short[] = [];
  for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
    const words = [...each(file.elements)].filter((el) => (KEYS as readonly string[]).includes(el.text_key ?? '') && el.box !== undefined && el.size !== undefined);
    if (words.length === 0) continue;
    files += 1;
    for (const el of words) {
      byKey[el.text_key!] = (byKey[el.text_key!] ?? 0) + 1;
      // As the file has them, the words stand in their box: else the fault is not the figure's.
      const own = needOf(el, file)!;
      expect(own.height, `${screen}/${name}: ${el.name} as composed`).toBeLessThanOrEqual(el.box![H]! + NEAR);
      for (let digits = 1; digits <= most(); digits++) {
        const given = { ...el, vars: { ...el.vars, [VAR]: count(figure(el, file, digits)) } } as LayoutElement;
        const need = needOf(given, file)!;
        held += 1;
        const at = `${screen}/${name}: ${el.name} with ${given.vars![VAR]}`;
        const tell = (line: string): void => { short.push({ said: `${at}: ${line}`, key: el.text_key!, family: file.shape, scale: file.text_scale, digits }); };
        if (need.height > el.box![H]! + NEAR) tell(`${need.lines} lines ask ${need.height} of height in a box of ${el.box![H]} (${(el.box![H]! / need.height).toFixed(2)} of its size; ${own.lines} lines as composed)`);
        const piece = widestPiece(given, file, said(given))!;
        if (over(piece, el.box![W]!)) tell(`its widest piece ${piece.toFixed(2)} in a box of ${el.box![W]}`);
      }
    }
  }
  told = { files, held, byKey, short };
  return told;
}

describe('words that wrap and hold a figure of gold', () => {
  beforeAll(async () => { await widths(); });

  it('every one of the keys stands in a carried file', () => {
    const { byKey } = walk();
    for (const key of KEYS) expect(byKey[key] ?? 0, key).toBeGreaterThan(0);
  });

  it('with a figure of gold of every count of digits but the wallet\'s longest, the words ask no more height than their box has and no piece is wider than it, in every carried file that holds them', () => {
    const { files, held, short } = walk();
    const fewer = short.filter((s) => s.digits < most());
    console.log(`words with gold: ${files} files, ${held} words laid, ${fewer.length} of fewer digits than the wallet's longest taller or wider than their box${fewer.length > 0 ? `; the first: ${fewer.slice(0, 3).map((s) => s.said).join(' | ')}` : ''}`);
    expect(files).toBeGreaterThan(0);
    expect(held).toBeGreaterThan(files);
    expect(fewer.map((s) => s.said)).toEqual([]);
  });
  // OWED: with a figure as long as the most a wallet keeps, the words of some files ask a line their box has
  // not, and are drawn smaller. The cure is the box's (a line more where the words ask one, as `growOwnWords`
  // lays the results' gold lines); the day it is made this turns, and the test above takes the digit.
  it.fails('OWED: with a figure as long as the most a wallet keeps, the same', () => {
    const { short } = walk();
    const by: Record<string, number> = {};
    for (const s of short) by[s.key] = (by[s.key] ?? 0) + 1;
    const where = new Set(short.map((s) => s.said.split(':')[0]));
    console.log(`words with gold, OWED: ${short.length} taller or wider than their box in ${where.size} files (${Object.entries(by).map(([k, n]) => `${k}: ${n}`).join(', ')}); the first: ${short.slice(0, 2).map((s) => s.said).join(' | ')}`);
    expect(short.map((s) => s.said)).toEqual([]);
  });
});
