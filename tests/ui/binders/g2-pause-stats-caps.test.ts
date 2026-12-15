// THE CAPS ON THE STATS TAB OF THE PAUSE ON EVERY SHAPE (the keeper's row O3043; the lead's ruling of Dec 11, 2026,
// 6:20 AM MT: "CAPS on the Stats tab of the Pause on EVERY shape whenever a keyboard or a controller was last
// used: the lay of pause_key_caps (keyboard) or pause_focus_tab (controller) of that shape with the Stats rows of
// pause_stats"; game-plan/LEAD-RULINGS.md l.525, LR402).
//
// THE FAULT: the planning composed the Stats tab once (`pause_stats`), each shape with its own device: the caps of
// a keyboard stand in the computer's file alone, and the caps of a controller in no file of the Stats tab. A
// keyboard or a controller used on any other shape, and a controller on the computer, had no file to be laid from.
// THE CURE is composed files of the build (pipeline/compose/moments/pause.py `caps`), not approved: the planning's
// module as it stands, handed the state of `pause_stats` with the device of the planning's moment of those caps,
// on EVERY shape: the carried frame asks a file of every family at every Text size for a moment it names
// (tests/ui/carry.test.ts), so the keyboard's moment is laid on the computer too, where it is the planning's own
// file element for element (held in 1). Each stands again under each banner of the save
// (pipeline/compose/banner_room.py; tests/ui/binders/g2-banner-room.test.ts).
// THE CARRY into src/ui/layouts is named under `build.pause` of src/ui/layouts/CARRY.json (the pipeline builder's
// yes of Dec 11, 2026, 9:59 AM MT) and the binding is the app builder's: this file reads the composed files where
// they are laid, and their copies where they are carried.
//
// HELD HERE:
//   1  THE FILES: for a keyboard and for a controller, every family at every Text size has the build's file of
//      the Stats tab with that device's caps, laid and carried; and where the planning's own file of the Stats
//      tab holds the caps, the build's file of the keyboard holds the planning's elements, not one moved;
//   2  THE CAPS: four, the two of the tabs and the two of the legend, the keyboard's as the planning's own file
//      holds them, the controller's of other parts of the kit; each with area, no two on each other;
//   3  THE STATS TAB STANDS AS COMPOSED: the tab selected is the one the planning's file selects, every text key
//      of the planning's file stands as often, and the file adds the legend's two words alone, each once;
//   4  UNDER EACH BANNER the same file stands with the same caps.
// No word and no number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { roomedMoment } from '../../../src/ui/binders/g2/banner-room';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import type { LayoutElement } from '../../../src/ui/layouts';
import { carried, FAMILIES, G2_READS_FILES_MS, laid, TEXT_SIZES } from './g2-kit';
import type { Carried } from './g2-kit';

const NONE = [].length;
const PAUSE = 'pause';
/** The planning's moment of the Stats tab, and the build's two with the caps (pipeline/compose/moments/pause.py). */
const STATS = 'pause_stats';
const KEYS = 'pause_stats_key_caps_not_approved';
const PAD = 'pause_stats_focus_tab_not_approved';
const DEVICES = [KEYS, PAD] as const;
/** The tabs and the legend's two words (game-plan/GAME-PLAN-text.md, by their keys). */
const TABS = ['run.pause.tab_build', 'run.pause.tab_stats'];
const LEGEND = ['run.pause.resume', 'menu.common.confirm'];
const HAIR = 1e-6;

/** A cap: a part of the kit with a sign of its own, no word of the game (the composer's `cap`). */
const capsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.part !== undefined && el.text !== undefined && el.text_key === undefined);
const signs = (elements: LayoutElement[]): string[] => capsOf(elements).map((el) => `${el.part} ${el.text}`);
const keysOf = (elements: LayoutElement[]): string[] => [...each(elements)].flatMap((el) => (el.text_key === undefined ? [] : [el.text_key])).sort();
const tabStates = (elements: LayoutElement[]): string[] => TABS.map((key) => [...each(elements)].filter((el) => el.text_key === key && el.part !== undefined).map((el) => `${el.part} ${el.state}`).join());
/** Every cap with its box told from the file's corner (a child's box is told from its parent's). */
function capBoxes(list: LayoutElement[], x = NONE, y = NONE, out: number[][] = []): number[][] {
  for (const el of list) {
    const [bx, by, w, h] = el.box ?? [NONE, NONE, NONE, NONE];
    if (el.box !== undefined && el.part !== undefined && el.text !== undefined && el.text_key === undefined) out.push([x + bx!, y + by!, w!, h!]);
    capBoxes(el.children ?? [], x + bx!, y + by!, out);
  }
  return out;
}
const meet = (a: number[], b: number[]): boolean => a[0]! < b[0]! + b[2]! - HAIR && b[0]! < a[0]! + a[2]! - HAIR && a[1]! < b[1]! + b[3]! - HAIR && b[1]! < a[1]! + a[3]! - HAIR;

const CALM = carried(PAUSE).filter((c) => c.moment === STATS);
const LAID = laid(PAUSE);
const at = (c: { moment: string; family: string; size: string }): string => `${c.moment} ${c.family}${c.size}`;
const windows = FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ family, size })));
const calmAt = (w: { family: string; size: string }): Carried => CALM.find((c) => c.family === w.family && c.size === w.size)!;
const laidAt = (moment: string, w: { family: string; size: string }): Carried | undefined => LAID.find((c) => c.moment === moment && c.family === w.family && c.size === w.size);
/** The keyboard's caps as the planning's own file of the Stats tab holds them, at a Text size. */
const plannedSigns = (size: string): string[] => CALM.filter((c) => c.size === size).map((c) => signs(c.file.elements)).find((s) => s.length > NONE) ?? [];
/** Whether the planning's own file of the Stats tab holds caps in a window: the keyboard's, on the computer. */
const planned = (w: { family: string; size: string }): boolean => signs(calmAt(w).file.elements).length > NONE;
/** The file a window is laid from for a device: the build's, on every shape. */
const fileFor = (moment: string, w: { family: string; size: string }): Carried | undefined => laidAt(moment, w);

describe('the caps on the Stats tab of the Pause on every shape (row O3043; LR402)', () => {
  it('1. for a keyboard and for a controller every family at every Text size has the build\'s file of the Stats tab, laid and carried, and it is the planning\'s own file where that holds the caps', () => {
    expect(CALM.map(at).sort()).toEqual(windows.map((w) => at({ moment: STATS, ...w })).sort());
    const owed = DEVICES.flatMap((moment) => windows.map((w) => at({ moment, ...w }))).sort();
    const mine = (c: Carried): boolean => (DEVICES as readonly string[]).includes(c.moment);
    expect(LAID.filter(mine).map(at).sort()).toEqual(owed);
    expect(carried(PAUSE).filter(mine).map(at).sort()).toEqual(owed);
    const held = windows.filter((w) => planned(w));
    expect(held.length, 'the planning holds the keyboard\'s caps in a family').toBeGreaterThan(NONE);
    const moved = held.filter((w) => JSON.stringify(laidAt(KEYS, w)?.file.elements) !== JSON.stringify(calmAt(w).file.elements)).map((w) => at({ moment: KEYS, ...w }));
    expect(moved, 'the build\'s file of the keyboard where the planning\'s own holds the caps').toEqual([]);
  }, G2_READS_FILES_MS);

  it('2. the caps: the keyboard\'s as the planning\'s own file holds them, the controller\'s as many of other parts; each with area, no two on each other', () => {
    const faults: string[] = [];
    for (const w of windows) {
      const keys = plannedSigns(w.size);
      expect(keys.length, `${w.family}${w.size}: the planning's caps`).toBeGreaterThan(NONE);
      for (const moment of DEVICES) {
        const of = fileFor(moment, w);
        if (of === undefined) { faults.push(`${at({ moment, ...w })}: no file`); continue; }
        const got = signs(of.file.elements);
        if (moment === KEYS && JSON.stringify(got) !== JSON.stringify(keys)) faults.push(`${at({ moment, ...w })}: ${got.join()} for ${keys.join()}`);
        if (moment === PAD && (got.length !== keys.length || got.some((s) => keys.includes(s)) || capsOf(of.file.elements).some((el) => keys.some((k) => k.startsWith(`${el.part} `))))) faults.push(`${at({ moment, ...w })}: ${got.join()}`);
        const boxes = capBoxes(of.file.elements);
        if (boxes.length !== got.length || boxes.some((b) => !(b[2]! > NONE && b[3]! > NONE))) faults.push(`${at({ moment, ...w })}: a cap with no area`);
        if (boxes.some((b, i) => boxes.slice(NONE, i).some((o) => meet(o, b)))) faults.push(`${at({ moment, ...w })}: two caps on each other`);
      }
    }
    expect(faults).toEqual([]);
    const pads = windows.map((w) => JSON.stringify(signs(fileFor(PAD, w)?.file.elements ?? [])));
    expect(new Set(pads).size, 'one set of the controller\'s caps in every window').toBe([PAD].length);
  }, G2_READS_FILES_MS);

  it('3. the Stats tab stands as composed: the same tab selected, every key of the planning\'s file as often, and the legend\'s two words alone added, each once', () => {
    const faults: string[] = [];
    for (const w of windows) {
      const calm = calmAt(w);
      const more = planned(w) ? [] : LEGEND;
      const want = [...keysOf(calm.file.elements), ...more].sort();
      for (const moment of DEVICES) {
        const of = fileFor(moment, w);
        if (of === undefined) { faults.push(`${at({ moment, ...w })}: no file`); continue; }
        if (JSON.stringify(tabStates(of.file.elements)) !== JSON.stringify(tabStates(calm.file.elements))) faults.push(`${at({ moment, ...w })}: tabs ${tabStates(of.file.elements).join(' | ')}`);
        if (JSON.stringify(keysOf(of.file.elements)) !== JSON.stringify(want)) faults.push(`${at({ moment, ...w })}: keys ${keysOf(of.file.elements).filter((k) => !want.includes(k)).join()} more, ${want.filter((k) => !keysOf(of.file.elements).includes(k)).join()} fewer`);
      }
    }
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('4. under each banner of the save the same file stands, with the same caps', () => {
    const faults: string[] = [];
    for (const of of LAID.filter((c) => (DEVICES as readonly string[]).includes(c.moment))) {
      for (const trouble of BANNERS) {
        const twin = laidAt(roomedMoment(of.moment, trouble), of);
        if (twin === undefined) faults.push(`${at(of)}: no file under ${trouble}`);
        else if (JSON.stringify(signs(twin.file.elements)) !== JSON.stringify(signs(of.file.elements))) faults.push(`${at(of)} under ${trouble}: ${signs(twin.file.elements).join()}`);
      }
    }
    expect(faults).toEqual([]);
    expect(LAID.some((c) => (DEVICES as readonly string[]).includes(c.moment))).toBe(true);
  }, G2_READS_FILES_MS);
});
