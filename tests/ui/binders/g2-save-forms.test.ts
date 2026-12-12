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
//   5. THE TIP STANDS OVER EXPORT IN THE PAGE AS IT IS (the planning's own rule at its tooltips,
//      screens/settings.py: "a tip never lies on a control other than the one it speaks of"). The page begins a
//      list at its top on a new moment and brings the pressed row whole into view by the least move
//      (src/ui/compose.ts, a control's `reach`). With the list there: the tip's plate lies on no control but
//      Export's button, Export's button is whole in the list's window, and the tip stands as far over Export as
//      in the planning's own form of the same window. Found on the sideways phone under the storage banner:
//      the forms were laid for a place further down the list than the page's, so the tip stood apart from
//      Export, and at Text 125 and 150 it lay on the tabs.
// No name of a moment and no number of the game is typed; one text key is (Export's button).
import { describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { BUILT, PLAIN, saveForm, saveFormName, tipStands } from '../../../src/ui/binders/g2/save-forms';
import type { SaveStands } from '../../../src/ui/binders/g2/save-forms';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import { bind, screens, viewOf } from '../../../src/ui/binders/settings';
import { BUILT as BUILT_END } from '../../../src/ui/binders/remap_keys';
import list from '../../../src/ui/carry/settings.json';
import type { LayoutFile } from '../../../src/ui/layouts';
import { boundOf, carried, composedOf, FAMILIES, G2_READS_FILES_MS, laps, TEXT_SIZES } from './g2-kit';
import type { Carried } from './g2-kit';

const SCREEN = screens[0];
const DISABLED = 'disabled';
/** The words of Export's button, by their key. */
const EXPORT = 'menu.settings.export';
/** How many faults a red test shows of all it found. */
const SHOWN = 12;
const FILES = carried(SCREEN);
const TROUBLES = [undefined, ...BANNERS] as const;
/** Every way the save stands. */
/**
 * Every way the save stands: outside a run, each of a ride kept or none under each trouble or none, the code
 * copied or not; and OVER A PAUSED RIDE (floor reader 3's failing test of Dec 10, 2026,
 * tests/app/export-tip-over-pause.test.ts: Export copied there and said nothing), the code copied or not.
 */
const OUTSIDE: SaveStands[] = [true, false].flatMap((kept) => TROUBLES.flatMap((trouble) => [false, true].map((copied) => ({ kept, ...(trouble === undefined ? {} : { trouble }), copied }))));
const PAUSED: SaveStands[] = [false, true].map((copied) => ({ kept: true, copied, paused: true }));
const WAYS: SaveStands[] = [...OUTSIDE, ...PAUSED];
const told = (way: SaveStands): string => `${way.paused === true ? 'over a paused ride' : `${way.kept ? 'a ride kept' : 'no ride kept'}, ${way.trouble ?? 'no trouble'}`}${way.copied ? ', the code copied' : ''}`;
const WINDOWS = FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ family, size })));
const heldIn = (family: string, size: string): string[] => FILES.filter((c) => c.family === family && c.size === size).map((c) => c.moment);
const fileOf = (moment: string | null, family: string, size: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === family && c.size === size)?.file ?? null;
/** The text keys a file shows. */
const keysOf = (file: LayoutFile): Set<string> => new Set([...each(file.elements)].filter((el) => el.hidden !== true && el.text_key !== undefined).map((el) => el.text_key!));
const less = (a: Set<string>, b: Set<string>): string[] => [...a].filter((k) => !b.has(k));
const carriedOf = (moment: string | null, family: string, size: string): Carried | null => FILES.find((c) => c.moment === moment && c.family === family && c.size === size) ?? null;
const NONE = [].length;
/**
 * A carried form in the page as it is after Export's press: its list where the page brings it (begun at its top,
 * then moved by Export's own `reach`). The faults a player would see, and how far the tip's foot stands over
 * Export's top, in whole pixels.
 */
function afterPress(of: Carried, tipKeys: string[], composed = false): { faults: string[]; gap: number | null } {
  const elements = boundOf(bind, SCREEN, of, viewOf({}));
  const all = [...each(elements)];
  const button = all.find((el) => el.text_key === EXPORT);
  const tip = all.find((el) => (el.children ?? []).some((child) => child.text_key !== undefined && tipKeys.includes(child.text_key)));
  if (button === undefined || tip === undefined) return { faults: ['no tip or no Export'], gap: null };
  if (composed) {
    // The tip where the file itself lays it: the binder's own move of it taken back (src/ui/binders/g2/tip-clear.ts).
    const its = of.file.elements.find((el) => el.name === tip.name);
    if (its === undefined) return { faults: ['the tip is not the file\'s own'], gap: null };
    tip.box = structuredClone(its.box);
    for (const [i, child] of (tip.children ?? []).entries()) child.box = structuredClone(its.children![i]!.box);
  }
  const parts = (tip.children ?? []).flatMap((child) => (child.part === undefined ? [] : [child.part]));
  const first = composedOf(of.file, elements).controls.find((c) => c.name === button.name);
  if (first === undefined) return { faults: ['Export is no control'], gap: null };
  const page = composedOf(of.file, elements, first.list === undefined ? {} : { scroll: { [first.list]: first.reach ?? NONE } });
  const pressed = page.controls.find((c) => c.name === button.name)!;
  const plates = page.items.flatMap((item) => (item.kind === 'rect' && item.piece !== undefined && parts.includes(item.piece.part) ? [item.rect] : []));
  const faults: string[] = [];
  if (plates.length === NONE) faults.push('no plate of the tip is drawn');
  const on = page.controls.filter((c) => c.name !== button.name && plates.some((plate) => laps(plate, c.drawn))).map((c) => c.name);
  if (on.length > NONE) faults.push(`the tip lies on ${on.join(', ')}`);
  if (pressed.unseen || pressed.reach !== undefined) faults.push('Export is not whole in the list\'s window');
  return { faults, gap: plates.length === NONE ? null : Math.round(pressed.drawn.y - Math.max(...plates.map((plate) => plate.y + plate.height))) };
}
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
    const shown = (way: SaveStands): string => JSON.stringify([way.kept, way.trouble ?? null, tipStands(way), way.paused === true]);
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
        const singles: SaveStands[] = [...(way.kept ? [] : [alone({ kept: false })]), ...(way.trouble === undefined ? [] : [alone({ trouble: way.trouble })]), ...(way.paused === true ? [alone({ paused: true })] : []), ...(tipStands(way) ? [alone({ copied: true })] : [])];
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

  // "As in the planning's own form" is said of the tip as each file is COMPOSED. The binder then lays a tip clear of
  // the save status' own words (row O2999; tests/ui/binders/g2-tip-clear.test.ts holds where): never higher than composed.
  it('THE TIP STANDS OVER EXPORT IN THE PAGE AS IT IS: the list begun at its top and brought to Export by the page\'s own least move, the tip lies on no control but Export, Export is whole in the window, the tip is composed over it as in the planning\'s own form, and bound it stands no higher than composed', () => {
    const faults: string[] = [];
    let seen = NONE;
    for (const { family, size } of WINDOWS) {
      const held = heldIn(family, size);
      const base = keysOf(fileOf(saveForm(alone({}), held), family, size)!);
      const tipKeys = less(keysOf(fileOf(saveForm(alone({ copied: true }), held), family, size)!), base);
      // The planning's own form with the tip: a ride kept, no trouble, the code copied.
      const planned = carriedOf(saveForm(alone({ copied: true }), held), family, size)!;
      const plan = afterPress(planned, tipKeys, true);
      for (const fault of afterPress(planned, tipKeys).faults) faults.push(`${family}${size}: the planning's own form: ${fault}`);
      for (const way of WAYS.filter(tipStands)) {
        const of = carriedOf(saveForm(way, held), family, size);
        if (of === null) { faults.push(`${family}${size}: ${told(way)}: no form`); continue; }
        const found = afterPress(of, tipKeys);
        for (const fault of found.faults) faults.push(`${family}${size}: ${told(way)}: ${fault}`);
        const made = afterPress(of, tipKeys, true);
        if (made.gap !== plan.gap) faults.push(`${family}${size}: ${told(way)}: the tip is composed ${made.gap} px over Export, ${plan.gap} in the planning's own form`);
        if (found.gap === null || made.gap === null || found.gap > made.gap) faults.push(`${family}${size}: ${told(way)}: bound, the tip stands ${found.gap} px over Export, higher than the ${made.gap} it is composed at`);
        seen += 1;
      }
    }
    expect(faults.slice(NONE, SHOWN), `${faults.length} faults`).toEqual([]);
    expect(seen).toBe(WINDOWS.length * WAYS.filter(tipStands).length);
  }, G2_READS_FILES_MS);

  it('OVER A PAUSED RIDE THE FORM WITH THE TIP IS THE PAUSED GROUP\'S OWN: as the page binds them, every control takes a press in the one exactly where it does in the other, Export in both, and some control is dead in both', () => {
    const faults: string[] = [];
    let seen = NONE;
    for (const { family, size } of WINDOWS) {
      const held = heldIn(family, size);
      const [before, after] = PAUSED.map((way) => carriedOf(saveForm(way, held), family, size));
      if (before === null || before === undefined || after === null || after === undefined) { faults.push(`${family}${size}: no form of the paused group, or none with the tip`); continue; }
      const controls = (of: Carried): Map<string, boolean> => new Map(composedOf(of.file, boundOf(bind, SCREEN, of, viewOf({}))).controls.map((c) => [c.id, c.enabled]));
      const [was, now] = [controls(before), controls(after)];
      if (JSON.stringify([...was].sort()) !== JSON.stringify([...now].sort())) faults.push(`${family}${size}: the controls differ: ${JSON.stringify([...was].filter(([id, on]) => now.get(id) !== on))}`);
      if (now.get(EXPORT) !== true) faults.push(`${family}${size}: Export takes no press in the form with the tip`);
      if (![...now.values()].includes(false)) faults.push(`${family}${size}: no control is dead in the form with the tip`);
      seen += 1;
    }
    expect(faults.slice(NONE, SHOWN), `${faults.length} faults`).toEqual([]);
    expect(seen).toBe(WINDOWS.length);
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
