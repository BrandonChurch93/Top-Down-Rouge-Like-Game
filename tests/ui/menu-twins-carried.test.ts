// THE FIVE MENUS ARE CARRIED WITH THE CAPS OF EACH DEVICE (the keeper's rows O3154 the World map, O3155 the
// Loadout, O3156 the Outfitter, O3157 the Stable, O3158 the Store; floor reader 2: the caps of a menu do not
// follow the device used last. The cap PIECES and the legend are the data builder's part of the cure, by the
// lead's pb73 of Dec 11, 2026; the binder is the third screens helper's, src/ui/device-caps.ts).
//
// WHAT HOLDS IT (read Dec 11, 2026):
//  - game-plan/LEAD-RULINGS.md LR402 (M25): "Key caps and controller caps show on menus whenever a keyboard or a
//    controller is the device last used, on every shape; with touch last used, none."
//  - game-plan/GAME-PLAN-settings.md l.254 and its table l.256 to l.266: each action's key and its button.
//  - The planning's modules of the five screens lay a moment for a device by the shape's own word
//    (research/round7/compose/dk/shapes.py, `using(device=...)`), and the planning composed each moment for one
//    device alone: the keyboard on the computer, none on the three touch shapes (but the one moment of a screen
//    it lays under a controller's focus).
//
// THE SHAPE (the third screens helper's mails of Dec 11, 2026, 12:08 PM and 2:07 PM MT): a moment per device,
// laid WHOLE by the planning's own module, `<moment>_keys_not_approved` and `<moment>_pad_not_approved`, the
// build's ending once; the keyboard's on the three touch families (the computer's own file is that already),
// the controller's on all four. The program lays a device's moment whole where one is carried, so a twin holds
// the whole screen at its moment's state: where the module makes room for the legend, the twin has that room.
// The Loadout is a screen of src/ui/layouts/CARRY.json, whose moments are carried on four families or counted
// missing: its keyboard's twin stands on the computer too.
//
// WHAT IS ASKED of the carry, and no more:
//   1. for every moment of the five screens the carry names, in every window (family and Text size) its own
//      file is carried in, the twin of each device is carried;
//   2. a twin holds caps of its device, each with its letters, and none of the other device;
//   3. BUT the windows the lay named aloud (`NO CAPS`): there the planning's module does not lay the moment
//      under a device (no room for the legend's row), the twin is the moment itself and holds no cap, and its
//      `notes` say so. They are counted here by screen; the day the module lays one, the count goes down here;
//   4. a twin stands at its moment's screen, shape and Text size, and no twin stands without its moment;
//   5. every twin stands in its list with the sum and the bytes of the copy and is named not approved.
// NOT asked: that the app shows a twin (the binder's; floor reader 2's tests/app/menu-caps-follow-the-device.test.ts
// asks it); which letters a cap holds (the planning's module's; no letter of a cap is typed here).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import manifest from '../../src/ui/layouts/MANIFEST.json';
import outfitter from '../../src/ui/carry/outfitter.json';
import stable from '../../src/ui/carry/stable.json';
import store from '../../src/ui/carry/store.json';
import worldMap from '../../src/ui/carry/world_map.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 120_000;
const COPIES = 'src/ui/layouts';
const END = '_not_approved';
/** The two devices LR402 names: the word of the twin's name and the head of the kit's parts of its caps. */
const DEVICES = [{ device: 'keys', head: 'key.', other: 'cap.' }, { device: 'pad', head: 'cap.', other: 'key.' }] as const;
/** The family with no touch: its own file is the keyboard's already. */
const NO_TOUCH = 'computer';
/** What the lay writes in the `notes` of a window it could not lay under a device (pipeline/compose/device_twins.py). */
const NO_CAPS = 'NO CAPS on this form';

type Element = { part?: unknown; text?: unknown; [key: string]: unknown };
type Layout = { screen_id?: unknown; shape?: unknown; text_scale?: unknown; notes?: unknown; elements?: unknown };
type Sum = { sha256: string; bytes: number; notApproved?: true };
type Listed = { moments: string[]; build?: { moments: string[] }; files: Record<string, Sum | undefined> };
const shared = carry as unknown as { families: string[]; textSizes: number[]; screens: Record<string, string[]>; build: Record<string, string[]> };
const sums = (manifest as unknown as { files: Record<string, Sum | undefined> }).files;
/** A screen of CARRY.json as a screen of src/ui/carry/ is listed: its two lists of moments, its files by name. */
const ofShared = (screen: string): Listed => ({
  moments: shared.screens[screen] ?? [], build: { moments: shared.build[screen] ?? [] },
  files: Object.fromEntries(Object.entries(sums).filter(([name]) => name.startsWith(`${screen}/`)).map(([name, sum]) => [name.slice(screen.length + 1), sum])),
});
/**
 * The five screens, each with its row, its list, whether the keyboard's twin stands on the computer too, and the
 * count of twin files of a device that hold NO CAPS (clause 3), MEASURED Dec 11, 2026 from the lay's own lines:
 *  - the Stable, none (a first lay on a seat that held 4 of the kit's 208 pictures named 8 a device, the four
 *    moments with the cloth's stepper on the sideways phone at 125% and 150%: the composer's wider band of a
 *    frame it cannot read, not the plan; pipeline/compose/README.md, "How a sparse seat lays");
 *  - the Store, 3 a device: the build's `new_badge_item_short_gold`, `weapons_found_none_item_short_gold` and
 *    `weapons_item_short_gold` on the sideways phone at 150%: "the preview's frame does not hold its preview,
 *    its name and its action by any step of its give-way order".
 */
const SCREENS: readonly { row: string; screen: string; list: Listed; whole: boolean; noCaps: number }[] = [
  { row: 'O3154', screen: 'world_map', list: worldMap as unknown as Listed, whole: false, noCaps: 0 },
  { row: 'O3155', screen: 'loadout', list: ofShared('loadout'), whole: true, noCaps: 0 },
  { row: 'O3156', screen: 'outfitter', list: outfitter as unknown as Listed, whole: false, noCaps: 0 },
  { row: 'O3157', screen: 'stable', list: stable as unknown as Listed, whole: false, noCaps: 0 },
  { row: 'O3158', screen: 'store', list: store as unknown as Listed, whole: false, noCaps: 3 },
];
const tag = (size: number): string => (size === shared.textSizes[0] ? '' : `_t${size}`);
const places = shared.families.flatMap((family) => shared.textSizes.map((size) => ({ family, size })));
const fileOf = (moment: string, family: string, size: number): string => `${moment}_${family}${tag(size)}.json`;
const twinOf = (moment: string, device: string): string => `${moment.endsWith(END) ? moment.slice(0, -END.length) : moment}_${device}${END}`;
const isTwin = (moment: string): boolean => DEVICES.some(({ device }) => moment.endsWith(`_${device}${END}`));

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
const layoutOf = (name: string): Layout => JSON.parse(read(name)!.toString('utf8')) as Layout;
/** The caps of a device in a layout: each cap's part with its letters. */
const caps = (layout: Layout, head: string): string[] => [...each(layout.elements)]
  .filter((el) => typeof el.part === 'string' && el.part.startsWith(head))
  .map((el) => `${el.part as string} ${typeof el.text === 'string' ? el.text : ''}`).sort();

describe.each(SCREENS.flatMap((s) => DEVICES.map((d) => ({ ...s, ...d }))))('$screen is carried with the caps of $device (row $row, the cap pieces)', ({ screen, list, whole, noCaps, device, head, other }) => {
  const all = [...list.moments, ...(list.build?.moments ?? [])];
  const bases = all.filter((moment) => !isTwin(moment));
  const twins = all.filter((moment) => moment.endsWith(`_${device}${END}`));
  /** The windows a moment's own file is carried in that the device's twin is owed in. */
  const owed = (moment: string): { family: string; size: number }[] => places
    .filter(({ family, size }) => list.files[fileOf(moment, family, size)] !== undefined && (whole || device !== 'keys' || family !== NO_TOUCH));

  it('every moment the carry names has its twin in every window its own file is carried in', () => {
    expect(bases.length, `${screen}: the moments the carry names`).toBeGreaterThan(0);
    const lacking: string[] = [];
    let count = 0;
    for (const moment of bases) for (const { family, size } of owed(moment)) {
      count += 1;
      const twin = fileOf(twinOf(moment, device), family, size);
      if (list.files[twin] === undefined || read(`${screen}/${twin}`) === undefined) lacking.push(twin);
    }
    expect(count, `${screen}: windows owed a twin`).toBeGreaterThan(0);
    expect(lacking, `${screen}: twins of ${device} not carried`).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('a twin holds caps of its device, each with its letters, and none of the other; the windows named NO CAPS hold none and say so', () => {
    const wrong: string[] = [];
    let bare = 0;
    for (const file of Object.keys(list.files).filter((name) => name.includes(`_${device}${END}_`))) {
      const layout = layoutOf(`${screen}/${file}`);
      const [mine, theirs] = [caps(layout, head), caps(layout, other)];
      const says = Array.isArray(layout.notes) && layout.notes.some((note) => typeof note === 'string' && note.includes(NO_CAPS));
      if (says) {
        bare += 1;
        if (mine.length + theirs.length !== 0) wrong.push(`${file}: says ${NO_CAPS} and holds ${mine.length + theirs.length} cap(s)`);
        continue;
      }
      if (mine.length === 0) wrong.push(`${file}: no cap of ${device}`);
      if (theirs.length !== 0) wrong.push(`${file}: ${theirs.length} cap(s) of the other device`);
      for (const cap of mine) if (cap.trimEnd().split(' ').length < 2) wrong.push(`${file}: a cap without letters, ${cap}`);
    }
    expect(wrong, `${screen}, ${device}`).toEqual([]);
    expect(bare, `${screen}, ${device}: windows that hold no caps`).toBe(noCaps);
  }, READS_CARRIED_FILES_MS);

  it('a twin stands at its moment\'s screen, shape and Text size, and none stands without its moment', () => {
    expect(twins.length, `${screen}: twins of ${device} the carry names`).toBeGreaterThan(0);
    const wrong: string[] = [];
    for (const twin of twins) {
      const mine = bases.filter((moment) => twinOf(moment, device) === twin);
      if (mine.length === 0) { wrong.push(`${twin}: no moment beside it`); continue; }
      for (const { family, size } of places) {
        const file = fileOf(twin, family, size);
        if (list.files[file] === undefined) continue;
        const own = mine.map((moment) => fileOf(moment, family, size)).find((name) => list.files[name] !== undefined);
        if (own === undefined) { wrong.push(`${file}: its moment is not carried in this window`); continue; }
        const [a, b] = [layoutOf(`${screen}/${file}`), layoutOf(`${screen}/${own}`)];
        if (a.screen_id !== b.screen_id || JSON.stringify(a.shape) !== JSON.stringify(b.shape) || a.text_scale !== b.text_scale) wrong.push(`${file}: not at the screen, shape and Text size of ${own}`);
      }
    }
    expect(wrong, `${screen}, ${device}`).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('every file of a twin stands in its list with the sum of the copy, named not approved', () => {
    const files = Object.keys(list.files).filter((name) => name.includes(`_${device}${END}_`));
    expect(files.length, `${screen}: files of twins of ${device}`).toBeGreaterThan(0);
    for (const file of files) {
      const [bytes, sum] = [read(`${screen}/${file}`), list.files[file]];
      expect(bytes, `${screen}/${file}: the copy`).toBeDefined();
      expect(sum!.bytes, file).toBe(bytes!.length);
      expect(sum!.sha256, file).toBe(createHash('sha256').update(bytes!).digest('hex'));
      expect(sum!.notApproved, file).toBe(true);
    }
  }, READS_CARRIED_FILES_MS);
});
