// THE PAUSE'S ARRANGEMENT WITH KEY CAPS IS CARRIED FOR EVERY FAMILY (the keeper's row O3043; the carry is the
// data builder's part of its cure, by the lead's pm249 (4) and the keeper's line of Dec 11, 2026, 3:41 AM MT).
//
// WHAT HOLDS IT (read Dec 11, 2026):
//  - game-plan/LEAD-RULINGS.md l.525, LR402 (M25): "Key caps and controller caps show on menus whenever a
//    keyboard or a controller is the device last used, on every shape; with touch last used, none."
//  - The planning composed the Pause with a keyboard last used as a moment of its own on all four shapes at the
//    three Text sizes (research/round7/compose/layouts/pause/, 12 files of one moment), a whole arrangement and
//    not another moment with caps added (the app builder's read of Dec 11, 2026, 3:48 AM MT: "narrower tab row
//    with Q and E beside it, the four buttons moved up, the legend under them").
//
// WHAT WAS FOUND (MEASURED Dec 11, 2026 on main caf5e0f3): the carry holds two moments of the Pause
// (src/ui/layouts/CARRY.json); on the family of the window with no touch both hold four caps, on the three
// families of touch neither holds one. So no carried file of a touch family draws a cap, whatever the app asks.
//
// WHAT IS ASKED of the carry, and no more:
//   1. on every family, at every Text size, some carried moment of the Pause holds key caps;
//   2. one moment holds them on every family at every Text size, each cap with its letters, and the same caps
//      with the same letters on every family (the planning's own word of the moment: the same caps on each shape);
//   3. that moment is the planning's own: its files stand in the manifest with the sum and the bytes of the copy,
//      and none is named not approved.
// THE CONTROLLER'S CAPS, the same three asks (added Dec 11, 2026, 6:28 AM MT, on the second screens helper's pick
// of 6:26 AM MT, after the lead's ruling pb68 of 6:20 AM MT: "the lay of pause_key_caps (keyboard) or
// pause_focus_tab (controller) of that shape"): LR402 names "a keyboard or a controller", and the planning
// composed the Pause with a controller last used as a moment of its own as well. MEASURED before its carry: no
// carried file of the Pause, on any family, holds a cap of the controller.
// NOT asked: that the app shows the moment (tests/app/pause-key-caps.test.ts, floor reader 5's, on the binder
// and the word of the device last used); the Stats tab on a family of touch, for which the planning holds no
// file; the fit of the moment's words (the screens' tests).
// No moment, cap or letter is typed here: the moments are CARRY.json's, the caps and letters the files' own.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import manifest from '../../src/ui/layouts/MANIFEST.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
const COPIES = 'src/ui/layouts';
const SCREEN = 'pause';
/**
 * The two devices LR402 names, each with the head of the kit's parts of its caps: a key cap's begin `key.`
 * (`key.square`, `key.wide`), a controller cap's `cap.` (`cap.round`, `cap.bumper`). The heads are the kit's
 * names of its parts, not words of the game.
 */
const DEVICES = [{ device: 'keyboard', head: 'key.' }, { device: 'controller', head: 'cap.' }] as const;

type Element = { part?: unknown; text?: unknown; [key: string]: unknown };
type Sums = Record<string, { sha256: string; bytes: number; notApproved?: true } | undefined>;
const list = carry as unknown as { families: string[]; textSizes: number[]; screens: Record<string, string[]> };
const sums = (manifest as unknown as { files: Sums }).files;
const moments = list.screens[SCREEN] ?? [];

/** The name of a moment's file, as the carry names it (src/ui/carry-layouts.mjs, namesOf). */
const nameOf = (moment: string, family: string, size: number): string => `${SCREEN}/${moment}_${family}${size === list.textSizes[0] ? '' : `_t${size}`}.json`;
/** Every element of a layout, at any depth. */
function* each(elements: unknown): Generator<Element> {
  for (const element of Array.isArray(elements) ? elements : []) {
    if (element === null || typeof element !== 'object') continue;
    yield element as Element;
    for (const value of Object.values(element as Element)) if (Array.isArray(value)) yield* each(value);
  }
}
/** The caps of a device in a carried file: each cap's part with the letters that stand on it, in order; none where the file is not carried. */
function caps(name: string, head: string): string[] {
  let text: string;
  try { text = readFileSync(new URL(`../../${COPIES}/${name}`, import.meta.url), 'utf8'); } catch { return []; }
  const layout = JSON.parse(text) as { elements?: unknown };
  return [...each(layout.elements)].filter((el) => typeof el.part === 'string' && el.part.startsWith(head))
    .map((el) => `${el.part as string} ${typeof el.text === 'string' ? el.text : ''}`).sort();
}
const places = list.families.flatMap((family) => list.textSizes.map((size) => ({ family, size })));
/** The moments that hold a device's caps on every family at every Text size. */
const everywhereOf = (head: string): string[] => moments.filter((moment) => places.every(({ family, size }) => caps(nameOf(moment, family, size), head).length > 0));

describe.each(DEVICES)('the Pause\'s arrangement with the caps of the $device is carried for every family (row O3043, the carry)', ({ head }) => {
  const everywhere = everywhereOf(head);

  it('the carry names the Pause, its families and its Text sizes', () => {
    expect(moments.length).toBeGreaterThan(0);
    expect(list.families.length).toBeGreaterThan(1);
    expect(list.textSizes.length).toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);

  it.each(places)('$family at $size%: some carried moment of the Pause holds the caps', ({ family, size }) => {
    const holding = moments.filter((moment) => caps(nameOf(moment, family, size), head).length > 0);
    expect(holding.length, `${family} at ${size}%: of ${moments.join(', ')}`).toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);

  it('one moment holds them on every family at every Text size, each cap with its letters, the same caps on every family', () => {
    expect(everywhere.length, `of ${moments.join(', ')}`).toBeGreaterThan(0);
    for (const moment of everywhere) {
      for (const size of list.textSizes) {
        const first = caps(nameOf(moment, list.families[0]!, size), head);
        expect(first.filter((cap) => cap.endsWith(' ')), `${nameOf(moment, list.families[0]!, size)}: a cap with no letters`).toEqual([]);
        for (const family of list.families) expect(caps(nameOf(moment, family, size), head), nameOf(moment, family, size)).toEqual(first);
      }
    }
  }, READS_CARRIED_FILES_MS);

  it('that moment is the planning\'s own: each of its files stands in the manifest with the sum of the copy, and none is named not approved', () => {
    expect(everywhere.length).toBeGreaterThan(0);
    for (const moment of everywhere) for (const { family, size } of places) {
      const name = nameOf(moment, family, size);
      const bytes = readFileSync(new URL(`../../${COPIES}/${name}`, import.meta.url));
      expect(sums[name], `${name} in MANIFEST.json`).toBeDefined();
      expect(sums[name]!.bytes, name).toBe(bytes.length);
      expect(sums[name]!.sha256, name).toBe(createHash('sha256').update(bytes).digest('hex'));
      expect(sums[name]!.notApproved, name).toBeUndefined();
    }
  }, READS_CARRIED_FILES_MS);
});
