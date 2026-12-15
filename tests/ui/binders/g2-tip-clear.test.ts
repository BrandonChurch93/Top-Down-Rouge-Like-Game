// THE NOTICE OVER EXPORT STANDS AS ITS FILE LAYS IT, AND NO LINE GIVES WAY TO IT (the keeper's row O2999, as the
// lead ruled it).
//
// THE ROW'S FIRST CURE, TAKEN OUT. The lead's finding of Dec 10, 2026, 11:40 PM MT ("the notice Save code copied
// lies over the line under the save status in every after pane, words over words") was cured in the binder: the
// lines under the tip's plate were not drawn while the tip stood, and the tip moved off the save status' own
// words (src/ui/binders/g2/tip-clear.ts, out with this turn). The lead then ruled by the plan, Dec 11, 2026,
// 5:28 AM MT (tests/app/export-notice-over-words.test.ts l.13 states it): game-plan/rulings/LR511.md l.155, (m),
// "For every tip: it never lies on a control other than the one it speaks of, nor on that control's own words; it
// may lie on words that are no control", and l.195, (az), "`Save code copied.` is held to (m)'s rule for every
// tip". And on Dec 12, 2026, 2:23 PM MT (his g2s187 (1)): the call comes out of the binder, "the tip stands as the
// plannings files lay it", and this file is "turned to hold that the binder takes no line and moves no tip".
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. The Settings, the Save group, a press of EXPORT SAVE CODE (or, on the
// sideways phone over a paused ride, of the dead IMPORT SAVE CODE). The tip stands over its button, and a line of
// the Save group he could read a press before is gone while it stands: "No saved run." or the line that says
// where the save is kept (tests/app/save-form-call.test.ts, which this binder made red in 48 of 72); or the tip
// stands off the place its file lays it.
//
// THE CLAUSES, on every carried file of the Settings that holds the tip, in every family and at every Text size,
// bound by the screen's binder:
//   1. the files are there: each with its plate, its pointer, its button, and lines under the save status;
//   2. THE BINDER MOVES NO TIP: bound, the tip, its plate and its pointer stand in the boxes the file lays, the
//      tip's words are told, and it stands over the button it stood over;
//   3. THE BINDER TAKES NO LINE FOR THE TIP: bound, every word of the list on no control (the lines under the save
//      status and the status' own words) stands as it does in the same file bound with the tip taken out: the
//      same words in the same boxes, none hidden and none moved;
//   4. kept: every button of the list stands as before;
//   5. the ruling's case is met: in some file a line that is no control stands, shown, on a row the tip's plate
//      crosses.
// NOT HELD HERE: what the tip may lie on (LR511 (m): tests/app/export-notice-over-words.test.ts, on the driven
// core); the lines of each form (tests/app/save-form-call.test.ts).
// No word and no number of the game is typed: the names are the planning's own (pipeline/compose/moments/
// settings.py `TIP`; the kit's parts `tooltip` and `tooltip.pointer`).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { LayoutElement } from '../../../src/ui/layouts';
import { saidBy, widths } from '../../../src/ui/own-words';
import { bind, screens } from '../../../src/ui/binders/settings';
import { boundOf, carried, composedOf, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const TIP = 'tip over ';
const PLATE = 'tooltip', POINTER = 'tooltip.pointer';
const NONE = [].length;
const HALF = [null, null].length;
const HAIR = 1e-6;
const SHOWN = 12;
type Box = [number, number, number, number];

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
/** The same file with its tip taken out, bound. */
const untipped = (of: Carried): LayoutElement[] => boundOf(bind, SCREEN, { ...of, file: { ...of.file, elements: of.file.elements.filter((el) => !el.name.startsWith(TIP)) } });
const stands = (p: Placed | null): [string, Box] | null => (p === null ? null : [p.el.name, p.box]);

describe('the notice over Export stands as its file lays it, and no line gives way to it (row O2999, as the lead ruled it)', () => {
  beforeAll(async () => { await widths(); });

  it('1. there are files with the tip, each with its plate, its pointer, its button and lines on no plate under the save status as carried', () => {
    expect(TIPPED.length).toBeGreaterThan(NONE);
    for (const of of TIPPED) {
      const was = read(structuredClone(of.file.elements));
      expect([was.plate !== null, was.pointer !== null, was.button !== null, was.loose.length > NONE, was.plated.length > NONE], of.name).toEqual([true, true, true, true, true]);
    }
  });

  it('2. the binder moves no tip: bound, the tip, its plate and its pointer stand in the boxes the file lays, its words are told, and it stands over the button it stood over', () => {
    const faults: string[] = [];
    for (const of of TIPPED) {
      const elements = bound(of), now = read(elements), was = read(structuredClone(of.file.elements));
      if (now.tip === null || now.plate === null || now.pointer === null || now.button === null) { faults.push(`${of.name}: the tip is not whole`); continue; }
      expect([stands(now.tip), stands(now.plate), stands(now.pointer)], of.name).toEqual([stands(was.tip), stands(was.plate), stands(was.pointer)]);
      const said = saidBy(now.plate.el);
      if (!composedOf(of.file, elements).items.some((item) => item.kind === 'text' && item.text === said)) faults.push(`${of.name}: the tip's words are not told`);
      if (now.button.el.name !== was.button!.el.name) faults.push(`${of.name}: the tip stands over ${now.button.el.name}, not ${was.button!.el.name}`);
    }
    expect(faults.slice(NONE, SHOWN), `${faults.length} faults`).toEqual([]);
  });

  it('3. the binder takes no line for the tip: bound, every word of the list on no control stands as in the same file bound with the tip taken out', () => {
    for (const of of TIPPED) {
      const now = read(bound(of)), bare = read(untipped(of));
      expect(bare.tip, of.name).toBeNull();
      expect(now.loose.map(stands), `${of.name}: the lines on no plate`).toEqual(bare.loose.map(stands));
      expect(now.plated.map(stands), `${of.name}: the words on a read plate`).toEqual(bare.plated.map(stands));
    }
  });

  it('4. kept: every button of the list stands as before', () => {
    for (const of of TIPPED) {
      const now = read(bound(of)), was = read(structuredClone(of.file.elements));
      expect(now.buttons.map(stands), of.name).toEqual(was.buttons.map(stands));
    }
  });

  it('5. the ruling\'s case is met: in some file a line that is no control stands, shown, on a row the tip\'s plate crosses', () => {
    const under = TIPPED.filter((of) => { const now = read(bound(of)); return now.loose.some((line) => crosses(line.box, now.plate!.box)); });
    expect(under.length).toBeGreaterThan(NONE);
  });
});
