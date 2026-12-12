// THE NOTICE OVER EXPORT LIES ON NO WORDS (the keeper's row O2999; the lead's finding of Dec 10, 2026, 11:40 PM MT,
// on the sheet of the Settings after a press of Export: "the notice Save code copied lies over the line under the
// save status in every after pane, words over words").
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. The Settings, the Save group, a press of EXPORT SAVE CODE. The tip
// `Save code copied.` stands over the button (game-plan/PACKS.md l.183: "The Settings row's answer stands in the
// tooltip over the button, as `Save code copied.` does over `EXPORT SAVE CODE`"), and its plate lies on the lines
// under the save status: `This sa[Save code copied.]e. Importing a code replaces it.` On the iPad its upper edge
// cuts the feet of `Saved on this device`; on the sideways phone at Text 125 it lies on the end of `Save status`.
// It stands so until the next press.
//
// THE CLAUSES, on every carried file of the Settings that holds the tip, in every family and at every Text size,
// bound by the screen's binder:
//   1. no line under the save status (a line of the list on no plate) is shown on a row the tip's plate crosses:
//      by its box down, across the whole list, so the notice takes the room of the small print in every window
//      alike and no line stands cut or alone beside the plate (on the sideways phone the plate stood between
//      `Save version 1` and the line of the scope, a hand from the first);
//   2. the tip's plate lies on no ink of the save status' own words (its label and its value): the ink across as
//      the table of widths gives it, the box down;
//   3. kept: the tip is shown whole, its words told; its pointer stands on its own plate and over its button, and
//      its foot no lower than the head of the button's words; the plate stays in the list's room across;
//   4. kept: every button of the list stands as before; a word of the save status not shown is one the tip's plate
//      lies on (where no move of the tip clears it: the reason over the dead Import of the sideways phone), and
//      under Export's notice none gives way;
//   5. kept: on a file with no tip the binder hides no line of the list.
// No word and no number of the game is typed: the names are the planning's own (pipeline/compose/moments/
// settings.py `TIP`; the kit's parts `tooltip` and `tooltip.pointer`).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { each } from '../../../src/ui/bind';
import type { LayoutElement } from '../../../src/ui/layouts';
import { LINE_HEIGHT, saidBy, widths, wordWidth } from '../../../src/ui/own-words';
import { bind, screens } from '../../../src/ui/binders/settings';
import { sizeAt } from '../../../src/ui/text-size';
import { boundOf, carried, composedOf, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const TIP = 'tip over ';
const PLATE = 'tooltip', POINTER = 'tooltip.pointer';
/** Export's notice, by its key (game-plan/GAME-PLAN-text.md l.383). */
const NOTICE = 'menu.save.export_done';
const NONE = [].length;
const HALF = [null, null].length;
const HAIR = 1e-6;
const SHOWN = 12;
type Box = [number, number, number, number];
const laps = (a: Box, b: Box): boolean => a[0] < b[0] + b[2] - HAIR && b[0] < a[0] + a[2] - HAIR && a[1] < b[1] + b[3] - HAIR && b[1] < a[1] + a[3] - HAIR;

/** Two boxes share a row: they lap down, wherever they stand across. */
const crosses = (a: Box, b: Box): boolean => a[1] < b[1] + b[3] - HAIR && b[1] < a[1] + a[3] - HAIR;
interface Placed { el: LayoutElement; box: Box; up: LayoutElement[] }
/** Every element shown, with its box in the page's own units (a list that scrolls moved by what its file says) and its parents. */
function placed(elements: LayoutElement[]): Placed[] {
  const out: Placed[] = [];
  const walk = (els: LayoutElement[], x: number, y: number, up: LayoutElement[]): void => {
    for (const el of els) {
      if (el.hidden === true) continue;
      const b = el.box ?? [NONE, NONE, NONE, NONE];
      const at: Box = [x + b[0]!, y + b[1]!, b[2]!, b[3]!];
      out.push({ el, box: at, up });
      const list = el as { clip?: string; scroll?: number };
      walk(el.children ?? [], at[0], at[1] - (list.clip === undefined ? NONE : list.scroll ?? NONE), [...up, el]);
    }
  };
  walk(elements, NONE, NONE, []);
  return out;
}
const hasWords = (el: LayoutElement): boolean => el.text_key !== undefined || el.text !== undefined;
/** The ink of an element's words across, in its box as it is aligned: the whole box where the words are wider or the table does not hold them. */
function inkAcross(of: Carried, p: Placed): Box {
  const wide = wordWidth(p.el, of.file, saidBy(p.el));
  if (wide === null || wide >= p.box[2]) return p.box;
  const start = p.el.align === 'left' ? p.box[0] : p.el.align === 'right' ? p.box[0] + p.box[2] - wide : p.box[0] + (p.box[2] - wide) / HALF;
  return [start, p.box[1], wide, p.box[3]];
}
interface Read { tip: Placed | null; plate: Placed | null; pointer: Placed | null; list: Placed | null; button: Placed | null; loose: Placed[]; plated: Placed[]; buttons: Placed[]; all: Placed[] }
/** A bound file read: the tip, its plate and pointer, the list its button stands in, the list's lines on no plate, the words on a read plate, the buttons. */
function read(elements: LayoutElement[]): Read {
  const all = placed(elements);
  const tip = all.find((p) => p.up.length === NONE && p.el.name.startsWith(TIP)) ?? null;
  const plate = tip === null ? null : all.find((p) => p.up[NONE] === tip.el && p.el.part === PLATE) ?? null;
  const pointer = tip === null ? null : all.find((p) => p.up[NONE] === tip.el && p.el.part === POINTER) ?? null;
  const lists = all.filter((p) => p.up.length === NONE && (p.el as { clip?: string }).clip !== undefined);
  const within = (list: Placed): Placed[] => all.filter((p) => p.up[NONE] === list.el);
  const controls = (list: Placed): Placed[] => within(list).filter((p) => p.el.role !== undefined && p.el.role !== 'read' && p.el.part !== undefined);
  // The tip's button: the control under the pointer's middle whose head is nearest the pointer's foot.
  let list: Placed | null = null, button: Placed | null = null;
  if (pointer !== null) {
    const mid = pointer.box[0] + pointer.box[2] / HALF, foot = pointer.box[1] + pointer.box[3];
    for (const l of lists) for (const c of controls(l)) {
      if (!(c.box[0] <= mid && mid <= c.box[0] + c.box[2])) continue;
      if (button === null || Math.abs(c.box[1] - foot) < Math.abs(button.box[1] - foot)) { button = c; list = l; }
    }
  } else list = lists.find((l) => controls(l).length > NONE) ?? null;
  const inList = list === null ? [] : within(list);
  const onPlate = (p: Placed): boolean => p.up.some((u) => u.part !== undefined);
  const worded = inList.filter((p) => hasWords(p.el) && p.el.role === undefined && p.el.part === undefined && !p.up.some((u) => u.role !== undefined && u.role !== 'read'));
  return { tip, plate, pointer, list, button, loose: worded.filter((p) => !onPlate(p)), plated: worded.filter(onPlate), buttons: list === null ? [] : controls(list), all };
}

const FILES = carried(SCREEN);
const TIPPED = FILES.filter((of) => of.file.elements.some((el) => el.name.startsWith(TIP)));
const bound = (of: Carried): LayoutElement[] => boundOf(bind, SCREEN, of);

describe('the notice over Export lies on no words (row O2999)', () => {
  beforeAll(async () => { await widths(); });

  it('there are files with the tip, each with its plate, its pointer, its button and lines on no plate under the save status as carried', () => {
    expect(TIPPED.length).toBeGreaterThan(NONE);
    for (const of of TIPPED) {
      const was = read(structuredClone(of.file.elements));
      expect([was.plate !== null, was.pointer !== null, was.button !== null, was.loose.length > NONE, was.plated.length > NONE], of.name).toEqual([true, true, true, true, true]);
    }
  });

  it('1. no line of the list on no plate is shown on a row the tip\'s plate crosses', () => {
    const faults: string[] = [];
    for (const of of TIPPED) {
      const now = read(bound(of));
      for (const line of now.loose) if (crosses(line.box, now.plate!.box)) faults.push(`${of.name}: ${line.el.name}`);
    }
    expect(faults.slice(NONE, SHOWN), `${faults.length} faults`).toEqual([]);
  });

  it('2. the tip\'s plate lies on no ink of the save status\' own words', () => {
    const faults: string[] = [];
    for (const of of TIPPED) {
      const now = read(bound(of));
      for (const word of now.plated) if (laps(inkAcross(of, word), now.plate!.box)) faults.push(`${of.name}: ${word.el.name}`);
    }
    expect(faults.slice(NONE, SHOWN), `${faults.length} faults`).toEqual([]);
  });

  it('3. kept: the tip is shown whole and its words told; the pointer stands on its plate and over its button, its foot no lower than the head of the button\'s words; the plate stays in the list\'s room across', () => {
    const faults: string[] = [];
    for (const of of TIPPED) {
      const elements = bound(of), now = read(elements), was = read(structuredClone(of.file.elements));
      if (now.plate === null || now.pointer === null || now.button === null || now.list === null) { faults.push(`${of.name}: the tip is not whole`); continue; }
      const said = saidBy(now.plate.el);
      if (!composedOf(of.file, elements).items.some((item) => item.kind === 'text' && item.text === said)) faults.push(`${of.name}: the tip's words are not told`);
      if (now.button.el.name !== was.button!.el.name) faults.push(`${of.name}: the tip stands over ${now.button.el.name}, not ${was.button!.el.name}`);
      const [p, plate, button] = [now.pointer.box, now.plate.box, now.button.box];
      if (p[0] < plate[0] - HAIR || p[0] + p[2] > plate[0] + plate[2] + HAIR) faults.push(`${of.name}: the pointer stands off its plate across`);
      if (p[1] > plate[1] + plate[3] + HAIR || p[1] + p[3] < plate[1] + plate[3] - HAIR) faults.push(`${of.name}: the pointer does not hang from its plate`);
      const head = button[1] + (button[3] - sizeAt(now.button.el, of.file) * LINE_HEIGHT) / HALF;
      if (p[1] + p[3] > head + HAIR) faults.push(`${of.name}: the pointer's foot ${p[1] + p[3]} lies under the head of the button's words ${head}`);
      if (p[1] + p[3] < was.pointer!.box[1] + was.pointer!.box[3] - HAIR) faults.push(`${of.name}: the tip was raised`);
      if (plate[0] < now.list.box[0] - HAIR || plate[0] + plate[2] > now.list.box[0] + now.list.box[2] + HAIR) faults.push(`${of.name}: the plate leaves the list's room across`);
      if (plate[2] !== was.plate!.box[2] || plate[3] !== was.plate!.box[3]) faults.push(`${of.name}: the plate changed its size`);
    }
    expect(faults.slice(NONE, SHOWN), `${faults.length} faults`).toEqual([]);
  });

  it('4. kept: every button of the list stands as before; a word of the save status not shown lies under the tip\'s plate, and under Export\'s notice none gives way', () => {
    let gave = NONE;
    for (const of of TIPPED) {
      const now = read(bound(of)), was = read(structuredClone(of.file.elements));
      expect(now.buttons.map((p) => [p.el.name, p.box]), of.name).toEqual(was.buttons.map((p) => [p.el.name, p.box]));
      const gone = was.plated.filter((p) => !now.plated.some((q) => q.el.name === p.el.name));
      for (const word of gone) expect(laps(inkAcross(of, word), now.plate!.box), `${of.name}: ${word.el.name}`).toBe(true);
      if (now.plate!.el.text_key === NOTICE) expect(gone.map((p) => p.el.name), of.name).toEqual([]);
      gave += gone.length;
    }
    // The fall-back is met: some file's tip can be moved clear by no way.
    expect(gave).toBeGreaterThan(NONE);
  });

  it('5. kept: on a file with no tip the binder hides no line of the list, and moves none', () => {
    const plain = FILES.filter((of) => !TIPPED.includes(of));
    expect(plain.length).toBeGreaterThan(NONE);
    const hiddenOf = (elements: LayoutElement[]): string[] => [...each(elements)].filter((el) => el.hidden === true && hasWords(el)).map((el) => el.name);
    for (const of of plain) {
      const was = structuredClone(of.file.elements), now = bound(of);
      const [a, b] = [read(was), read(now)];
      expect(b.loose.map((p) => [p.el.name, p.box]).filter(([name]) => !hiddenOf(was).includes(name as string)), of.name).toEqual(a.loose.map((p) => [p.el.name, p.box]).filter(([name]) => !hiddenOf(now).includes(name as string)));
    }
  });
});
