// THE CAPS OF EVERY SCREEN FOLLOW THE DEVICE USED LAST, BY ONE LINE WHERE EVERY SCREEN IS BOUND
// (floor reader 2's rows O3154 to O3158 of the keeper's list; the lead's ruling sh3ax of Dec 11, 2026, 11:57 AM
// MT: "the caps show on every form whenever a keyboard or a controller was last used, none with touch last
// used [...] ONE cure in the program serves the five rows"; the screens app builder's yes of 12:24 PM MT for
// one call in src/ui/bound.ts, the moment's name handed by its caller).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254 and its table l.256 to l.266; LEAD-RULINGS.md LR402.
//
// WHAT STOOD: the binders of the Settings and of the hand alone asked for the device's caps
// (src/ui/device-caps.ts `bindDeviceCaps`); a screen whose binder names no cap drew the caps its file was laid
// with, the keys' on the computer and none on a touch shape, whatever was held.
//
// WHAT IS HELD HERE, with no app, on the carried World map (no moment of a device is laid for it yet) and on
// the carried Settings (the data's builder has laid a moment of each device beside its moments on the touch
// shapes: `<moment>_keys_not_approved`, `<moment>_pad_not_approved`):
//   1. the files of the World map are read;
//   4. the letters are the app's word: Back's and Confirm's, the Confirm on the line that enters a land;
//   5. with no word of the app (a finger last) the file stands as laid;
//   7. the files of the Settings are read;
//   8. `bound` with the moment's name lays the device's moment whole, as that moment bound by itself;
//   9. where no moment of the device is carried the other device's caps stand as laid, as before;
//  10. a finger last: as bound with no name, and no moment of a device is asked for.
// (Clauses 2, 3 and 6 held a legend LENT from the device's moment into the screen's own file. They are gone
// with that way: see the note over clause 7.)
// No word of the game and no number of it is typed: letters, parts, names and boxes are read from the files.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { each } from '../../src/ui/bind';
import * as boundOf from '../../src/ui/bound';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import * as caps from '../../src/ui/device-caps';
import { DEVICE_PARTS, capHolders, deviceMoment } from '../../src/ui/device-caps';
import type { DeviceCaps } from '../../src/ui/device-caps';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { carried } from './binders/g2-kit';
import { READS_FILES_MS } from './fit/patience';

/** The one line of a screen after its binder. */
const bindScreenCaps = caps.bindScreenCaps;
/** `bound` with the moment's name handed after its other words (the cure's ninth word; before it there are eight). */
const bound = boundOf.bound as unknown as (screen: string, file: LayoutFile, state: null, ui: RunUi, live: boolean, sibling: (moment: string) => LayoutFile | null, view: undefined, flashing: undefined, moment: string) => LayoutFile;

const MAP = 'world_map';
/**
 * The moments of the carried World map: as it opens, and under a controller's focus.
 * PICK J54 (game-plan/GAME-PLAN-settings.md l.254, l.260 and LR402 name the caps and no moment to read them
 * from): until a moment of each device is carried for the World map, the touch shape's focus moment stands in
 * for the controller's on both shapes; on the computer the clauses hold what is taken, not where it stands.
 * To undo: ask `deviceMoment` of the open map, the day its files are carried.
 */
const OPEN = 'fully_open', FOCUS = 'focus_land';
/** The family of the window with no touch, a family with touch, and the Text size as laid. */
const COMPUTER = 'computer', TOUCH = 'ipad', AS_LAID = '';
const BACK = 'menu.common.back', ENTER = 'menu.map.enter';
const NONE = 0;
/** Letters no file bears, for the clause that the app's word is written. */
const MARK = 'marked', MARK_2 = 'marked too';

const FILES = carried(MAP);
const fileOf = (moment: string, family: string): LayoutFile => {
  const found = FILES.find((of) => of.moment === moment && of.family === family && of.size === AS_LAID);
  if (found === undefined) throw new Error(`${MAP}: no carried file of ${moment} on the ${family}`);
  return structuredClone(found.file);
};
const isCap = (el: LayoutElement): boolean => typeof el.text === 'string' && el.part !== undefined && KEY_CAPS.some((begin) => el.part!.startsWith(begin));
const capsOf = (el: LayoutElement | undefined): LayoutElement[] => (el?.children ?? []).filter((kid) => isCap(kid) && kid.hidden !== true);
/** The legend of a file: the element that holds caps and the line of Back; undefined where it holds none. */
const legendOf = (elements: LayoutElement[]): LayoutElement | undefined => capHolders(elements).find((el) => (el.children ?? []).some((kid) => kid.text_key === BACK));
/** The plate a file lays under its legend: the element right before it, at the file's own level. */
const plateOf = (elements: LayoutElement[]): LayoutElement | undefined => elements[elements.indexOf(legendOf(elements)!) - 1];
/** What the app says of a controller's caps where it names no letters of its own. */
const said = (by: DeviceCaps['by'], back: string | null = null, confirm: string | null = null): DeviceCaps => ({ by, words: {}, back, confirm });
const ui = (of: DeviceCaps | null): RunUi => (of === null ? {} : { deviceCaps: of }) as unknown as RunUi;
describe('1. the files are read (the carried World map)', () => {
  it('on the computer the open map holds a legend of the keys\' caps over a plate; on the touch shape the open map holds none, and the focus moment one of a controller\'s over a plate of another box', () => {
    const [open, focus] = [fileOf(OPEN, COMPUTER), fileOf(FOCUS, TOUCH)];
    expect(capsOf(legendOf(open.elements)).length).toBeGreaterThan(NONE);
    expect(capsOf(legendOf(open.elements)).every((cap) => cap.part!.startsWith(DEVICE_PARTS.keys))).toBe(true);
    expect(capsOf(legendOf(focus.elements)).length).toBeGreaterThan(NONE);
    expect(capsOf(legendOf(focus.elements)).every((cap) => cap.part!.startsWith(DEVICE_PARTS.pad))).toBe(true);
    expect(plateOf(open.elements)!.name).toBe(plateOf(focus.elements)!.name);
    expect(plateOf(open.elements)!.name.endsWith(legendOf(open.elements)!.name)).toBe(true);
    expect(plateOf(open.elements)!.box).not.toEqual(plateOf(focus.elements)!.box);
    expect(legendOf(fileOf(OPEN, TOUCH).elements)).toBeUndefined();
    expect((legendOf(open.elements)!.children ?? []).some((kid) => kid.text_key === ENTER)).toBe(true);
  }, READS_FILES_MS);
});

describe('4. the letters are the app\'s word', () => {
  it('the cap before the line that enters a land bears the letters of Confirm, and Back\'s its own', () => {
    const file = fileOf(OPEN, COMPUTER);
    bindScreenCaps(file.elements, { ui: ui(said('keys', MARK, MARK_2)) });
    const kids = legendOf(file.elements)!.children!;
    expect(kids[kids.findIndex((kid) => kid.text_key === ENTER) - 1]!.text).toBe(MARK_2);
    expect(kids[kids.findIndex((kid) => kid.text_key === BACK) - 1]!.text).toBe(MARK);
  }, READS_FILES_MS);
});

describe('5. with no word of the app the file stands as laid', () => {
  it('a finger last: nothing moves on either shape', () => {
    for (const family of [COMPUTER, TOUCH]) {
      const file = fileOf(OPEN, family), before = structuredClone(file.elements);
      bindScreenCaps(file.elements, { ui: ui(null) });
      expect(file.elements, family).toEqual(before);
    }
  }, READS_FILES_MS);

  it('the keys last on the computer: the file\'s own legend stands as laid', () => {
    const file = fileOf(OPEN, COMPUTER), before = structuredClone(file.elements);
    bindScreenCaps(file.elements, { ui: ui(said('keys')) });
    expect(file.elements).toEqual(before);
  }, READS_FILES_MS);
});

// THE DEVICE'S MOMENT IS LAID WHOLE (clauses 7 to 10; found by my own still of the built page over the data's
// builder's join eb31f55a, iPad, the Settings with a keyboard last: the legend alone was taken from the device's
// moment and stood under the well of the rows, because that moment lays the well and the rows shorter to make
// the legend's room). A moment of a device is a whole laying of the screen for that device, not a legend to be
// lent: where it is carried, `bound` binds IT, by the name of the moment its caller hands. Held on the carried
// Settings, whose moments of both devices the data's builder has laid on the touch shapes.
const ROOMS_OF = 'settings';
const ROOMS = carried(ROOMS_OF);
const DEVICES = Object.keys(DEVICE_PARTS) as DeviceCaps['by'][];
/** The page's hand of a moment of the Settings by its name, on the touch shape at the Text size as laid; `asked` keeps the names. */
const roomOf = (asked: string[] = []) => (moment: string): LayoutFile | null => {
  asked.push(moment);
  const found = ROOMS.find((of) => of.moment === moment && of.family === TOUCH && of.size === AS_LAID);
  return found === undefined ? null : structuredClone(found.file);
};
/** A moment of the Settings whose moment of each device is carried on the touch shape: the first by name. */
const GROUP = [...new Set(ROOMS.map((of) => of.moment))].sort().find((moment) => DEVICES.every((by) => roomOf()(deviceMoment(moment, by)) !== null))!;
const places = (elements: LayoutElement[]): [string, LayoutElement['box']][] => [...each(elements)].map((el) => [el.name, el.box]);
const drawnCaps = (elements: LayoutElement[], by: DeviceCaps['by']): LayoutElement[] => [...each(elements)].filter((el) => isCap(el) && el.hidden !== true && el.part!.startsWith(DEVICE_PARTS[by]));

describe('7. the files are read (the carried Settings on a touch shape)', () => {
  it('the moment of each device bears the device\'s caps, the moment itself none, and the device\'s moment lays an element of the moment in another box', () => {
    expect(GROUP, 'a moment with a moment of each device').toBeTypeOf('string');
    const own = roomOf()(GROUP)!;
    expect([...each(own.elements)].filter(isCap)).toEqual([]);
    for (const by of DEVICES) {
      const twin = roomOf()(deviceMoment(GROUP, by))!;
      expect(drawnCaps(twin.elements, by).length, by).toBeGreaterThan(NONE);
      const boxOf = new Map(places(twin.elements));
      expect(places(own.elements).some(([name, box]) => boxOf.has(name) && JSON.stringify(boxOf.get(name)) !== JSON.stringify(box)), by).toBe(true);
    }
  }, READS_FILES_MS);
});

describe('7b. the name of a device\'s moment', () => {
  it('every carried moment of a device is `deviceMoment` of a carried moment that is none: of a moment the build composed itself too, whose ending it bears once', () => {
    const moments = [...new Set(ROOMS.map((of) => of.moment))];
    const endOf = (by: DeviceCaps['by']): string => deviceMoment('', by);
    const own = moments.filter((moment) => !DEVICES.some((by) => moment.endsWith(endOf(by))));
    const lone: string[] = [];
    let twins = NONE;
    for (const by of DEVICES) for (const twin of moments.filter((moment) => moment.endsWith(endOf(by)))) {
      twins += 1;
      if (!own.some((moment) => deviceMoment(moment, by) === twin)) lone.push(twin);
    }
    expect(twins).toBeGreaterThan(NONE);
    expect(lone).toEqual([]);
  }, READS_FILES_MS);
});

describe('8. a keyboard or a controller last, on a moment whose moment of the device is carried', () => {
  it('`bound` with the moment\'s name lays the device\'s moment whole: every element, by name and box and all it bears, as that moment bound by itself', () => {
    for (const by of DEVICES) {
      const laid = bound(ROOMS_OF, roomOf()(GROUP)!, null, ui(said(by)), true, roomOf(), undefined, undefined, GROUP);
      const alone = bound(ROOMS_OF, roomOf()(deviceMoment(GROUP, by))!, null, ui(said(by)), true, roomOf(), undefined, undefined, deviceMoment(GROUP, by));
      expect(places(laid.elements), by).toEqual(places(alone.elements));
      expect(laid.elements, by).toEqual(alone.elements);
      expect(drawnCaps(laid.elements, by).length, by).toBeGreaterThan(NONE);
    }
  }, READS_FILES_MS);

  it('the letters are the app\'s word on the moment laid: a controller\'s Back bears the letters the app says of it', () => {
    const laid = bound(ROOMS_OF, roomOf()(GROUP)!, null, ui(said('pad', MARK)), true, roomOf(), undefined, undefined, GROUP);
    const kids = legendOf(laid.elements)?.children ?? [];
    expect(kids[kids.findIndex((kid) => kid.text_key === BACK) - 1]?.text).toBe(MARK);
  }, READS_FILES_MS);

  it('the file handed is not changed, and the file laid keeps the screen\'s own words of itself', () => {
    const [file, twin] = [roomOf()(GROUP)!, roomOf()(deviceMoment(GROUP, DEVICES[NONE]!))!];
    const before = structuredClone(file);
    const laid = bound(ROOMS_OF, file, null, ui(said(DEVICES[NONE]!)), true, () => twin, undefined, undefined, GROUP);
    expect(file).toEqual(before);
    expect({ ...laid, elements: [] }).toEqual({ ...before, elements: [] });
    expect(laid.elements).not.toBe(twin.elements);
  }, READS_FILES_MS);
});

/** `bound` with no name of a moment handed: the binder's work alone, as before the device was read. */
const unnamed = boundOf.bound as unknown as (screen: string, file: LayoutFile, state: null, ui: RunUi, live: boolean, sibling: (moment: string) => LayoutFile | null) => LayoutFile;

describe('9. a controller last, where no moment of the device is carried', () => {
  it('the computer\'s open map: every element in the box the binder leaves it, and the keys\' caps drawn as laid, as before the device was read', () => {
    const laid = bound(MAP, fileOf(OPEN, COMPUTER), null, ui(said('pad')), true, () => null, undefined, undefined, OPEN);
    const plain = unnamed(MAP, fileOf(OPEN, COMPUTER), null, ui(said('pad')), true, () => null);
    expect(places(laid.elements)).toEqual(places(plain.elements));
    expect(drawnCaps(plain.elements, 'keys').length).toBeGreaterThan(NONE);
    expect(drawnCaps(laid.elements, 'keys').map((cap) => cap.text)).toEqual(drawnCaps(plain.elements, 'keys').map((cap) => cap.text));
  }, READS_FILES_MS);
});

describe('10. a finger last, on a moment whose moments of the devices are carried', () => {
  it('the moment stands as bound with no name handed, and no moment is asked for by the caps', () => {
    const asked: string[] = [], plain: string[] = [];
    const laid = bound(ROOMS_OF, roomOf()(GROUP)!, null, ui(null), true, roomOf(asked), undefined, undefined, GROUP);
    const bare = unnamed(ROOMS_OF, roomOf()(GROUP)!, null, ui(null), true, roomOf(plain));
    expect(laid.elements).toEqual(bare.elements);
    expect(asked).toEqual(plain);
    expect(asked.filter((moment) => DEVICES.some((by) => moment === deviceMoment(GROUP, by)))).toEqual([]);
  }, READS_FILES_MS);
});
