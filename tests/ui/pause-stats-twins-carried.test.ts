// THE STATS TAB OF THE PAUSE IS CARRIED WITH THE CAPS OF EACH DEVICE, ON EVERY SHAPE (the keeper's row O3114, a
// hole of the plan named by the lead Dec 11, 2026: the planning composed the Stats tab with caps once, on the
// computer, and on no touch shape; the composing with caps on every shape is the data builder's, the file made
// by the pipeline).
//
// WHAT HOLDS IT (read Dec 11, 2026): game-plan/LEAD-RULINGS.md LR402 (M25), "Key caps and controller caps show on
// menus whenever a keyboard or a controller is the device last used, on every shape; with touch last used, none";
// game-plan/GAME-PLAN-settings.md l.254 and its table l.256 to l.266.
//
// THE SHAPE of the file made: a moment per device, laid WHOLE by the planning's own module
// (pipeline/compose/device_twins.py), `pause_stats_keys_not_approved` and `pause_stats_pad_not_approved`, the
// build's ending once. The Pause is a screen of src/ui/layouts/CARRY.json, whose moments are carried on all four
// families or counted missing, so the keyboard's twin stands on the computer too.
//
// WHAT IS ASKED of the carry, and no more:
//   1. in every window (family and Text size) the Stats tab's own file is carried in, the twin of each device is
//      carried;
//   2. a twin holds caps of its device, each with its letters, and none of the other device; none is laid
//      without caps;
//   3. a twin stands at its moment's screen, shape and Text size;
//   4. every twin stands in the carry's list with the sum and the bytes of the copy and is named not approved.
// NOT asked: that the app shows a twin (the binder's); which letters a cap holds (the planning's module's; no
// letter of a cap is typed here); the Build tab's twins (row O3150, not this row's).
import './fit/limit-files';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import manifest from '../../src/ui/layouts/MANIFEST.json';

const COPIES = 'src/ui/layouts';
const SCREEN = 'pause';
const MOMENT = 'pause_stats';
const END = '_not_approved';
/** The two devices: the name in a twin's id, the head of its caps' parts, and the head of the other's. */
const DEVICES = [{ device: 'keys', head: 'key.', other: 'cap.' }, { device: 'pad', head: 'cap.', other: 'key.' }] as const;
/** What the notes of a twin laid without caps would say (pipeline/compose/device_twins.py). */
const NO_CAPS = 'NO CAPS on this form';

type Element = { part?: unknown; text?: unknown; [key: string]: unknown };
type Layout = { screen_id?: unknown; shape?: unknown; text_scale?: unknown; notes?: unknown; elements?: unknown };
type Sum = { sha256: string; bytes: number; notApproved?: true };
const shared = carry as unknown as { families: string[]; textSizes: number[]; screens: Record<string, string[] | undefined>; build: Record<string, string[] | undefined> };
const sums = (manifest as unknown as { files: Record<string, Sum | undefined> }).files;
const named = [...(shared.screens[SCREEN] ?? []), ...(shared.build[SCREEN] ?? [])];
const tag = (size: number): string => (size === shared.textSizes[0] ? '' : `_t${size}`);
const places = shared.families.flatMap((family) => shared.textSizes.map((size) => ({ family, size })));
const fileOf = (moment: string, family: string, size: number): string => `${SCREEN}/${moment}_${family}${tag(size)}.json`;
const twinOf = (device: string): string => `${MOMENT}_${device}${END}`;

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

describe.each(DEVICES)('the Stats tab of the Pause is carried with the caps of $device on every shape (row O3114)', ({ device, head, other }) => {
  /** The windows the Stats tab's own file is carried in: each owes the device's twin. */
  const pairs = places.filter(({ family, size }) => sums[fileOf(MOMENT, family, size)] !== undefined)
    .map(({ family, size }) => ({ own: fileOf(MOMENT, family, size), twin: fileOf(twinOf(device), family, size) }));
  /** The twins that are carried: the clauses on a twin's inside read these, and the first clause counts them whole. */
  const laid = pairs.filter(({ twin }) => sums[twin] !== undefined && read(twin) !== undefined);

  it('the carry names the twin, and the twin is carried in every window the Stats tab is carried in', () => {
    expect(named, 'the moments the carry names of the Pause').toContain(MOMENT);
    expect(pairs.length, 'the windows the Stats tab is carried in').toBe(places.length);
    expect(named, `the twin of ${device}`).toContain(twinOf(device));
    expect(pairs.filter((pair) => !laid.includes(pair)).map(({ twin }) => twin), `twins of ${device} not carried`).toEqual([]);
  });

  it('a twin holds caps of its device, each with its letters, and none of the other; none is laid without caps', () => {
    expect(laid.length, `twins of ${device} carried`).toBe(pairs.length);
    const wrong: string[] = [];
    for (const { twin } of laid) {
      const layout = layoutOf(twin);
      const [mine, theirs] = [caps(layout, head), caps(layout, other)];
      if (Array.isArray(layout.notes) && layout.notes.some((note) => typeof note === 'string' && note.includes(NO_CAPS))) wrong.push(`${twin}: says ${NO_CAPS}`);
      if (mine.length === 0) wrong.push(`${twin}: no cap of ${device}`);
      if (theirs.length !== 0) wrong.push(`${twin}: ${theirs.length} cap(s) of the other device`);
      for (const cap of mine) if (cap.trimEnd().split(' ').length < 2) wrong.push(`${twin}: a cap without letters, ${cap}`);
    }
    expect(wrong, device).toEqual([]);
  });

  it('a twin stands at the Stats tab\'s screen, shape and Text size', () => {
    expect(laid.length, `twins of ${device} carried`).toBe(pairs.length);
    const wrong: string[] = [];
    for (const { own, twin } of laid) {
      const [a, b] = [layoutOf(twin), layoutOf(own)];
      if (a.screen_id !== b.screen_id || JSON.stringify(a.shape) !== JSON.stringify(b.shape) || a.text_scale !== b.text_scale) wrong.push(`${twin}: not at the screen, shape and Text size of ${own}`);
    }
    expect(wrong, device).toEqual([]);
  });

  it('every file of a twin stands in the carry\'s list with the sum of the copy, named not approved', () => {
    expect(laid.length, `twins of ${device} carried`).toBe(pairs.length);
    for (const { twin } of laid) {
      const [bytes, sum] = [read(twin)!, sums[twin]!];
      expect(sum.bytes, twin).toBe(bytes.length);
      expect(sum.sha256, twin).toBe(createHash('sha256').update(bytes).digest('hex'));
      expect(sum.notApproved, twin).toBe(true);
    }
  });
});
