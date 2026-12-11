// THE SCREENS OF ROW O3170 AND THE PAUSE ARE CARRIED WITH THE CAPS OF EACH DEVICE (the keeper's row O3170, floor
// reader 8: the caps of the Credits, Delete save, Import save, Mount won, the ending and Remap keys' own legend do
// not follow the device used last; row O3150, floor reader 7: nor do the Pause's on the computer under a
// controller. The cap PIECES and the legend are the data builder's part of the cure, by the lead's pb72 (2) and
// pb73 of Dec 11, 2026; the binder is the third screens helper's, src/ui/device-caps.ts).
//
// WHAT HOLDS IT (read Dec 11, 2026): game-plan/LEAD-RULINGS.md LR402 (M25), "Key caps and controller caps show on
// menus whenever a keyboard or a controller is the device last used, on every shape; with touch last used, none";
// game-plan/GAME-PLAN-settings.md l.254 and its table l.256 to l.266.
//
// THE SHAPE is that of tests/ui/menu-twins-carried.test.ts (rows O3154 to O3158), which this file follows clause
// by clause: a moment per device, laid WHOLE by the planning's own module, `<moment>_keys_not_approved` and
// `<moment>_pad_not_approved`, the build's ending once; the keyboard's on the three touch families, the
// controller's on all four; on a screen of src/ui/layouts/CARRY.json (the Pause) the keyboard's on the computer too.
//
// WHICH MOMENTS (the third screens helper's list of Dec 11, 2026, 2:07 PM MT, from floor reader 8's
// tests/app/caps-follow-the-device-doors-and-ending.test.ts and floor reader 7's
// tests/app/legend-caps-follow-the-device.test.ts, neither on main):
//  - every moment the carry names of the Credits, Mount won, the ending, Delete save and Import save;
//  - of Remap keys, `list` alone. Its other moments are not twinned: the planning and the build lay the screen
//    under each device by moments of their own there (`controller_caps`, `capture_pad`, `key_caps` and theirs),
//    and one of them, `capture_pad_not_approved`, bears the very name a controller's twin of `capture` would;
//  - of the Pause, `pause_build` and `pause_stats`. Its other two moments ARE the planning's moments of a device
//    (`pause_key_caps`, `pause_focus_tab`; tests/ui/pause-caps-carried.test.ts holds them).
// The moments of the last two are typed below, as the helper named them; every other name is the carry's own.
//
// WHAT IS ASKED of the carry, and no more:
//   1. for every such moment, in every window (family and Text size) its own file is carried in, the twin of
//      each device is carried;
//   2. a twin holds caps of its device, each with its letters, and none of the other device; no twin of these
//      screens is laid without caps (MEASURED Dec 11, 2026: the lay named none `NO CAPS`);
//   3. a twin stands at its moment's screen, shape and Text size;
//   4. every twin stands in its list with the sum and the bytes of the copy and is named not approved.
// NOT asked: that the app shows a twin (the binder's; the two floor readers' files ask it); which letters a cap
// holds (the planning's module's; no letter of a cap is typed here).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import manifest from '../../src/ui/layouts/MANIFEST.json';
import campaignEnding from '../../src/ui/carry/campaign_ending.json';
import credits from '../../src/ui/carry/credits.json';
import deleteSave from '../../src/ui/carry/delete_save.json';
import importSave from '../../src/ui/carry/import_save.json';
import mountWon from '../../src/ui/carry/mount_won.json';
import remapKeys from '../../src/ui/carry/remap_keys.json';

/** Reading every carried twin of a screen and parsing it takes longer than the default limit on a loaded seat. */
const READS_CARRIED_FILES_MS = 120_000;
const COPIES = 'src/ui/layouts';
const END = '_not_approved';
/** The two devices: the name in a twin's id, the head of its caps' parts, and the head of the other's. */
const DEVICES = [{ device: 'keys', head: 'key.', other: 'cap.' }, { device: 'pad', head: 'cap.', other: 'key.' }] as const;
/** The family with no touch: its own file holds the keyboard's caps already. */
const NO_TOUCH = 'computer';
/** What the notes of a twin laid without caps would say (pipeline/compose/device_twins.py). */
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
 * The screens, each with its row, its list, whether the keyboard's twin stands on the computer too, and the moments
 * twinned where they are not every moment the carry names (the third screens helper's list). `told`: what the name
 * of a cap holds that is no prompt and is not read. The slots of Remap keys' list bear the keys the list TELLS,
 * under either device (MEASURED: 34 in `list` under a controller), as floor reader 8's file leaves them unread.
 */
const SCREENS: readonly { row: string; screen: string; list: Listed; whole: boolean; of?: readonly string[]; told?: string }[] = [
  { row: 'O3170', screen: 'credits', list: credits as unknown as Listed, whole: false },
  { row: 'O3170', screen: 'mount_won', list: mountWon as unknown as Listed, whole: false },
  { row: 'O3170', screen: 'campaign_ending', list: campaignEnding as unknown as Listed, whole: false },
  { row: 'O3170', screen: 'delete_save', list: deleteSave as unknown as Listed, whole: false },
  { row: 'O3170', screen: 'import_save', list: importSave as unknown as Listed, whole: false },
  { row: 'O3170', screen: 'remap_keys', list: remapKeys as unknown as Listed, whole: false, of: ['list'], told: ' slot ' },
  { row: 'O3150', screen: 'pause', list: ofShared('pause'), whole: true, of: ['pause_build', 'pause_stats'] },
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
/** The caps of a device in a layout: each cap's part with its letters; none whose name holds `told`. */
const caps = (layout: Layout, head: string, told?: string): string[] => [...each(layout.elements)]
  .filter((el) => typeof el.part === 'string' && el.part.startsWith(head) && !(told !== undefined && typeof el.name === 'string' && el.name.includes(told)))
  .map((el) => `${el.part as string} ${typeof el.text === 'string' ? el.text : ''}`).sort();

describe.each(SCREENS.flatMap((s) => DEVICES.map((d) => ({ ...s, ...d }))))('$screen is carried with the caps of $device (row $row, the cap pieces)', ({ screen, list, whole, of, told, device, head, other }) => {
  const all = [...list.moments, ...(list.build?.moments ?? [])];
  const bases = of ?? all.filter((moment) => !isTwin(moment));
  /** The windows a moment's own file is carried in that the device's twin is owed in. */
  const owed = (moment: string): { family: string; size: number }[] => places
    .filter(({ family, size }) => list.files[fileOf(moment, family, size)] !== undefined && (whole || device !== 'keys' || family !== NO_TOUCH));
  /** Every file of a twin of the device that its moment owes: the twin's file beside its moment's own. */
  const pairs = bases.flatMap((moment) => owed(moment).map(({ family, size }) => ({ own: fileOf(moment, family, size), twin: fileOf(twinOf(moment, device), family, size) })));

  it('every moment twinned is a moment the carry names, and has its twin in every window its own file is carried in', () => {
    expect(bases.length, `${screen}: the moments twinned`).toBeGreaterThan(0);
    expect(bases.filter((moment) => !all.includes(moment)), `${screen}: moments twinned that the carry does not name`).toEqual([]);
    expect(bases.filter((moment) => !all.includes(twinOf(moment, device))), `${screen}: twins of ${device} the carry does not name`).toEqual([]);
    expect(pairs.length, `${screen}: windows owed a twin`).toBeGreaterThan(0);
    expect(pairs.filter(({ twin }) => list.files[twin] === undefined || read(`${screen}/${twin}`) === undefined).map(({ twin }) => twin), `${screen}: twins of ${device} not carried`).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('a twin holds caps of its device, each with its letters, and none of the other; none is laid without caps', () => {
    const wrong: string[] = [];
    for (const { twin } of pairs) {
      const layout = layoutOf(`${screen}/${twin}`);
      const [mine, theirs] = [caps(layout, head, told), caps(layout, other, told)];
      if (Array.isArray(layout.notes) && layout.notes.some((note) => typeof note === 'string' && note.includes(NO_CAPS))) wrong.push(`${twin}: says ${NO_CAPS}`);
      if (mine.length === 0) wrong.push(`${twin}: no cap of ${device}`);
      if (theirs.length !== 0) wrong.push(`${twin}: ${theirs.length} cap(s) of the other device`);
      for (const cap of mine) if (cap.trimEnd().split(' ').length < 2) wrong.push(`${twin}: a cap without letters, ${cap}`);
    }
    expect(wrong, `${screen}, ${device}`).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('a twin stands at its moment\'s screen, shape and Text size', () => {
    const wrong: string[] = [];
    for (const { own, twin } of pairs) {
      const [a, b] = [layoutOf(`${screen}/${twin}`), layoutOf(`${screen}/${own}`)];
      if (a.screen_id !== b.screen_id || JSON.stringify(a.shape) !== JSON.stringify(b.shape) || a.text_scale !== b.text_scale) wrong.push(`${twin}: not at the screen, shape and Text size of ${own}`);
    }
    expect(wrong, `${screen}, ${device}`).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('every file of a twin stands in its list with the sum of the copy, named not approved', () => {
    for (const { twin } of pairs) {
      const [bytes, sum] = [read(`${screen}/${twin}`), list.files[twin]];
      expect(bytes, `${screen}/${twin}: the copy`).toBeDefined();
      expect(sum!.bytes, twin).toBe(bytes!.length);
      expect(sum!.sha256, twin).toBe(createHash('sha256').update(bytes!).digest('hex'));
      expect(sum!.notApproved, twin).toBe(true);
    }
  }, READS_CARRIED_FILES_MS);
});
