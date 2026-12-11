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
// TWO FLOORS beside a label, both the kit's (SEEN on the page, the sideways phone, Dec 10, 2026: a label at
// the rules' floor stands on the painted studs, and a label at the studs' edge reads crowded):
//   THE AIR: the studs' edge and the kit's own air after it (the register's `face_air`, pipeline/art/ui_kit.mjs
//   KIT 53: "the share of the face's own height a word keeps from the face's left and right ends, where the
//   plate is a tab or a button"). The tabs give way to it freely; tabs the file lays nearer stay as they are.
//   THE EDGE: the rules' own floor or, where it is more, the room the plate leaves clear of its studs (the
//   register's `clear_from`, src/ui/kit-register.ts `clearOf`). Under it nothing goes.
// SECOND PICK (rule 24 (1), the same day): WHERE THE TABS WITH THEIR AIR DO NOT MAKE THE ROOM, THE HEAD'S SEAL
// IS NOT DRAWN. The plate of the short header ends earlier by the seal and the room after it, the title and the
// row of tabs begin as much earlier, the title in the middle of its room again (src/ui/head-room.ts), and the
// tabs take their composed widths back as far as the new room has them. Reason: it is the composer's own step
// for a tight line of this header: every file of the Codex on the sideways phone at Text 125 and 150 lays the
// header without its seal, 52 pt shorter, where the file of Text 100 has it; and of the things on the line the
// seal alone is an ornament: the Back button, the title, the tabs and the purse each say or do a thing.
// THIRD PICK (the same day): WHERE THAT DOES NOT MAKE THE ROOM EITHER, THE ROOMS OF THE LINE NARROW BY ONE
// SHARE BEFORE A LABEL LEAVES ITS AIR: the room between the header's plate and the row, between two tabs, and
// before the pill, each the same part of the file's own and never under half of it. Reason: of what is left on
// the line the rooms alone are not a word and not a plate; half of the file's room still parts two plates to
// the eye, and a label near its studs reads crowded sooner than two plates near each other (both SEEN on the
// page, the sideways phone at Text 150, Dec 10, 2026).
// FOURTH: the rooms at their half, the labels give their air, down to the edge and no further (seven digits on
// the sideways phone at Text 150 alone stand at the edge: the test's log names the range).
// LAST (no carried file reaches it with a gold a wallet keeps: tests/ui/binders/codex-head.test.ts): the tabs
// stop at the edge and the pill keeps what the line has left, its right edge where it was; the painter then
// fits the gold in it, as it did before this file in the file's own pill.
import rules from '../data/ui/rules.json';
import type { Binder } from './bind';
import { isWallet, walletRoom } from './binders/g2/wallet';
import { HEAD_PLATE, HEAD_TITLE, titleInRoom } from './head-room';
import { COMMITTED, clearOf, rowOf } from './kit-register';
import type { LayoutElement, LayoutFile } from './layouts';
import { wordWidth } from './own-words';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
const TAB = 'tab';
const SEAL = 'seal';
/** The composed boxes stand on halves of a unit. */
const HALVES = 2;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
const downToHalf = (n: number): number => Math.floor(n * HALVES + HAIR) / HALVES;
const RULES = rules as unknown as { tab_label_inset_pt: number; shapes: Record<string, { scale?: number; tab_label_inset?: number } | undefined> };
type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;
/** The rules' least room beside a tab's label, in a file's units: as the page's line breaker reads it (src/ui/line-break.ts, the pad of a tab). */
export const tabFloor = (file: Pick<LayoutFile, 'shape'>): number => RULES.shapes[file.shape]?.tab_label_inset ?? RULES.tab_label_inset_pt * (RULES.shapes[file.shape]?.scale ?? 1);
/** How far in from a tab's left or right edge its painted plate stops (its studs), in the file's units; nothing where the kit has no such plate. */
export function tabClear(tab: LayoutElement): number {
  if (tab.part === undefined || tab.box === undefined) return 0;
  const clear = clearOf(COMMITTED, { part: tab.part, ...(tab.state === undefined ? {} : { state: tab.state }), pt: 1 }, { x: 0, y: 0, width: tab.box[W]!, height: tab.box[H]! });
  return clear !== null && clear.kind === 'plate' ? Math.max(clear.left, clear.right) : 0;
}
/** The least room beside the labels of a row's tabs (THE EDGE): the rules' floor, or the plates' clear edge where that is more. */
export const sideFloor = (file: Pick<LayoutFile, 'shape'>, tabs: readonly LayoutElement[]): number => Math.max(tabFloor(file), ...tabs.map(tabClear));
type Faced = { size: [number, number]; face?: [number, number, number, number]; face_air?: number };
/** The kit's air beside a tab's label, after its studs, in the file's units: `face_air` of the face's height, at the scale the plate is drawn at (the scale of its height); nothing where the register names none. */
export function tabAir(tab: LayoutElement): number {
  if (tab.part === undefined || tab.box === undefined) return 0;
  const row = rowOf(COMMITTED, { part: tab.part, ...(tab.state === undefined ? {} : { state: tab.state }), pt: 1 })?.row as Faced | undefined;
  if (row === undefined || row.face === undefined || typeof row.face_air !== 'number') return 0;
  return row.face_air * (row.size[1] - row.face[1] - row.face[3]) * (tab.box[H]! / row.size[1]);
}
/** The room beside the labels the tabs give way to freely (THE AIR): the edge and the kit's air after it. */
export const sideAir = (file: Pick<LayoutFile, 'shape'>, tabs: readonly LayoutElement[]): number => Math.max(tabFloor(file), ...tabs.map((tab) => tabClear(tab) + tabAir(tab)));

/** The row of the three tabs: the top-level piece whose children are tabs. */
const tabsRow = (elements: LayoutElement[]): LayoutElement | null => elements.find((el) => el.box !== undefined && (el.children ?? []).some((tab) => tab.role === TAB)) ?? null;
const sameLine = (a: readonly number[], b: readonly number[]): boolean => a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;
const end = (el: LayoutElement): number => el.box![X]! + el.box![W]!;
const moved = (el: LayoutElement, at: number, wide: number): number[] => el.box!.map((n, k) => (k === X ? at : k === W ? wide : n));

/**
 * The short header before the row, as composed, read before a binder lays the title: its plate, its title, and
 * its seal where it has one, with what the seal's going gives (the seal and the room after it).
 */
export interface Head { plate: LayoutElement; title: LayoutElement; titleAt: number; seal: LayoutElement | null; gives: number }
function headOf(elements: LayoutElement[], row: LayoutElement | null): Head | null {
  const plate = elements.find((el) => el.name === HEAD_PLATE && el.box !== undefined);
  const title = elements.find((el) => el.name === HEAD_TITLE && el.box !== undefined);
  if (row === null || plate === undefined || title === undefined || end(plate) > row.box![X]!) return null;
  const seal = elements.find((el) => el.part === SEAL && el.hidden !== true && el.box !== undefined && sameLine(el.box, plate.box!) && el.box[X]! >= plate.box![X]! && end(el) <= title.box![X]!) ?? null;
  return { plate, title, titleAt: title.box![X]!, seal, gives: seal === null ? 0 : title.box![X]! - seal.box![X]! };
}

/**
 * Lay the row of tabs in the width a grown pill leaves it (the PICKS above). Nothing moves where the row and the
 * pill share no line, where the pill stands no nearer than the tabs' own gap, or before the table of widths has
 * come (the app lays the screen again when it has: src/ui/own-words.ts `widthsOwed`).
 */
export function tabsGiveWay(elements: LayoutElement[], file: Room, pill: LayoutElement, composed: number = Infinity, head: Head | null = null): void {
  const row = tabsRow(elements);
  if (row === null || pill.box === undefined || !sameLine(row.box!, pill.box) || pill.box[X]! < row.box![X]!) return;
  const tabs = (row.children ?? []).filter((tab) => tab.role === TAB && tab.box !== undefined);
  if (tabs.length !== (row.children ?? []).length || tabs.length === 0) return;
  const measured = tabs.map((tab) => wordWidth(tab, file));
  if (measured.some((w) => w === null)) return;
  const words = measured as number[];
  let gaps = tabs.slice(1).map((tab, i) => tab.box![X]! - end(tabs[i]!));
  // No nearer than the file's tabs stand to each other, or than the file has the pill to the row where that is less.
  const least = Math.max(0, Math.min(composed, ...gaps));
  const last = tabs[tabs.length - 1]!;
  const sum = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0);
  const asked = sum(words) + sum(gaps);
  const [air, floor] = [sideAir(file, tabs), sideFloor(file, tabs)];
  const lay = (side: number): void => {
    let at = tabs[0]!.box![X]!;
    tabs.forEach((tab, i) => {
      const wide = downToHalf(words[i]! + HALVES * side);
      tab.box = moved(tab, at, wide);
      // The label's own room in its plate is never more than the plate now leaves it, so the label keeps its size.
      if (typeof tab.pad === 'number') tab.pad = Math.max(tabFloor(file), Math.min(tab.pad, downToHalf((wide - words[i]!) / HALVES)));
      at += wide + (gaps[i] ?? 0);
    });
    row.box = row.box!.map((n, k) => (k === W ? end(last) : n));
  };
  /** The room the line has for the row; whether the row holds in it with no less than `floor` beside its labels, laid again where its composed widths do not. */
  const holds = (floor: number): boolean => {
    const room = pill.box![X]! - least - row.box![X]! - tabs[0]!.box![X]!;
    if (end(last) - tabs[0]!.box![X]! <= room + HAIR) return true;
    const side = (room - asked) / (HALVES * tabs.length);
    if (side < floor - HAIR) return false;
    lay(side);
    return true;
  };
  if (holds(air)) return;
  if (head !== null && head.seal !== null && head.seal.hidden !== true) {
    const { seal, plate, title, titleAt, gives } = head;
    seal.hidden = true;
    plate.box = moved(plate, plate.box![X]!, plate.box![W]! - gives);
    title.box = moved(title, titleAt - gives, title.box![W]!);
    row.box = moved(row, row.box![X]! - gives, row.box![W]!);
    titleInRoom(elements);
    if (holds(air)) return;
  }
  // The rooms of the line give before a label leaves its air: by one share, never under half of the file's.
  const before = head === null ? 0 : row.box![X]! - end(head.plate);
  const [from0, gaps0] = [row.box![X]! - before, gaps];
  const rooms = sum(gaps0) + least + before;
  const kept = Math.min(air, ...tabs.map((tab, i) => (tab.box![W]! - words[i]!) / HALVES));
  /** The line with its rooms at `part` of the file's and `side` beside every label. */
  const narrow = (part: number, side: number): void => {
    gaps = gaps0.map((gap) => downToHalf(gap * part));
    row.box = moved(row, from0 + downToHalf(before * part), row.box![W]!);
    lay(side);
  };
  const line = pill.box[X]! - from0 - tabs[0]!.box![X]! - sum(words);
  const share = rooms > 0 ? (line - HALVES * tabs.length * kept) / rooms : 0;
  if (share >= 1 / HALVES - HAIR) { narrow(Math.min(1, share), kept); return; }
  // The rooms at their half, the labels toward the edge of their studs.
  const side = (line - rooms / HALVES) / (HALVES * tabs.length);
  if (side >= floor - HAIR) { narrow(1 / HALVES, Math.min(kept, side)); return; }
  // Last, the pill keeps what is left (the painter fits its gold).
  narrow(1 / HALVES, floor);
  const right = end(pill);
  const from = Math.min(right, Math.max(pill.box[X]!, row.box![X]! + end(last) + downToHalf(least / HALVES)));
  pill.box = moved(pill, from, right - from);
}

/**
 * A binder of the Codex with its head about it: what the binder lays, then the purse as wide as its gold about
 * its right edge (`walletRoom`, the wallet's own hand), then the tabs giving it room (`tabsGiveWay`).
 */
export const codexHead = (bind: Binder): Binder => (elements, ctx) => {
  const fit = walletRoom(elements, ctx.file);
  const row = tabsRow(elements);
  const between = new Map(elements.filter((el) => isWallet(el) && el.box !== undefined && row !== null).map((el) => [el, el.box![X]! - end(row!)]));
  const head = headOf(elements, row);
  bind(elements, ctx);
  for (const pill of fit()) if (isWallet(pill)) tabsGiveWay(elements, ctx.file, pill, between.get(pill), head);
};
