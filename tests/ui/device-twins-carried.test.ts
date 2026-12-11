// THE HAND, SETTINGS AND THE CHEST ARE CARRIED WITH THE CAPS OF EACH DEVICE (the keeper's row O3150, fault 47 of floor
// reader 7; the cap PIECES are the data builder's part of its cure, by the lead's pb72 (2) of Dec 11, 2026,
// 10:27 AM MT; the binders are the third screens helper's).
//
// WHAT HOLDS IT (read Dec 11, 2026):
//  - game-plan/LEAD-RULINGS.md l.525, LR402 (M25): "Key caps and controller caps show on menus whenever a
//    keyboard or a controller is the device last used, on every shape; with touch last used, none."
//  - The planning's modules lay a hand and a group of Settings for a device by one word of the moment's state
//    (research/round7/compose/screens/level_up.py, _shape; settings.py, build), and the planning composed each
//    moment for one device alone: touch on the three touch shapes, the keyboard on the computer.
//
// WHAT WAS FOUND (MEASURED Dec 11, 2026 on 157b7fa4, files = moment x family x Text size):
//  - the hand, 8 moments, 96 files: the computer 24 of 24 with the keyboard's caps and 0 with the controller's;
//    the three touch families 0 of 72 with a cap of either;
//  - Settings on the three touch families: 0 files with the keyboard's caps; the controller's in four moments of
//    Display alone;
//  - the chest, 13 moments, 156 files: 0 with a cap of either device on any family (the planning's module lays
//    its buttons under no device).
//
// THE SHAPE (told to the third screens helper 10:33 AM MT, taken by him 10:38 AM MT): a moment per device, laid
// whole by the planning's own module, `<moment>_keys_not_approved` and `<moment>_pad_not_approved`
// (pipeline/compose/moments/level_up.py, settings.py), the caps under the planning's names.
//
// WHAT IS ASKED of the carry, and no more:
//   1. THE HAND: for every hand the carry names, on every family at every Text size, the twin of each device is
//      carried: it holds caps of that device, each with its letters, and none of the other device; and its tools
//      stand where the hand's own stand (a binder that takes a tool whole from the twin moves nothing).
//   2. SETTINGS, the three touch families: for every moment the carry holds on a touch family at a Text size,
//      each device's caps stand in that moment's own file or in its twin of that device, at least three (the two
//      tab caps and Back), each with its letters, and the twin holds none of the other device.
//   3. THE CHEST (the lead's ruling of Dec 11, 2026, 12:41 PM MT: a button holds ONE cap, the first key the plan's
//      row names for the act; pipeline/compose/moments/chest.py): for every moment the carry names, on every
//      family at every Text size, the twin of each device is carried. Every button that holds a cap in the
//      controller's twin holds one in the keyboard's, but those named in CHEST_NO_CAP below, which hold none
//      (the planning's plate does not hold the keyboard's cap). A cap is of the twin's device, with its
//      letters, one to a button, a child of the button inside its plate, in the room the button's `pad` keeps;
//      no cap stands outside a button; and NOTHING BUT A BUTTON'S INSIDE DIFFERS from the moment's own file
//      (the second screens helper's ask: his binder takes a button's caps, its `pad` and its word by the
//      button's name and follows nothing else): with the caps, `pad`, `size`, `icon`, `icon_h` and `focus` of
//      the buttons and the file's `screen` and `notes` set aside, the twin is the moment's file.
//   4. every twin stands in its list with the sum and the bytes of the copy and is named not approved.
// NOT asked: that the app shows a twin (the binders'); Settings on the computer (its key legend stands at one box
// in every moment of a size, MEASURED by the third screens helper on main's files: the planning's
// `focus_group_tab` gives the controller's legend for all); a wider plate where the chest's does not hold the
// keyboard's cap (the plate is the planning's).
// THOSE NAMED AS NOT LAID (NO_TWIN below), with the reason of each. No letter of a cap is typed here.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import manifest from '../../src/ui/layouts/MANIFEST.json';
import settings from '../../src/ui/carry/settings.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 120_000;
const COPIES = 'src/ui/layouts';
const END = '_not_approved';
/**
 * The two devices LR402 names: the word of the twin's name (the composer's word of the device) and the head of
 * the kit's parts of its caps (`key.square`, `key.wide`; `cap.round`, `cap.bumper`).
 */
const DEVICES = [{ device: 'keys', head: 'key.', other: 'cap.' }, { device: 'pad', head: 'cap.', other: 'key.' }] as const;
/** The family with no touch (src/ui/layouts/CARRY.json names the four; the planning's module: the computer has no touch, LR-K4 (1)). */
const NO_TOUCH = 'computer';
/**
 * Settings' moments with no twin, each with its reason.
 *  - controls_touch_only: its state is touch alone attached; neither device can have been used last.
 *  - group_controls_touch: it holds no REMAP KEYS, the row "Shown while a keyboard is attached (or a controller,
 *    while the controller list of Section 4 stays)" (game-plan/GAME-PLAN-settings.md l.55): with a device used
 *    last the group is shown in a form that holds the row (group_controls_computer, or the build's
 *    group_controls_touch_remap_not_approved), each with its twins.
 *  - save_read_only on the upright phone: at 150% the planning's module does not lay it with the key legend
 *    ("a fact row's value "Dusk Knight is open in another tab" has a word wider than its 132 pt at text size
 *    1.5"), and a moment is carried at every Text size of a family or at none (tests/ui/carry.test.ts); OWED to
 *    the planning's module, named to the lead with the carry.
 *  - save_no_run_read_only_not_approved on the upright phone (a Save form of the row O2812, joined Dec 11, 2026):
 *    the same word of the module at 150%.
 *  - save_cannot_save_export_done_not_approved and save_no_run_cannot_save_export_done_not_approved on the
 *    sideways phone: the build() of pipeline/compose/moments/settings.py (section 3) lays a form with Export's
 *    tip where the page stands after the press, and with the legend at the foot it finds "no place of the list
 *    at which Export is whole in view and the tip lies on it alone". A twin of a form with the tip comes out of
 *    that build() or is not laid (the second screens helper's word of Dec 11, 2026, 12:20 PM MT).
 */
const NO_TWIN: readonly { moment: string; family?: string; size?: number }[] = [
  { moment: 'controls_touch_only' },
  { moment: 'group_controls_touch' },
  { moment: 'save_read_only', family: 'upright_phone' },
  { moment: 'save_no_run_read_only_not_approved', family: 'upright_phone' },
  { moment: 'save_cannot_save_export_done_not_approved', family: 'sideways_phone' },
  { moment: 'save_no_run_cannot_save_export_done_not_approved', family: 'sideways_phone' },
];

/** THE CHEST'S BUTTONS THAT HOLD NO CAP UNDER A KEYBOARD, in 53 of its 156 files (under a controller: none).
 *  MEASURED Dec 11, 2026 by the lay (pipeline/compose/lay.py chest says each, `NO CAP`): the planning's plate
 *  does not hold its word at any step of its ladder beside the keyboard's cap (a word on the kit's wide key),
 *  and the plate is not widened here; the button stands as the planning laid it. A button is named by the key
 *  of its word. Named to the lead as one point (what a player with a keyboard sees there). */
const CHEST_REVEAL = ['chest_lands', 'chest_open', 'chest_burst', 'chest_lock_in', 'chest_peak_one', 'chest_peak_three', 'chest_peak_five'];
const CHEST_SUMMARY = ['chest_summary_one', 'chest_summary_redraw_1', 'chest_summary_redraw_0'];
const CHEST_NO_CAP: readonly { button: string; moments: string[]; family: string; sizes: number[] }[] = [
  { button: 'run.chest.skip', moments: CHEST_REVEAL, family: 'computer', sizes: [100, 125, 150] },
  { button: 'run.chest.collect', moments: CHEST_SUMMARY, family: 'computer', sizes: [125, 150] },
  { button: 'run.chest.collect', moments: CHEST_SUMMARY, family: 'ipad', sizes: [100, 125, 150] },
  { button: 'run.chest.collect', moments: CHEST_SUMMARY, family: 'upright_phone', sizes: [100, 125, 150] },
  { button: 'run.chest.collect', moments: CHEST_SUMMARY, family: 'sideways_phone', sizes: [100, 150] },
  { button: 'run.chest.collect', moments: ['chest_summary_no_redraw', 'chest_overflow'], family: 'sideways_phone', sizes: [150] },
];

type Element = { part?: unknown; text?: unknown; name?: unknown; box?: unknown; [key: string]: unknown };
type Sum = { sha256: string; bytes: number; notApproved?: true };
const list = carry as unknown as { families: string[]; textSizes: number[]; screens: Record<string, string[]>; build: Record<string, string[]> };
const sums = (manifest as unknown as { files: Record<string, Sum | undefined> }).files;
const settingsList = settings as unknown as { moments: string[]; build?: { moments: string[] }; files: Record<string, Sum | undefined> };
const tag = (size: number): string => (size === list.textSizes[0] ? '' : `_t${size}`);
const places = list.families.flatMap((family) => list.textSizes.map((size) => ({ family, size })));
const touchPlaces = places.filter(({ family }) => family !== NO_TOUCH);

function* each(elements: unknown): Generator<Element> {
  for (const element of Array.isArray(elements) ? elements : []) {
    if (element === null || typeof element !== 'object') continue;
    yield element as Element;
    for (const value of Object.values(element as Element)) if (Array.isArray(value)) yield* each(value);
  }
}
const read = (name: string): Buffer | undefined => {
  try { return readFileSync(new URL(`../../${COPIES}/${name}`, import.meta.url)); } catch { return undefined; }
};
const elementsOf = (name: string): Element[] => {
  const bytes = read(name);
  return bytes === undefined ? [] : [...each((JSON.parse(bytes.toString('utf8')) as { elements?: unknown }).elements)];
};
/** The caps of a device in a carried file: each cap's part with its letters; none where the file is not carried. */
const caps = (name: string, head: string): string[] => elementsOf(name)
  .filter((el) => typeof el.part === 'string' && el.part.startsWith(head))
  .map((el) => `${el.part as string} ${typeof el.text === 'string' ? el.text : ''}`).sort();
const twinOf = (moment: string, device: string): string => `${moment.endsWith(END) ? moment.slice(0, -END.length) : moment}_${device}${END}`;
const isTwin = (moment: string): boolean => DEVICES.some(({ device }) => moment.endsWith(`_${device}${END}`));
const summed = (name: string, sum: Sum | undefined): void => {
  const bytes = read(name);
  expect(bytes, `${name}: the copy`).toBeDefined();
  expect(sum, `${name} in its list`).toBeDefined();
  expect(sum!.bytes, name).toBe(bytes!.length);
  expect(sum!.sha256, name).toBe(createHash('sha256').update(bytes!).digest('hex'));
  expect(sum!.notApproved, name).toBe(true);
};

describe.each(DEVICES)('the hand is carried with the caps of $device on every family (row O3150, the cap pieces)', ({ device, head, other }) => {
  const SCREEN = 'level_up';
  const hands = list.screens[SCREEN] ?? [];
  const nameOf = (moment: string, family: string, size: number): string => `${SCREEN}/${moment}_${family}${tag(size)}.json`;
  /** The four tools of a file with their boxes: the elements named `tool <tool>`. */
  const tools = (name: string): string[] => elementsOf(name)
    .filter((el) => typeof el.name === 'string' && /^tool [a-z]+$/.test(el.name)).map((el) => `${el.name as string} ${JSON.stringify(el.box)}`).sort();

  it('the carry names the hands and the twin of each among the build\'s own moments', () => {
    expect(hands.length).toBeGreaterThan(0);
    for (const hand of hands) expect(list.build[SCREEN] ?? [], twinOf(hand, device)).toContain(twinOf(hand, device));
  }, READS_CARRIED_FILES_MS);

  it.each(places)('$family at $size%: every hand\'s twin holds the device\'s caps, each with its letters, and none of the other device', ({ family, size }) => {
    for (const hand of hands) {
      const name = nameOf(twinOf(hand, device), family, size);
      const held = caps(name, head);
      expect(held.length, `${name}: the caps`).toBeGreaterThanOrEqual(4);          // the four tools; the keyboard's also on the cards
      expect(held.filter((cap) => cap.endsWith(' ')), `${name}: a cap with no letters`).toEqual([]);
      expect(caps(name, other), `${name}: caps of the other device`).toEqual([]);
    }
  }, READS_CARRIED_FILES_MS);

  it.each(places)('$family at $size%: the tools of every hand\'s twin stand at one box, the four of them', ({ family, size }) => {
    const first = tools(nameOf(twinOf(hands[0]!, device), family, size));
    expect(first.length).toBe(4);
    for (const hand of hands) expect(tools(nameOf(twinOf(hand, device), family, size)), nameOf(twinOf(hand, device), family, size)).toEqual(first);
  }, READS_CARRIED_FILES_MS);

  it('every file of a twin stands in the manifest with the sum of the copy, named not approved', () => {
    for (const hand of hands) for (const { family, size } of places) {
      const name = nameOf(twinOf(hand, device), family, size);
      summed(name, sums[name]);
    }
  }, READS_CARRIED_FILES_MS);
});

describe.each(DEVICES)('Settings is carried with the caps of $device on the touch families (row O3150, the cap pieces)', ({ device, head, other }) => {
  const SCREEN = 'settings';
  const fileOf = (moment: string, family: string, size: number): string => `${moment}_${family}${tag(size)}.json`;
  const bases = [...settingsList.moments, ...(settingsList.build?.moments ?? [])].filter((moment) => !isTwin(moment));
  const noTwin = (moment: string, family: string, size: number): boolean => NO_TWIN.some((n) => n.moment === moment
    && (n.family === undefined || n.family === family) && (n.size === undefined || n.size === size));

  it('the list names Settings\' moments, and twins among the build\'s own', () => {
    expect(bases.length).toBeGreaterThan(0);
    expect((settingsList.build?.moments ?? []).filter((moment) => moment.endsWith(`_${device}${END}`)).length).toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);

  it.each(touchPlaces)('$family at $size%: each carried moment holds the device\'s caps itself or its twin does', ({ family, size }) => {
    let asked = 0;
    for (const moment of bases) {
      const own = fileOf(moment, family, size);
      if (settingsList.files[own] === undefined || noTwin(moment, family, size)) continue;
      asked += 1;
      const twin = fileOf(twinOf(moment, device), family, size);
      const inOwn = caps(`${SCREEN}/${own}`, head);
      const held = inOwn.length > 0 ? inOwn : caps(`${SCREEN}/${twin}`, head);
      expect(held.length, `${own}: the caps of ${device} in it or in ${twin}`).toBeGreaterThanOrEqual(3);
      expect(held.filter((cap) => cap.endsWith(' ')), `${own}: a cap with no letters`).toEqual([]);
      if (inOwn.length === 0) expect(caps(`${SCREEN}/${twin}`, other), `${twin}: caps of the other device`).toEqual([]);
    }
    expect(asked).toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);

  it('a moment named as having no twin has none (the day one is laid, its line of NO_TWIN goes)', () => {
    for (const n of NO_TWIN) for (const { family, size } of touchPlaces) {
      if ((n.family !== undefined && n.family !== family) || (n.size !== undefined && n.size !== size)) continue;
      expect(settingsList.files[fileOf(twinOf(n.moment, device), family, size)], fileOf(twinOf(n.moment, device), family, size)).toBeUndefined();
    }
  }, READS_CARRIED_FILES_MS);

  it('every file of a twin stands in the list with the sum of the copy, named not approved', () => {
    const twins = Object.keys(settingsList.files).filter((file) => file.includes(`_${device}${END}_`));
    expect(twins.length).toBeGreaterThan(0);
    for (const file of twins) summed(`${SCREEN}/${file}`, settingsList.files[file]);
  }, READS_CARRIED_FILES_MS);
});

describe('the chest is carried with one cap a button under each device (row O3150, the cap pieces)', () => {
  const SCREEN = 'chest';
  const moments = list.screens[SCREEN] ?? [];
  const nameOf = (moment: string, family: string, size: number): string => `${SCREEN}/${moment}_${family}${tag(size)}.json`;
  const forms = moments.flatMap((moment) => places.map(({ family, size }) => ({ moment, family, size })));
  const noCap = (button: unknown, moment: string, family: string, size: number): boolean =>
    CHEST_NO_CAP.some((n) => n.button === button && n.family === family && n.sizes.includes(size) && n.moments.includes(moment));
  const isButton = (el: Element): boolean => typeof el.part === 'string' && el.part.startsWith('button');
  const isCap = (el: unknown): boolean => {
    const part = (el as Element | null)?.part;
    return typeof part === 'string' && DEVICES.some(({ head }) => part.startsWith(head));
  };
  const capsOf = (button: Element): Element[] => (Array.isArray(button.children) ? (button.children as Element[]) : []).filter(isCap);
  const boxOf = (el: Element): number[] => (Array.isArray(el.box) ? (el.box as number[]) : []);
  /** A file with what a button's inside may differ by set aside: the caps a button holds, its `pad`, `size`,
   *  `icon`, `icon_h` and `focus`; and the file's own `screen` and `notes`. */
  const bare = (name: string): unknown => {
    const bytes = read(name);
    if (bytes === undefined) return undefined;
    const strip = (value: unknown): unknown => {
      if (Array.isArray(value)) return value.map(strip);
      if (value === null || typeof value !== 'object') return value;
      const el = value as Element;
      const out: Record<string, unknown> = {};
      for (const [key, held] of Object.entries(el)) {
        if (isButton(el) && ['pad', 'size', 'icon', 'icon_h', 'focus'].includes(key)) continue;
        if (isButton(el) && key === 'children' && Array.isArray(held)) {
          const kept = held.filter((child) => !isCap(child)).map(strip);
          if (kept.length > 0) out[key] = kept;
          continue;
        }
        out[key] = strip(held);
      }
      return out;
    };
    const { screen: _screen, notes: _notes, ...rest } = JSON.parse(bytes.toString('utf8')) as Record<string, unknown>;
    return strip(rest);
  };

  it('the carry names the chest\'s moments and the two twins of each among the build\'s own moments', () => {
    expect(moments.length).toBe(CHEST_REVEAL.length + 6);
    for (const moment of moments) for (const { device } of DEVICES) expect(list.build[SCREEN] ?? [], twinOf(moment, device)).toContain(twinOf(moment, device));
    for (const n of CHEST_NO_CAP) for (const moment of n.moments) expect(moments, moment).toContain(moment);
  }, READS_CARRIED_FILES_MS);

  it.each(DEVICES)('$device: every twin holds the device\'s caps alone, each with its letters, one to a button inside its plate and in the room its pad keeps', ({ device, head, other }) => {
    for (const { moment, family, size } of forms) {
      const twin = nameOf(twinOf(moment, device), family, size);
      expect(read(twin), `${twin}: the copy`).toBeDefined();
      const held = caps(twin, head);
      expect(held.filter((cap) => cap.endsWith(' ')), `${twin}: a cap with no letters`).toEqual([]);
      expect(caps(twin, other), `${twin}: caps of the other device`).toEqual([]);
      let inButtons = 0;
      for (const button of elementsOf(twin).filter(isButton)) {
        const mine = capsOf(button);
        if (mine.length === 0) continue;
        expect(mine.length, `${twin}: ${String(button.name)} holds one cap`).toBe(1);
        inButtons += 1;
        const [x, y, w, h] = boxOf(mine[0]!);
        const [, , bw, bh] = boxOf(button);
        expect([x, y, w, h, bw, bh].every((v) => typeof v === 'number'), `${twin}: ${String(mine[0]!.name)}`).toBe(true);
        expect(x! >= 0 && y! >= 0 && x! + w! <= bw! && y! + h! <= bh!, `${twin}: ${String(mine[0]!.name)} inside ${String(button.name)}`).toBe(true);
        // The room the button's `pad` keeps at its trailing end holds the cap whole: the word never runs under it.
        const pad = button.pad as number[] | undefined;
        expect(Array.isArray(pad) && pad.length === 2 && pad[1]! >= bw! - x!, `${twin}: ${String(button.name)} keeps the cap's room`).toBe(true);
      }
      expect(inButtons, `${twin}: no cap stands outside a button`).toBe(held.length);
    }
  }, READS_CARRIED_FILES_MS);

  it('the controller\'s twin holds a cap in every form, and the keyboard\'s on the same buttons but the named ones, which hold none', () => {
    let without = 0;
    const files = new Set<string>();
    for (const { moment, family, size } of forms) {
      const pad = elementsOf(nameOf(twinOf(moment, 'pad'), family, size)).filter(isButton);
      const keys = elementsOf(nameOf(twinOf(moment, 'keys'), family, size)).filter(isButton);
      const capped = pad.filter((button) => capsOf(button).length > 0);
      expect(capped.length, `${nameOf(twinOf(moment, 'pad'), family, size)}: the buttons with a cap`).toBeGreaterThanOrEqual(1);
      expect(keys.map((button) => button.name), nameOf(twinOf(moment, 'keys'), family, size)).toEqual(pad.map((button) => button.name));
      for (const button of keys) {
        const wanted = capped.some((other) => other.name === button.name) && !noCap(button.text_key, moment, family, size);
        expect(capsOf(button).length, `${nameOf(twinOf(moment, 'keys'), family, size)}: ${String(button.name)}`).toBe(wanted ? 1 : 0);
        if (capped.some((other) => other.name === button.name) && !wanted) { without += 1; files.add(nameOf(twinOf(moment, 'keys'), family, size)); }
      }
    }
    expect([without, files.size]).toEqual([53, 53]);
  }, READS_CARRIED_FILES_MS);

  it.each(DEVICES)('$device: nothing but a button\'s inside differs from the moment\'s own file', ({ device }) => {
    for (const { moment, family, size } of forms) {
      const twin = nameOf(twinOf(moment, device), family, size);
      const mine = bare(twin);
      expect(mine, twin).toBeDefined();
      expect(mine, `${twin} against ${nameOf(moment, family, size)}`).toEqual(bare(nameOf(moment, family, size)));
    }
  }, READS_CARRIED_FILES_MS);

  it.each(DEVICES)('$device: every file of a twin stands in the manifest with the sum of the copy, named not approved', ({ device }) => {
    for (const { moment, family, size } of forms) summed(nameOf(twinOf(moment, device), family, size), sums[nameOf(twinOf(moment, device), family, size)]);
  }, READS_CARRIED_FILES_MS);
});
