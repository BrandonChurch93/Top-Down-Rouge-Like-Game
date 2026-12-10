// THE CODEX'S HEAD: THE PURSE AS WIDE AS ITS GOLD, AND THE TABS BESIDE IT GIVING IT ROOM (the keeper's row of
// Dec 10, 2026: the Codex's purse from five digits; floor reader 9's two expected fails of
// tests/ui/binders/wallet-room-others.test.ts, which turn with this).
// THE FAULT: the three tabs of the Codex laid the account's gold in the file's pill and moved no box, so a gold
// of more digits than the file's sample was drawn smaller than its row (src/ui/paint.ts `fit`; against
// LEAD-RULINGS.md LR363, "rows and text never shrink", and game-plan/GAME-PLAN-text.md l.34, "never smaller
// type"). And a pill simply grown to the left (src/ui/binders/g2/wallet.ts `walleted`) stands on the tab
// ACHIEVEMENTS where the tabs and the purse share a line: the computer and the sideways phone.
// THE RULE THE CURE STANDS ON (research/round7/lead/g2/RULINGS-G2.md, G2R-13 point 13 (b), the rule the files'
// own tabs are laid by, as their note says: "widths as the words ask at that size, the side room from 16 pt
// down to `S.pad_s`, each row filling the width"; src/data/ui/rules.json `_tab_label_inset_note`: "a tab's
// label keeps at least S.pad_s from its plate's left and right edges"): the row of tabs fills the width the
// pill leaves it, every label at its size on one line with the same room beside each, never less than that
// floor.
// Held here for the three tabs' files, every one of them, with a purse of one digit up to the digits of the
// most a wallet keeps (the data's `wallet_gold_max`), each made of the widest digit of the purse's face.
// No word and no number of the game is typed: the gold is the test's own digits, the floor and the most are
// read by name.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import rules from '../../../src/data/ui/rules.json';
import { iconWidth, wordsRoom } from '../../../src/ui/beside';
import { count } from '../../../src/ui/bind';
import type { Binder } from '../../../src/ui/bind';
import * as achievements from '../../../src/ui/binders/codex_achievements';
import * as armoury from '../../../src/ui/binders/codex_armoury';
import * as bestiary from '../../../src/ui/binders/codex_bestiary';
import { isWallet } from '../../../src/ui/binders/g2/wallet';
import type { Item } from '../../../src/ui/compose';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineMeasure, over, widths, wordWidth } from '../../../src/ui/own-words';
import { RIDES_LOOP_MS } from '../fit/patience';
import { FAMILIES, carried, composedOf, contextOf, said } from './g2-kit';

type Word = Extract<Item, { kind: 'text' }>;
const DIGITS = '0123456789';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-6;
/** The composed boxes stand on halves of a unit: so much may a laid box differ from its sum. */
const HALF = 1 / 2;
/** The most a wallet keeps (src/app/save/numbers.ts reads it by this name). */
const MOST = settingNumber('wallet_gold_max');
const TAB = 'tab';
/** The floor of the room beside a tab's label, in the units of a shape's files (rules.json `_tab_label_inset_note`; src/ui/line-break.ts reads it so). */
const RULES = rules as unknown as { tab_label_inset_pt: number; shapes: Record<string, { scale?: number; tab_label_inset?: number } | undefined> };
const floorOf = (shape: string): number => RULES.shapes[shape]?.tab_label_inset ?? RULES.tab_label_inset_pt * (RULES.shapes[shape]?.scale ?? 1);

/**
 * The three tabs, each with the view of an account that has met all there is to meet (the lists' fixture with
 * every entry revealed and made, every body met), the purse the test's own: the one view every carried file of
 * a tab is laid with, since a file whose chosen entry the account has not met stays as composed.
 */
const LAY = {
  codex_armoury: { bind: armoury.bind, view: (wallet: number): unknown => ({ ...armoury.shownView(), revealed: armoury.entries(), made: armoury.entries(), wallet }) },
  codex_bestiary: { bind: bestiary.bind, view: (wallet: number): unknown => ({ ...bestiary.shownView(), met: bestiary.bodyIds(), wallet }) },
  codex_achievements: { bind: achievements.bind, view: (wallet: number): unknown => ({ ...achievements.shownView(), wallet }) },
} as const satisfies Record<string, { bind: Binder; view: (wallet: number) => unknown }>;
type Screen = keyof typeof LAY;
const SCREENS = Object.keys(LAY) as Screen[];

const hook = { iconWidth: (piece: Parameters<typeof iconWidth>[1], h: number): number => iconWidth(COMMITTED, piece, h) };
const purseOf = (elements: LayoutElement[]): LayoutElement | null => elements.find((el) => isWallet(el) && el.size !== undefined && el.hidden !== true) ?? null;
const rowOf = (elements: LayoutElement[]): LayoutElement | null => elements.find((el) => (el.children ?? []).some((tab) => tab.role === TAB)) ?? null;
const tabsOf = (row: LayoutElement): LayoutElement[] => (row.children ?? []).filter((tab) => tab.role === TAB);
/** Whether two boxes share a line of the screen. */
const sameLine = (a: number[], b: number[]): boolean => a[Y]! < b[Y]! + b[H]! - NEAR && b[Y]! < a[Y]! + a[H]! - NEAR;
/** The room the painter fits a composed word in, and the word's width at its own size. */
function fitOf(item: Word, style: string | undefined): { room: number; need: number } {
  const room = item.icon === undefined ? item.rect : wordsRoom(item.rect, { width: iconWidth(COMMITTED, item.icon.piece, item.icon.h), height: item.icon.h, gap: item.icon.gap, side: item.icon.side });
  return { room: room.width, need: lineMeasure(style)!(item.text, item.sizePx) };
}
/** The words of a file as composed that say `text`: with a picture beside them (a purse), or without (a tab). */
const wordsOf = (file: LayoutFile, elements: LayoutElement[], text: string, withIcon: boolean): Word[] =>
  composedOf(file, elements, hook).items.filter((item): item is Word => item.kind === 'text' && item.text === text && (item.icon !== undefined) === withIcon);

interface Seen {
  /** The files with a purse and a row of tabs; those where the two share a line; the wallets laid with the test's gold; the families ridden. */
  files: number; shared: number; laid: number; families: Set<string>;
  /** A purse drawn smaller than its row; a tab's label drawn smaller than its size. */
  narrowPurse: string[]; narrowTab: string[];
  /** A pill on a tab, or nearer to the last tab than the tabs are to each other. */
  meets: string[];
  /** A tab's label nearer its plate's edge than the floor; tabs whose rooms beside their labels differ; a gap between two tabs that is not the file's; a row that does not begin where the file has it. */
  underFloor: string[]; uneven: string[]; gaps: string[]; begins: string[];
  /** The row moved where it shares no line with the purse, or with the file's own gold. */
  movedAlone: string[]; movedSample: string[];
  /** The fewest and the most digits at which a row gave way, by family. */
  gave: Record<string, [number, number]>;
}
const seen: Partial<Record<Screen, Seen>> = {};
/** Every carried file of a tab, bound with a purse of each count of digits: read once a tab. */
function walk(screen: Screen): Seen {
  const done = seen[screen];
  if (done !== undefined) return done;
  const { bind, view } = LAY[screen];
  const out: Seen = { files: 0, shared: 0, laid: 0, families: new Set(), narrowPurse: [], narrowTab: [], meets: [], underFloor: [], uneven: [], gaps: [], begins: [], movedAlone: [], movedSample: [], gave: {} };
  for (const of of carried(screen)) {
    const file = of.file;
    const [purse0, row0] = [purseOf(file.elements), rowOf(file.elements)];
    if (purse0 === null || row0 === null) continue;
    out.files += 1;
    const shares = sameLine(purse0.box!, row0.box!);
    if (shares) out.shared += 1;
    const tabs0 = tabsOf(row0);
    const between0 = tabs0.slice(1).map((tab, i) => tab.box![X]! - tabs0[i]!.box![X]! - tabs0[i]!.box![W]!);
    const floor = floorOf(file.shape);
    // The file's own gold: nothing of the row moves.
    {
      const elements = structuredClone(file.elements);
      bind(elements, contextOf(screen, of, elements, view(Number(purse0.text!.replace(/\D/g, '')))));
      const laid = purseOf(elements);
      if (laid !== null && laid.text === purse0.text && JSON.stringify(rowOf(elements)) !== JSON.stringify(row0)) out.movedSample.push(`${screen}/${of.name}`);
    }
    // The widest digit of the purse's face at this file's size: the purse of each count of digits is made of it.
    const wide = [...DIGITS].sort((a, b) => wordWidth(purse0, file, b)! - wordWidth(purse0, file, a)!)[0]!;
    for (let digits = 1; digits <= String(MOST).length; digits++) {
      const gold = Math.min(MOST, Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits)));
      const elements = structuredClone(file.elements);
      bind(elements, contextOf(screen, of, elements, view(gold)));
      const [purse, row] = [purseOf(elements), rowOf(elements)];
      // A file that lays another gold than the one handed is not ridden, and the first clause counts it missing.
      if (purse === null || row === null || purse.text !== count(gold)) break;
      out.laid += 1;
      out.families.add(of.family);
      const at = `${screen}/${of.name}: ${count(gold)}`;
      for (const item of wordsOf(file, elements, count(gold), true)) {
        const { room, need } = fitOf(item, purse0.style);
        if (over(need, room)) out.narrowPurse.push(`${at}: ${need.toFixed(1)} px of gold in ${room.toFixed(1)} px`);
      }
      const tabs = tabsOf(row);
      if (!shares) { if (JSON.stringify(row) !== JSON.stringify(row0)) out.movedAlone.push(at); continue; }
      const moved = JSON.stringify(row) !== JSON.stringify(row0);
      if (moved) { const was = out.gave[of.family]; out.gave[of.family] = was === undefined ? [digits, digits] : [Math.min(was[0], digits), Math.max(was[1], digits)]; }
      const last = tabs[tabs.length - 1]!;
      const end = row.box![X]! + last.box![X]! + last.box![W]!;
      const least = Math.min(...between0, purse0.box![X]! - row0.box![X]! - row0.box![W]!);
      if (purse.box![X]! - end < least - NEAR) out.meets.push(`${at}: the pill begins at ${purse.box![X]!}, the last tab ends at ${end}, the room between the file's tabs is ${least}`);
      if (Math.abs(row.box![X]! - row0.box![X]!) > NEAR || Math.abs(tabs[0]!.box![X]! - tabs0[0]!.box![X]!) > NEAR) out.begins.push(at);
      tabs.slice(1).forEach((tab, i) => { const gap = tab.box![X]! - tabs[i]!.box![X]! - tabs[i]!.box![W]!; if (Math.abs(gap - between0[i]!) > HALF + NEAR) out.gaps.push(`${at}: ${gap} between ${tabs[i]!.name} and ${tab.name}, the file has ${between0[i]!}`); });
      const beside = tabs.map((tab) => (tab.box![W]! - wordWidth(tab, file)!) / 2);
      if (Math.max(...beside) - Math.min(...beside) > HALF + NEAR) out.uneven.push(`${at}: ${beside.map((n) => n.toFixed(2)).join(', ')} beside the labels`);
      tabs.forEach((tab, i) => {
        const pad = typeof tab.pad === 'number' ? tab.pad : 0;
        if (pad < floor - NEAR || beside[i]! < floor - NEAR) out.underFloor.push(`${at}: ${tab.name} keeps ${Math.min(pad, beside[i]!).toFixed(2)} beside its label, the floor is ${floor}`);
        for (const item of wordsOf(file, elements, said(tab), false)) {
          const { room, need } = fitOf(item, tab.style);
          if (over(need, room)) out.narrowTab.push(`${at}: ${tab.name}: ${need.toFixed(1)} px of label in ${room.toFixed(1)} px`);
        }
      });
    }
  }
  seen[screen] = out;
  return out;
}

describe('the Codex\'s head: the purse as wide as its gold, the tabs beside it giving it room', () => {
  beforeAll(async () => { await widths(); });

  it('each of the three tabs lays the gold it is handed in every carried file, of the four families; on two of them the tabs and the purse share a line', () => {
    for (const screen of SCREENS) {
      const { files, shared, laid, families, gave } = walk(screen);
      console.log(`the head of ${screen}: ${files} files with a purse and a row of tabs, ${shared} where the two share a line; ${laid} purses laid with the test's gold; the row gave way from so many digits to so many: ${Object.entries(gave).map(([family, [from, to]]) => `${family} ${from} to ${to}`).join(', ')}`);
      expect(files, screen).toBeGreaterThan(0);
      expect(laid, screen).toBe(files * String(MOST).length);
      expect([...families].sort(), screen).toEqual([...FAMILIES].sort());
      expect(shared, screen).toBeGreaterThan(0);
      expect(shared, screen).toBeLessThan(files);
    }
  }, RIDES_LOOP_MS);
  for (const screen of SCREENS) {
    it(`${screen}: a purse of one digit up to the most a wallet keeps is drawn at the size of its row`, () => {
      expect(walk(screen).narrowPurse).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: the pill stands on no tab, and no nearer the last tab than the file's tabs stand to each other`, () => {
      expect(walk(screen).meets).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: every tab's label is drawn at its size on one line, never nearer its plate's edge than the rules' floor`, () => {
      const { narrowTab, underFloor } = walk(screen);
      expect(narrowTab).toEqual([]);
      expect(underFloor).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: the row begins where the file has it, the same room stands beside each label, and the tabs keep the file's room between them`, () => {
      const { begins, uneven, gaps } = walk(screen);
      expect(begins).toEqual([]);
      expect(uneven).toEqual([]);
      expect(gaps).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: the row is the file's own with the file's own gold, and whatever the gold where it shares no line with the purse`, () => {
      const { movedSample, movedAlone } = walk(screen);
      expect(movedSample).toEqual([]);
      expect(movedAlone).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
