// THE SETTINGS' SAVE GROUP HAS A COMPOSED FORM FOR EVERY WAY THE SAVE STANDS (the keeper's row O2812, Dec 10,
// 2026; floor reader 6's finding on the lead's row sa62 (b): the form with Export's tip held no line of a
// profile with no ride kept, so the buttons stepped up under a press of Export; under a trouble's banner
// Export copied and said nothing).
// game-plan/SCREENS-menus.md l.544; game-plan/GAME-PLAN-settings.md l.67 and l.68.
// The ways: a ride kept or none; no trouble, or one of the troubles' banners (src/ui/binders/g2/trouble.ts);
// the code just copied or not. Held here, in every family and at every Text size:
//   1. EVERY WAY HAS ITS FORM among the carried files (src/ui/binders/g2/save-forms.ts names it).
//   2. A FORM SAYS WHAT ITS WAY ASKS AND NOTHING ELSE: its text keys are the plain group's, changed by what the
//      planning's own form of each single thing changes (the line of no ride, the banner, the tip): read from
//      the planning's files, none typed.
//   3. THE TIP STANDS only where Export takes a press: not in a form whose Export is dimmed, in every other
//      form of a code copied.
//   4. A FORM THE BUILD COMPOSED IS NAMED SO: its moment ends as the build's do and the carry's list names
//      each of its files not approved.
// No name of a moment and no number of the game is typed; one text key is (Export's button).
import { describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { BUILT, PLAIN, saveForm, saveFormName, tipStands } from '../../../src/ui/binders/g2/save-forms';
import type { SaveStands } from '../../../src/ui/binders/g2/save-forms';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import { BUILT as BUILT_END } from '../../../src/ui/binders/remap_keys';
import list from '../../../src/ui/carry/settings.json';
import type { LayoutFile } from '../../../src/ui/layouts';
import { carried, FAMILIES, G2_READS_FILES_MS, TEXT_SIZES } from './g2-kit';

const SCREEN = 'settings';
const DISABLED = 'disabled';
/** The words of Export's button, by their key. */
const EXPORT = 'menu.settings.export';
/** How many faults a red test shows of all it found. */
const SHOWN = 12;
const FILES = carried(SCREEN);
const TROUBLES = [undefined, ...BANNERS] as const;
/** Every way the save stands. */
const WAYS: SaveStands[] = [true, false].flatMap((kept) => TROUBLES.flatMap((trouble) => [false, true].map((copied) => ({ kept, ...(trouble === undefined ? {} : { trouble }), copied }))));
const told = (way: SaveStands): string => `${way.kept ? 'a ride kept' : 'no ride kept'}, ${way.trouble ?? 'no trouble'}${way.copied ? ', the code copied' : ''}`;
const WINDOWS = FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ family, size })));
const heldIn = (family: string, size: string): string[] => FILES.filter((c) => c.family === family && c.size === size).map((c) => c.moment);
const fileOf = (moment: string | null, family: string, size: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === family && c.size === size)?.file ?? null;
/** The text keys a file shows. */
const keysOf = (file: LayoutFile): Set<string> => new Set([...each(file.elements)].filter((el) => el.hidden !== true && el.text_key !== undefined).map((el) => el.text_key!));
const less = (a: Set<string>, b: Set<string>): string[] => [...a].filter((k) => !b.has(k));
/** The way of one thing alone, a ride kept and nothing else: the planning composed each. */
const alone = (more: Partial<SaveStands>): SaveStands => ({ kept: true, copied: false, ...more });

describe('the Save group of the Settings has a composed form for every way the save stands', () => {
  it('EVERY WAY HAS ITS FORM: in every family and at every Text size the form named for a way is a carried file, and two ways that differ in what is shown have two forms', () => {
    const none: string[] = [];
    for (const { family, size } of WINDOWS) {
      const held = heldIn(family, size);
      for (const way of WAYS) if (saveForm(way, held) === null) none.push(`${family}${size}: ${told(way)} (${saveFormName(way)})`);
    }
    expect(none.slice(0, SHOWN), `${none.length} ways with no form`).toEqual([]);
    const shown = (way: SaveStands): string => JSON.stringify([way.kept, way.trouble ?? null, tipStands(way)]);
    expect(new Set(WAYS.map(saveFormName)).size).toBe(new Set(WAYS.map(shown)).size);
    expect(saveFormName(alone({}))).toBe(PLAIN);
  }, G2_READS_FILES_MS);

  it('A FORM SAYS WHAT ITS WAY ASKS AND NOTHING ELSE: its text keys are the plain group\'s, changed as the planning\'s own form of each single thing changes them', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const { family, size } of WINDOWS) {
      const held = heldIn(family, size);
      const plain = fileOf(saveForm(alone({}), held), family, size);
      expect(plain, `${family}${size}: the plain group`).not.toBeNull();
      const base = keysOf(plain!);
      for (const way of WAYS) {
        const form = fileOf(saveForm(way, held), family, size);
        if (form === null) { faults.push(`${family}${size}: ${told(way)}: no form`); continue; }
        // The single things of this way, each as the planning composed it alone.
        const singles: SaveStands[] = [...(way.kept ? [] : [alone({ kept: false })]), ...(way.trouble === undefined ? [] : [alone({ trouble: way.trouble })]), ...(tipStands(way) ? [alone({ copied: true })] : [])];
        const want = new Set(base);
        for (const single of singles) {
          const its = keysOf(fileOf(saveForm(single, held), family, size)!);
          for (const k of less(base, its)) want.delete(k);
          for (const k of less(its, base)) want.add(k);
        }
        const has = keysOf(form);
        const [lacks, more] = [less(want, has), less(has, want)];
        if (lacks.length > 0 || more.length > 0) faults.push(`${family}${size}: ${told(way)}: lacks ${lacks.join(', ') || 'nothing'}; says besides ${more.join(', ') || 'nothing'}`);
        seen += 1;
      }
    }
    expect(faults.slice(0, SHOWN), `${faults.length} faults`).toEqual([]);
    expect(seen).toBe(WINDOWS.length * WAYS.length);
  }, G2_READS_FILES_MS);

  it('THE TIP STANDS only where Export takes a press: no form of a code copied whose Export is dimmed differs from the form without, and every other one holds what the planning\'s tip adds', () => {
    const faults: string[] = [];
    let tips = 0;
    for (const { family, size } of WINDOWS) {
      const held = heldIn(family, size);
      const base = keysOf(fileOf(saveForm(alone({}), held), family, size)!);
      const tip = less(keysOf(fileOf(saveForm(alone({ copied: true }), held), family, size)!), base);
      expect(tip.length, `${family}${size}: what the planning's tip adds`).toBeGreaterThan(0);
      expect(keysOf(fileOf(saveForm(alone({}), held), family, size)!).has(EXPORT), `${family}${size}: Export's button on the plain group`).toBe(true);
      for (const way of WAYS.filter((w) => w.copied)) {
        const before = fileOf(saveForm({ ...way, copied: false }, held), family, size);
        const after = fileOf(saveForm(way, held), family, size);
        if (before === null || after === null) { faults.push(`${family}${size}: ${told(way)}: no form`); continue; }
        // Whether a press is taken: Export's button stands dimmed in the form before the press, or it does not.
        const dimmed = [...each(before.elements)].some((el) => el.state === DISABLED && el.text_key === EXPORT);
        const shows = tip.every((k) => keysOf(after).has(k));
        if (dimmed !== !tipStands(way)) faults.push(`${family}${size}: ${told(way)}: a control dimmed ${dimmed}, the tip named ${tipStands(way)}`);
        if (shows !== tipStands(way)) faults.push(`${family}${size}: ${told(way)}: the tip shown ${shows}, named ${tipStands(way)}`);
        if (shows) tips += 1;
      }
    }
    expect(faults.slice(0, SHOWN), `${faults.length} faults`).toEqual([]);
    expect(tips).toBeGreaterThan(0);
  }, G2_READS_FILES_MS);

  it('A FORM THE BUILD COMPOSED IS NAMED SO: its moment ends as the build\'s moments end, and the carry\'s list names every file of it not approved', () => {
    expect(BUILT).toBe(BUILT_END);
    const files = (list as { files: Record<string, { notApproved?: boolean }> }).files;
    const faults: string[] = [];
    let built = 0;
    for (const { family, size } of WINDOWS) {
      const held = heldIn(family, size);
      for (const way of WAYS) {
        const moment = saveForm(way, held);
        if (moment === null) { faults.push(`${family}${size}: ${told(way)}: no form`); continue; }
        if (moment === saveFormName(way)) continue;
        built += 1;
        const row = files[`${moment}_${family}${size}.json`];
        if (!moment.endsWith(BUILT) || row?.notApproved !== true) faults.push(`${family}${size}: ${moment}: not named not approved`);
      }
    }
    expect(faults.slice(0, SHOWN), `${faults.length} faults`).toEqual([]);
    expect(built).toBeGreaterThan(0);
  }, G2_READS_FILES_MS);
});
