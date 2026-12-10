// THE CODEX'S HEAD: the purse as wide as its gold, and the tabs beside it giving it room (the keeper's row of
// Dec 10, 2026, the Codex's purse from five digits; O69's two owed halves, the Armoury's and the Bestiary's).
// The three tabs of the Codex laid the account's gold in the file's pill and moved no box: a gold of more digits
// than the file's sample was drawn smaller than its row (src/ui/paint.ts `fit`; against LEAD-RULINGS.md LR363,
// "rows and text never shrink", and game-plan/GAME-PLAN-text.md l.34, "never smaller type"). The pill grown to
// the left alone (src/ui/binders/g2/wallet.ts `walleted`, the pick of the ten other binders: its right edge
// stays) stands on the tab ACHIEVEMENTS where the tabs and the purse share a line: the computer and the
// sideways phone.
// PICK (rule 24 (1), Dec 10, 2026; research/round7/lead/g2/RULINGS-G2.md G2R-13 point 13 (b), the rule the
// files' own tabs are laid by, as the first tab's note says in every file: "widths as the words ask at that
// size, the side room from 16 pt down to `S.pad_s`, each row filling the width"; src/data/ui/rules.json
// `_tab_label_inset_note`: "a tab's label keeps at least S.pad_s from its plate's left and right edges"): THE
// TABS GIVE WAY, NOT THE PURSE AND NOT THE TYPE. Where the grown pill would stand nearer the last tab than the
// file's tabs stand to each other, the row is laid again by its own rule in the width the pill leaves it: it
// begins where the file has it, the room between two tabs is the file's, every label keeps its size on one
// line, and the same room stands beside each label, never under the rules' floor. Reason: the row is the one
// thing of the line whose rule names a range; the purse's right edge is the wallet's own pick on every screen,
// and a purse on a line of its own is a look no file of the Codex holds.
// Where the floor would be passed (no gold a wallet keeps does it in a carried file: tests/ui/binders/
// codex-head.test.ts) the tabs stop at the floor.
import rules from '../data/ui/rules.json';
import type { Binder } from './bind';
import type { LayoutElement, LayoutFile } from './layouts';
import { wordWidth } from './own-words';
import { isWallet, walletRoom } from './binders/g2/wallet';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
const TAB = 'tab';
/** The composed boxes stand on halves of a unit. */
const HALVES = 2;
const downToHalf = (n: number): number => Math.floor(n * HALVES + 1e-6) / HALVES;
const RULES = rules as unknown as { tab_label_inset_pt: number; shapes: Record<string, { scale?: number; tab_label_inset?: number } | undefined> };
/** The least room beside a tab's label, in a file's units: as the page's line breaker reads it (src/ui/line-break.ts, the pad of a tab). */
export const tabFloor = (file: Pick<LayoutFile, 'shape'>): number => RULES.shapes[file.shape]?.tab_label_inset ?? RULES.tab_label_inset_pt * (RULES.shapes[file.shape]?.scale ?? 1);

/** The row of the three tabs: the top-level piece whose children are tabs. */
const rowOf = (elements: LayoutElement[]): LayoutElement | null => elements.find((el) => el.box !== undefined && (el.children ?? []).some((tab) => tab.role === TAB)) ?? null;
const sameLine = (a: readonly number[], b: readonly number[]): boolean => a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;

/**
 * Lay the row of tabs in the width a grown pill leaves it (the PICK above). Nothing moves where the row and the
 * pill share no line, where the pill stands no nearer than the tabs' own gap, or before the table of widths has
 * come (the app lays the screen again when it has: src/ui/own-words.ts `widthsOwed`).
 */
export function tabsGiveWay(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, pill: LayoutElement, composed: number = Infinity): void {
  const row = rowOf(elements);
  if (row === null || pill.box === undefined || !sameLine(row.box!, pill.box) || pill.box[X]! < row.box![X]!) return;
  const tabs = (row.children ?? []).filter((tab) => tab.role === TAB && tab.box !== undefined);
  if (tabs.length !== (row.children ?? []).length || tabs.length === 0) return;
  const words = tabs.map((tab) => wordWidth(tab, file));
  if (words.some((w) => w === null)) return;
  const gaps = tabs.slice(1).map((tab, i) => tab.box![X]! - tabs[i]!.box![X]! - tabs[i]!.box![W]!);
  // No nearer than the file's tabs stand to each other, or than the file has the pill to the row where that is less.
  const least = Math.max(0, Math.min(composed, ...gaps));
  const room = pill.box[X]! - least - row.box![X]! - tabs[0]!.box![X]!;
  const last = tabs[tabs.length - 1]!;
  if (last.box![X]! + last.box![W]! - tabs[0]!.box![X]! <= room) return;
  const asked = (words as number[]).reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0);
  const floor = tabFloor(file);
  const side = Math.max(floor, (room - asked) / (HALVES * tabs.length));
  let at = tabs[0]!.box![X]!;
  tabs.forEach((tab, i) => {
    const wide = downToHalf((words as number[])[i]! + HALVES * side);
    tab.box = tab.box!.map((n, k) => (k === X ? at : k === W ? wide : n));
    // The label's own room in its plate is never more than the plate now leaves it, so the label keeps its size.
    if (typeof tab.pad === 'number') tab.pad = Math.max(floor, Math.min(tab.pad, downToHalf((wide - (words as number[])[i]!) / HALVES)));
    at += wide + (gaps[i] ?? 0);
  });
  row.box = row.box!.map((n, k) => (k === W ? last.box![X]! + last.box![W]! : n));
}

/**
 * A binder of the Codex with its head about it: what the binder lays, then the purse as wide as its gold about
 * its right edge (`walletRoom`, the wallet's own hand), then the tabs giving it room (`tabsGiveWay`).
 */
export const codexHead = (bind: Binder): Binder => (elements, ctx) => {
  const fit = walletRoom(elements, ctx.file);
  const row = rowOf(elements);
  const between = new Map(elements.filter((el) => isWallet(el) && el.box !== undefined && row !== null).map((el) => [el, el.box![X]! - row!.box![X]! - row!.box![W]!]));
  bind(elements, ctx);
  for (const pill of fit()) if (isWallet(pill)) tabsGiveWay(elements, ctx.file, pill, between.get(pill));
};
