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
// THE FLOOR IS ALSO THE PAINTED PLATE'S (added the same day, after the page was seen: on the sideways phone a
// label at the rules' floor stands on the tab's studs): no label nearer its plate's edge than the plate's picture
// stays clear (the register's `clear_from`, src/ui/kit-register.ts `clearOf`).
// THE AIR (the kit's, the register's `face_air`: the share of the face's height a word keeps from the face's
// ends on a tab): the tabs give way to the studs' edge and that air after it, and tabs the file lays nearer
// stay; a label stands nearer its studs than that only where no seal is left to give and the rooms of the
// line stand at their half (the rooms give before a label does).
// THE SEAL (the second pick of src/ui/codex-head.ts): where the tabs with their air do not make the room, the
// short header's seal is not drawn, and the plate, the title and the row begin earlier by the seal and the room
// after it, as the sideways phone's own files of Text 125 and 150 lay the header.
// THE ROOMS (its third pick): where that does not make the room either, the rooms of the line narrow by one
// share, never under half of the file's: before the row, between two tabs, before the pill; the labels at
// their floor and no seal drawn.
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
import { headRoom } from '../../../src/ui/head-room';
import { COMMITTED, clearOf, rowOf as partOf } from '../../../src/ui/kit-register';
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
/** The header's plate and its title, by the names the composed files give them (src/ui/head-room.ts). */
const [HEAD_PLATE, HEAD_TITLE] = ['header plate', 'screen title'];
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
const SEAL = 'seal';
const sealOf = (elements: LayoutElement[]): LayoutElement | null => elements.find((el) => el.part === SEAL && el.box !== undefined) ?? null;
/** How far in from a tab's left and right edges its painted plate stops, in the file's units: the more of the two, or null where the register names none. */
function clearEdge(tab: LayoutElement): number | null {
  const clear = clearOf(COMMITTED, { part: tab.part!, ...(tab.state === undefined ? {} : { state: tab.state }), pt: 1 }, { x: 0, y: 0, width: tab.box![W]!, height: tab.box![H]! });
  return clear !== null && clear.kind === 'plate' ? Math.max(clear.left, clear.right) : null;
}
/** The kit's air after a tab's studs, in the file's units: the register's `face_air` of the face's height, at the scale of the plate's height; null where the register names none. */
function airOf(tab: LayoutElement): number | null {
  const row = partOf(COMMITTED, { part: tab.part!, ...(tab.state === undefined ? {} : { state: tab.state }), pt: 1 })?.row as { size: [number, number]; face?: number[]; face_air?: number } | undefined;
  return row?.face === undefined || row.face_air === undefined ? null : row.face_air * (row.size[1] - row.face[Y]! - row.face[H]!) * (tab.box![H]! / row.size[1]);
}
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
  /** The fewest and the most digits at which a row gave way, by family; and at which the seal was not drawn. */
  gave: Record<string, [number, number]>; unsealed: Record<string, [number, number]>; shared_: Record<string, [number, number]>;
  /** A label on its plate's studs; the tabs whose plate the register names a clear edge of. */
  onStuds: string[]; cleared: number;
  /** A label nearer its studs than the kit's air while the seal is drawn; the tabs whose plate the register names an air of. */
  tight: string[]; aired: number;
  /** A seal not drawn where the tabs at their floor held, or the file's own gold; a head that is not laid as the pick has it where the seal is gone, or is not the file's where it is drawn. */
  sealEarly: string[]; head: string[];
  /** ROW O4181 (the keeper's; sweep sheet 052, four wanting guards): what four clauses stand on. The composed words found that say the gold, and that say a label; the files whose own gold was laid back as their sample, and those of them that bear a seal. Were one none, its clause would ask nothing. */
  goldWords: number; labelWords: number; sampled: number; sealed: number;
}
const seen: Partial<Record<Screen, Seen>> = {};
/** Every carried file of a tab, bound with a purse of each count of digits: read once a tab. */
function walk(screen: Screen): Seen {
  const done = seen[screen];
  if (done !== undefined) return done;
  const { bind, view } = LAY[screen];
  const out: Seen = { files: 0, shared: 0, laid: 0, families: new Set(), narrowPurse: [], narrowTab: [], meets: [], underFloor: [], uneven: [], gaps: [], begins: [], movedAlone: [], movedSample: [], gave: {}, unsealed: {}, shared_: {}, onStuds: [], cleared: 0, tight: [], aired: 0, sealEarly: [], head: [], goldWords: 0, labelWords: 0, sampled: 0, sealed: 0 };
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
      const sample = laid !== null && laid.text === purse0.text;
      if (sample) out.sampled += 1;
      if (sample && sealOf(file.elements) !== null) out.sealed += 1;
      if (laid !== null && laid.text === purse0.text && JSON.stringify(rowOf(elements)) !== JSON.stringify(row0)) out.movedSample.push(`${screen}/${of.name}`);
      if (laid !== null && laid.text === purse0.text && sealOf(file.elements) !== null && sealOf(elements)?.hidden === true) out.sealEarly.push(`${screen}/${of.name}: the file's own gold`);
    }
    // The widest digit of the purse's face at this file's size: the purse of each count of digits is made of it.
    // A gold begins with no nought: its first digit is the widest of the others.
    const byWidth = [...DIGITS].sort((a, b) => wordWidth(purse0, file, b)! - wordWidth(purse0, file, a)!);
    const [wide, first] = [byWidth[0]!, byWidth.find((digit) => digit !== DIGITS[0])!];
    for (let digits = 1; digits <= String(MOST).length; digits++) {
      const gold = Math.min(MOST, Number(first + wide.repeat(digits - 1)));
      const elements = structuredClone(file.elements);
      bind(elements, contextOf(screen, of, elements, view(gold)));
      const [purse, row] = [purseOf(elements), rowOf(elements)];
      // A file that lays another gold than the one handed is not ridden, and the first clause counts it missing.
      if (purse === null || row === null || purse.text !== count(gold)) break;
      out.laid += 1;
      out.families.add(of.family);
      const at = `${screen}/${of.name}: ${count(gold)}`;
      for (const item of wordsOf(file, elements, count(gold), true)) {
        out.goldWords += 1;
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
      // The rooms of the line: the file's own, or all of them narrower by one share where nothing else made the room.
      const between = tabs.slice(1).map((tab, i) => tab.box![X]! - tabs[i]!.box![X]! - tabs[i]!.box![W]!);
      const narrowed = between.some((gap, i) => gap < between0[i]! - HALF - NEAR);
      // A narrowed room is its share of the file's, down to a half of a unit: the share is the most any room shows.
      const part = narrowed ? Math.max(...between.map((gap, i) => gap / between0[i]!)) : 1;
      if (purse.box![X]! - end < least * Math.min(1, part) - HALF - NEAR) out.meets.push(`${at}: the pill begins at ${purse.box![X]!}, the last tab ends at ${end}, the room between the file's tabs is ${least}, the rooms' share ${part.toFixed(2)}`);
      // The seal: gone only where the tabs at their floor would not have held; the head then begins earlier by the seal and the room after it.
      const [seal0, seal] = [sealOf(file.elements), sealOf(elements)];
      const gone = seal0 !== null && seal0.hidden !== true && seal?.hidden === true;
      const [plate0, plate] = [file.elements.find((el) => el.name === HEAD_PLATE)!, elements.find((el) => el.name === HEAD_PLATE)!];
      const title0 = file.elements.find((el) => el.name === HEAD_TITLE)!;
      const gives = gone ? title0.box![X]! - seal0.box![X]! : 0;
      // The room beside a label the tabs give way to freely: the studs' edge and the kit's air, or the file's own where the file is nearer.
      const beside0 = Math.min(...tabs0.map((tab) => (tab.box![W]! - wordWidth(tab, file)!) / 2));
      const airs = Math.min(beside0, Math.max(floor, ...tabs0.map((tab) => (clearEdge(tab) ?? 0) + (airOf(tab) ?? 0))));
      // A label gives its air last of all: only where the rooms of the line stand at their half.
      { const share = Math.max(...between.map((gap, i) => gap / between0[i]!)); tabs.forEach((tab) => { const room = (tab.box![W]! - wordWidth(tab, file)!) / 2; if (room < airs - HALF - NEAR && share > 1 / 2 + NEAR) out.tight.push(`${at}: ${tab.name} keeps ${room.toFixed(2)} beside its label, the air is ${airs.toFixed(2)}, while the rooms of the line stand at ${share.toFixed(2)} of the file's`); }); }
      const sealLeft = seal0 !== null && seal0.hidden !== true && seal?.hidden !== true;
      tabs.forEach((tab) => { const room = (tab.box![W]! - wordWidth(tab, file)!) / 2; if (sealLeft && room < airs - HALF - NEAR) out.tight.push(`${at}: ${tab.name} keeps ${room.toFixed(2)} beside its label while the seal is drawn, the air is ${airs.toFixed(2)}`); });
      if (gone) {
        const was = out.unsealed[of.family]; out.unsealed[of.family] = was === undefined ? [digits, digits] : [Math.min(was[0], digits), Math.max(was[1], digits)];
        const withAir = tabs0.reduce((sum, tab) => sum + wordWidth(tab, file)!, 0) + between0.reduce((a, b) => a + b, 0) + 2 * tabs0.length * airs;
        if (withAir <= purse.box![X]! - least - row0.box![X]! - tabs0[0]!.box![X]! + NEAR) out.sealEarly.push(`${at}: the tabs with their air ask ${withAir.toFixed(1)}`);
        const room = headRoom(elements);
        const word = wordWidth(title0, file)!;
        if (room === null) out.head.push(`${at}: the title has no room read`);
        else {
          const middle = room.title.box![X]! + room.title.box![W]! / 2;
          if (Math.abs(middle - (room.from + room.to) / 2) > HALF + NEAR) out.head.push(`${at}: the title's middle ${middle} in a room from ${room.from} to ${room.to}`);
          if (over(word, room.to - room.from)) out.head.push(`${at}: the title's ${word.toFixed(1)} in ${(room.to - room.from).toFixed(1)}`);
        }
      }
      if (Math.abs(plate.box![W]! - (plate0.box![W]! - gives)) > NEAR || Math.abs(plate.box![X]! - plate0.box![X]!) > NEAR) out.head.push(`${at}: the header's plate is ${plate.box![W]!} wide, the file has ${plate0.box![W]!}, the seal gives ${gives}`);
      if ((!narrowed && Math.abs(row.box![X]! - (row0.box![X]! - gives)) > NEAR) || row.box![X]! > row0.box![X]! - gives + NEAR || Math.abs(tabs[0]!.box![X]! - tabs0[0]!.box![X]!) > NEAR) out.begins.push(`${at}: the row begins at ${row.box![X]!}, the file has ${row0.box![X]!}, the seal gives ${gives}`);
      const beside = tabs.map((tab) => (tab.box![W]! - wordWidth(tab, file)!) / 2);
      if (!narrowed) between.forEach((gap, i) => { if (Math.abs(gap - between0[i]!) > HALF + NEAR) out.gaps.push(`${at}: ${gap} between ${tabs[i]!.name} and ${tabs[i + 1]!.name}, the file has ${between0[i]!}`); });
      else {
        const was = out.shared_[of.family]; out.shared_[of.family] = was === undefined ? [digits, digits] : [Math.min(was[0], digits), Math.max(was[1], digits)];
        // One share for every room, never under half; the labels at their floor, no seal drawn, and the row no further from the plate than its share.
        between.forEach((gap, i) => { if (gap < between0[i]! / 2 - NEAR || gap > between0[i]! * part + NEAR || gap < between0[i]! * part - HALF - NEAR) out.gaps.push(`${at}: ${gap} between ${tabs[i]!.name} and ${tabs[i + 1]!.name}, the file has ${between0[i]!}, the share is ${part.toFixed(2)}`); });
        beside.forEach((room, i) => { if (room > airs + HALF + NEAR) out.gaps.push(`${at}: the rooms are narrowed while ${tabs[i]!.name} keeps ${room.toFixed(2)} beside its label, its air is ${airs.toFixed(2)}`); });
        if (seal !== null && seal.hidden !== true) out.gaps.push(`${at}: the rooms are narrowed while the seal is drawn`);
        const [head0, head] = [row0.box![X]! - gives - plate0.box![X]! - (plate0.box![W]! - gives), row.box![X]! - plate.box![X]! - plate.box![W]!];
        if (head < head0 / 2 - NEAR || head > head0 * part + HALF + NEAR) out.gaps.push(`${at}: ${head} between the header's plate and the row, the file has ${head0}, the share is ${part.toFixed(2)}`);
      }
      if (Math.max(...beside) - Math.min(...beside) > HALF + NEAR) out.uneven.push(`${at}: ${beside.map((n) => n.toFixed(2)).join(', ')} beside the labels`);
      tabs.forEach((tab, i) => {
        const pad = typeof tab.pad === 'number' ? tab.pad : 0;
        if (pad < floor - NEAR || beside[i]! < floor - NEAR) out.underFloor.push(`${at}: ${tab.name} keeps ${Math.min(pad, beside[i]!).toFixed(2)} beside its label, the floor is ${floor}`);
        const clear = clearEdge(tab);
        if (clear !== null) out.cleared += 1;
        if (airOf(tab) !== null) out.aired += 1;
        if (clear !== null && beside[i]! < clear - HALF - NEAR) out.onStuds.push(`${at}: ${tab.name} keeps ${beside[i]!.toFixed(2)} beside its label, its plate is clear from ${clear.toFixed(2)}`);
        for (const item of wordsOf(file, elements, said(tab), false)) {
          out.labelWords += 1;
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
      const { files, shared, laid, families, gave, unsealed, shared_ } = walk(screen);
      console.log(`the head of ${screen}: ${files} files with a purse and a row of tabs, ${shared} where the two share a line; ${laid} purses laid with the test's gold; the row gave way from so many digits to so many: ${Object.entries(gave).map(([family, [from, to]]) => `${family} ${from} to ${to}`).join(', ')}; the seal was not drawn: ${Object.entries(unsealed).map(([family, [from, to]]) => `${family} ${from} to ${to}`).join(', ')}; the rooms of the line narrowed: ${Object.entries(shared_).map(([family, [from, to]]) => `${family} ${from} to ${to}`).join(', ')}`);
      expect(files, screen).toBeGreaterThan(0);
      expect(laid, screen).toBe(files * String(MOST).length);
      expect([...families].sort(), screen).toEqual([...FAMILIES].sort());
      expect(shared, screen).toBeGreaterThan(0);
      expect(shared, screen).toBeLessThan(files);
    }
  }, RIDES_LOOP_MS);
  for (const screen of SCREENS) {
    it(`${screen}: a purse of one digit up to the most a wallet keeps is drawn at the size of its row`, () => {
      expect(walk(screen).goldWords, 'the composed words found that say the gold').toBeGreaterThan(0);
      expect(walk(screen).narrowPurse).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: the pill stands on no tab, and no nearer the last tab than the file's tabs stand to each other, or than its share of that where the rooms of the line are narrowed`, () => {
      expect(walk(screen).meets).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: every tab's label is drawn at its size on one line, never nearer its plate's edge than the rules' floor`, () => {
      const { narrowTab, underFloor } = walk(screen);
      expect(walk(screen).labelWords, 'the composed words found that say a label').toBeGreaterThan(0);
      expect(narrowTab).toEqual([]);
      expect(underFloor).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: no label stands on its plate's studs: each keeps the room the plate's picture leaves clear, which the register names for the tabs`, () => {
      const { onStuds, cleared } = walk(screen);
      expect(cleared).toBeGreaterThan(0);
      expect(onStuds).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: while the seal is drawn every label keeps the kit's air after its studs, or the room the file's own tabs have where that is less, and a label gives that air only where the rooms of the line stand at their half; the register names that air for the tabs`, () => {
      const { tight, aired } = walk(screen);
      expect(aired).toBeGreaterThan(0);
      expect(tight).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: the head's seal is not drawn only where the tabs with their air do not make the room; the plate then ends earlier by the seal and its room, the title in the middle of its own`, () => {
      const { sealEarly, head } = walk(screen);
      expect(walk(screen).sealed, 'the files laid back with their own gold that bear a seal').toBeGreaterThan(0);
      expect(sealEarly).toEqual([]);
      expect(head).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: the row begins where the file has it, or earlier by the seal's room where the seal is not drawn; the same room stands beside each label, and the tabs keep the file's room between them, or one share of it and never under half where nothing else makes the room`, () => {
      const { begins, uneven, gaps } = walk(screen);
      expect(begins).toEqual([]);
      expect(uneven).toEqual([]);
      expect(gaps).toEqual([]);
    }, RIDES_LOOP_MS);
    it(`${screen}: the row is the file's own with the file's own gold, and whatever the gold where it shares no line with the purse`, () => {
      const { movedSample, movedAlone } = walk(screen);
      expect(walk(screen).sampled, 'the files whose own gold was laid back as their sample').toBeGreaterThan(0);
      expect(movedSample).toEqual([]);
      expect(movedAlone).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
