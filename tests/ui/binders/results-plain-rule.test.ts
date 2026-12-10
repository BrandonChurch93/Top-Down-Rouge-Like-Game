// THE RULE OVER THE GOLD BLOCK IS THE KIT'S PLAIN RULE (the look sample, Borderland Keep level 1: the lines
// defeat 98 and victory 103 of research/round7/compose/STAND-INS.md Part 2, "over the gold block a plain
// hairline (`w.rule`)", "by code"; the kit's row `divider.plain`, KIT 121, a WORKING PICTURE, NOT APPROVED, the
// lead's order of Dec 9, 2026, 2:26 PM MT: "a plain rule with no star from divider.arm"; the row's own words:
// "it reads as a rule from 2 pt of height, and the boxes of today are 1 pt high: the box is the laying rev's").
// The carried files of Defeat and Victory hold that rule as a hairline by code, in the middle of a band that
// reaches from its holder's top to the top of the gold's sum.
// Held here, on every carried file of the two screens, bound as the page binds it:
//   1. NO HAIRLINE BY CODE IS LEFT over the gold block where the kit holds the row: each is the kit's plain rule,
//      a plate, with no colour by code.
//   2. IT STANDS WHERE THE HAIRLINE STOOD (the hairline as the page lays it in a tree with no such row): the same
//      ends, the same middle; inside its band, on nothing under it.
//   3. IT IS AS THICK AS THE POINTED RULE'S ARM WOULD BE IN THAT BAND (G2's pick, src/ui/pointed-rule.ts
//      `plainRuleBox`): of the band's height the share the plain rule's picture is of the arm's, as made.
//   4. NOTHING ELSE MOVES: bound with the row and bound without it, every other element stands in the same box.
//   5. IN A TREE WHOSE KIT HOLDS NO SUCH ROW the hairline stays by code, as thin as the file lays it.
// No number of the game is typed: the counts are the files' own, the share the register's.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { each, kids } from '../../../src/ui/bind';
import { bind as bindResults, screens as resultScreens } from '../../../src/ui/binders/results';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { KitPart } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { makeCore, toDefeat, WINDOW_NAMES } from '../../app/helpers';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The kit as this file reads it: whole, or without the plain rule's row (clauses 4 and 5). */
const kit = vi.hoisted(() => ({ lacks: false, plain: 'divider.plain' }));
vi.mock('../../../src/ui/kit-register', async (real) => {
  const whole = await real<typeof import('../../../src/ui/kit-register')>();
  const lacking = { ...whole.COMMITTED, parts: Object.fromEntries(Object.entries(whole.COMMITTED.parts).filter(([name]) => name !== kit.plain)) };
  return { ...whole, get COMMITTED() { return kit.lacks ? lacking : whole.COMMITTED; } };
});

/** The kit's names: the plain rule, and the arm of the pointed rule it was made of. */
const [PLAIN, ARM] = [kit.plain, 'divider.arm'] as const;
/** The gold's sum with its note, and the rule over it, by the composed files' own names (src/ui/binders/results.ts). */
const SUM_BLOCK = /^total gold: /;
const SUM_RULE = /^rule above /;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const HALVES = 2;
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-3;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

const isLine = (el: LayoutElement): boolean => el.fill !== undefined && el.part === undefined && kids(el).length === 0 && el.text === undefined && el.text_key === undefined;
const madeHigh = (row: KitPart): number => (row.trimmed?.from ?? row.size)[Y];
/** A rule over the gold block with its holder. */
interface Found { holder: LayoutElement; rule: LayoutElement }
const rulesOf = (elements: LayoutElement[]): Found[] => [...each(elements)].filter((el) => SUM_BLOCK.test(el.name)).flatMap((holder) => kids(holder).filter((k) => SUM_RULE.test(k.name)).map((rule) => ({ holder, rule })));
/** The top of the first thing under a rule in its holder: the foot of the rule's band, which begins at the holder's top. */
const bandOf = ({ holder, rule }: Found, y: number): number => Math.min(...kids(holder).filter((k) => k !== rule && k.hidden !== true && k.box !== undefined && k.box[Y]! >= y).map((k) => k.box![Y]!));

interface Bound { at: string; file: LayoutElement[]; elements: LayoutElement[] }
const at = (screen: string, c: Carried): string => `${screen} ${c.moment} ${c.family}${c.size}`;
/** Every carried file of the results, bound as the page binds it: a ride that ended in a defeat. */
function boundAll(): Bound[] {
  const out: Bound[] = [];
  const ended = makeCore(WINDOW_NAMES[0]!);
  ended.act('menu.title.ride');
  ended.step();
  toDefeat(ended);
  for (const screen of resultScreens) {
    const files = carried(screen);
    for (const c of files) {
      const elements = structuredClone(c.file.elements);
      const sibling = (moment: string): LayoutFile | null => files.find((o) => o.moment === moment && o.family === c.family && o.size === c.size)?.file ?? null;
      bindResults(elements, { screen, state: structuredClone(ended.state()!), ui: ended.ui(), file: c.file, sibling });
      out.push({ at: at(screen, c), file: c.file.elements, elements });
    }
  }
  return out;
}
/** The same, in a tree whose kit holds no plain rule. */
function boundWithout(): Bound[] {
  kit.lacks = true;
  try { return boundAll(); } finally { kit.lacks = false; }
}

describe('the rule over the gold block is the kit\'s plain rule', () => {
  beforeAll(async () => { await widths(); });

  it('the kit and the carried files give what this file reads: the two rows plates, and in every file one hairline by code over the gold block', () => {
    expect(COMMITTED.parts[PLAIN]?.kind).toBe('plate');
    expect(COMMITTED.parts[ARM]?.kind).toBe('plate');
    const files = resultScreens.flatMap((screen) => carried(screen));
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((c) => { const found = rulesOf(c.file.elements); return found.length !== 1 || !isLine(found[0]!.rule); }).map((c) => `${c.moment} ${c.family}${c.size}`)).toEqual([]);
  });

  it('NO HAIRLINE BY CODE IS LEFT over the gold block, and the plain rule STANDS WHERE IT STOOD, AS THICK AS THE ARM WOULD BE IN ITS BAND', () => {
    const [plain, arm] = [COMMITTED.parts[PLAIN], COMMITTED.parts[ARM]];
    const share = plain === undefined || arm === undefined ? NaN : madeHigh(plain) / madeHigh(arm);
    const faults: string[] = [];
    const highs: number[] = [];
    let rules = 0;
    const without = boundWithout();
    boundAll().forEach((b, at) => {
      const [was, now] = [rulesOf(without[at]!.elements), rulesOf(b.elements)];
      was.forEach((from, n) => {
        rules++;
        const to = now[n];
        const say = (what: string): void => { faults.push(`${b.at}, ${from.rule.name}: ${what}`); };
        if (to === undefined) { say('is gone'); return; }
        const [old, box] = [from.rule.box!, to.rule.box!];
        if (to.rule.part !== PLAIN) say(`is the part ${String(to.rule.part)}`);
        if (to.rule.fill !== undefined || to.rule.stroke !== undefined) say('keeps a colour by code');
        if (Math.abs(box[X]! - old[X]!) > HAIR || Math.abs(box[W]! - old[W]!) > HAIR) say(`reaches from ${box[X]} over ${box[W]}, the hairline's from ${old[X]} over ${old[W]}`);
        if (Math.abs(box[Y]! + box[H]! / HALVES - (old[Y]! + old[H]! / HALVES)) > HAIR) say(`has its middle at ${box[Y]! + box[H]! / HALVES}, the hairline's at ${old[Y]! + old[H]! / HALVES}`);
        const band = bandOf(to, old[Y]!);
        if (!(box[Y]! >= -HAIR) || !(box[Y]! + box[H]! <= band + HAIR)) say(`stands from ${box[Y]} to ${box[Y]! + box[H]!}, out of its band of ${band}`);
        if (!(Math.abs(box[H]! - band * share) <= HAIR)) say(`is ${box[H]} high in a band of ${band}, whose share is ${band * share}`);
        if (!(box[H]! > old[H]!)) say(`is ${box[H]} high, no higher than the hairline's ${old[H]}`);
        highs.push(box[H]!);
      });
    });
    console.log(`the plain rule: ${rules} rules over the gold block; ${faults.length} faults; laid ${Math.min(...highs).toFixed(2)} to ${Math.max(...highs).toFixed(2)} units high`);
    expect(rules).toBeGreaterThan(0);
    expect(faults.length).toBe(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('NOTHING ELSE MOVES for it: bound with the row and bound without it, every other element stands in the same box', () => {
    const [withRow, without] = [boundAll(), boundWithout()];
    const faults: string[] = [];
    let seen = 0;
    withRow.forEach((b, n) => {
      const rules = new Set(rulesOf(b.elements).map((f) => f.rule));
      const [now, was] = [[...each(b.elements)], [...each(without[n]!.elements)]];
      if (now.length !== was.length) { faults.push(`${b.at}: ${now.length} elements with the row, ${was.length} without`); return; }
      now.forEach((el, i) => {
        if (rules.has(el)) return;
        seen++;
        const other = was[i]!;
        if (other.name !== el.name || (el.box ?? []).some((v, k) => Math.abs(v - (other.box?.[k] ?? NaN)) > HAIR) || el.hidden !== other.hidden) faults.push(`${b.at}, ${el.name}: ${String(el.box)} with the row, ${other.name} at ${String(other.box)} without`);
      });
    });
    console.log(`the plain rule: ${seen} other elements; ${faults.length} moved`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('IN A TREE WHOSE KIT HOLDS NO SUCH ROW the hairline stays by code, as thin as the file lays it', () => {
    const faults: string[] = [];
    let rules = 0;
    for (const b of boundWithout()) {
      const [was, now] = [rulesOf(b.file), rulesOf(b.elements)];
      was.forEach((from, n) => {
        rules++;
        const to = now[n]?.rule;
        if (to === undefined || to.part !== undefined || to.fill !== from.rule.fill || to.box![H] !== from.rule.box![H]) faults.push(`${b.at}, ${from.rule.name}`);
      });
    }
    expect(rules).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });
});
