// THE ARMOURY'S ENTRY NAME STANDS ON THE MIDDLE OF ITS BOX (the kit's row (n), tests/world/kit/ui_kit.lay.test.ts;
// the first reader's row 44; the lead's word of Dec 6, 2026, 3:23 AM MT: "ROW 44: yes, the one-line name on the
// box's middle, a red row in the next rev"; passed on to this seat by his mail g3p39 of Dec 12, 2026, 4:09 PM MT,
// point (6)). The carried files cut the name's box for three lines and lay the word at its foot (`valign: bottom`),
// so a name of one line hung low beside the picture it names: the kit measured its capitals 27 px (wide), 39.5
// (iPad), 78.3 (upright phone) and 34 (sideways phone) under the middle of its box.
// THE RULE IS THE BINDER'S (src/ui/binders/codex_armoury.ts `show`): the carried files stay byte for byte the
// carry's, and the name of the entry shown, met or not, is laid by the middle of its box. PICK J96 (the lead's
// rule 24 (1), LR515): the name of MORE lines than one stands by the middle of its box too, so the middle of a
// name keeps one place while the player walks the tiles, whatever its length; the ruling's letter names the one
// line, which is what the kit measures.
// WHAT IS HELD: the bound element (by `show` and by the screen's own binder), and what the composer makes of it (a word of one line marked for its
// capitals, which the painter then sets on the middle of its box: src/ui/strip-words.ts `inkRow`). The drawn
// pixels are the kit's to measure on its stills (its row (n), by its own cells).
// No word and no number of the game is typed here.
import '../fit/limit-files';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { each, named } from '../../../src/ui/bind';
import { armouryMoment, bind, chosenIn, entries, foundWeapons, isMet, sectionOf, show, shownView } from '../../../src/ui/binders/codex_armoury';
import type { ArmouryView } from '../../../src/ui/binders/codex_armoury';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { NAME_SCREENS, namesOnMiddle } from '../../../src/ui/name-middle';
import { widths } from '../../../src/ui/own-words';
import { composed, linesOf, ready, type Word } from '../warning-walk';
import { everyFile, said } from './screens3_helpers';

await widths();
await ready();

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file of the tab is read, bound and composed. */
const NAME_MS = 240_000;
const SCREEN = 'codex_armoury';
const NAME = 'entry name';
/** The pane the name stands in, as the files name it. */
const DETAIL = 'detail';
/** The folder of every screen's carried files. */
const LAYOUTS = fileURLToPath(new URL('../../../src/ui/layouts/', import.meta.url));
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** What a test found, as it is shown: how many, and the first of them. */
const found = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });
const NONE = found([]);
const files = everyFile(SCREEN);
/** An account that has met every entry, and one that has met nothing but what every account holds from the start. */
const whole = (chosen: string): ArmouryView => ({ wallet: shownView().wallet, revealed: foundWeapons(), made: entries().filter((id) => sectionOf(id) === 'evolved' || sectionOf(id) === 'fusion'), bought: [], chosen });
const none = (chosen: string): ArmouryView => ({ wallet: shownView().wallet, revealed: [], made: [], bought: [], chosen });
const filesOf = (id: string): LayoutFile[] => files.filter((f) => f.moment === armouryMoment(id)).map((f) => f.file);
const chosenOf = (elements: LayoutElement[]): string => chosenIn(elements) ?? '';
/** Every entry on every file of its moment, as each of the two accounts sees it: the bound file and its name. */
const shown = (): { at: string; file: LayoutFile; name: LayoutElement }[] => entries().flatMap((id) => filesOf(id).flatMap((file) => [whole(id), none(id)].map((view) => {
  const elements = structuredClone(file.elements);
  show(elements, view, file);
  const name = [...each([named(elements, 'detail')!])].find((el) => el.name === NAME)!;
  return { at: `${id} ${isMet(view, id) ? 'met' : 'not met'} on ${armouryMoment(id)} ${file.shape} ${file.text_scale}`, file: { ...file, elements }, name };
})));

describe('the Armoury: the name of the entry shown stands on the middle of its box (the kit\'s row (n))', () => {
  it('the carried files lay the name at the foot of its box, and the binder lays it by the middle on every file of every entry, met or not', () => {
    for (const { file } of files) expect([...each(file.elements)].find((el) => el.name === NAME)?.valign, `${file.shape} ${file.text_scale}`).toBe('bottom');
    const all = shown();
    expect(all.length).toBeGreaterThan(0);
    const low = all.filter(({ name }) => name.valign === 'top' || name.valign === 'bottom').map(({ at }) => at);
    expect(found(low)).toEqual(NONE);
  }, NAME_MS);

  it('composed, the name is set in the middle of its box, and a name of one line is marked for its capitals', () => {
    let one = 0;
    const faults: string[] = [];
    for (const { at, file, name } of shown()) {
      const text = said(name);
      const item = composed(file).find((i): i is Word => i.kind === 'text' && i.text === text);
      if (item === undefined) { faults.push(`${at}: not composed`); continue; }
      if (item.valign !== 'middle') faults.push(`${at}: set at the ${item.valign}`);
      if (linesOf(item, name, file).length > 1) continue;
      one += 1;
      if (item.caps !== true) faults.push(`${at}: one line, not marked for its capitals`);
    }
    expect(one).toBeGreaterThan(0);
    expect(found(faults)).toEqual(NONE);
  }, NAME_MS);

  it('the screen\'s binder lays it so on every file as the page opens it with no view on hand, a file it leaves as composed too', () => {
    const low: string[] = [];
    for (const { file } of files) {
      const elements = structuredClone(file.elements);
      bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file });
      const name = [...each(elements)].find((el) => el.name === NAME);
      if (name === undefined || name.valign === 'top' || name.valign === 'bottom') low.push(`${file.shape} ${file.text_scale} ${chosenOf(elements)}: ${name === undefined ? 'no name' : `set at the ${name.valign}`}`);
    }
    expect(found(low)).toEqual(NONE);
  }, NAME_MS);

  // FIXED AND BY THE ROAD ALIKE (the lead's order of Dec 9, 2026, 11:14 AM MT, on the Codex's header: row O2130, the
  // second piece). A screen opened from outside at a fixed moment is laid as its file carries it and NO BINDER IS
  // CALLED (src/ui/bound.ts: "the file as it stands"); the kit's stills are drawn so, and its row (n) measured the
  // name low on them after the binder's cure (the lay test of Dec 12, 2026, 7:07 to 7:16 PM MT: (n) still failed).
  it('a file no binder lays is composed so too: as carried, the name is set in the middle of its box, and a name of one line is marked for its capitals', () => {
    let one = 0;
    const faults: string[] = [];
    for (const { file } of files) {
      const name = [...each(file.elements)].find((el) => el.name === NAME)!;
      const at = `${file.shape} ${file.text_scale} ${chosenOf(file.elements)} as carried`;
      const text = said(name);
      const item = composed(file).find((i): i is Word => i.kind === 'text' && i.text === text);
      if (item === undefined) { faults.push(`${at}: not composed`); continue; }
      if (item.valign !== 'middle') faults.push(`${at}: set at the ${item.valign}`);
      if (linesOf(item, name, file).length > 1) continue;
      one += 1;
      if (item.caps !== true) faults.push(`${at}: one line, not marked for its capitals`);
    }
    expect(one).toBeGreaterThan(0);
    expect(found(faults)).toEqual(NONE);
    // The file itself is as the carry has it after it was composed.
    for (const { file } of files) expect([...each(file.elements)].find((el) => el.name === NAME)?.valign, `${file.shape} ${file.text_scale}`).toBe('bottom');
  }, NAME_MS);

  // THE COMPOSER'S PASS TOUCHES NOTHING ELSE (the app builder's terms for the two lines in his src/ui/compose.ts, Dec 12,
  // 2026, 7:32 PM MT: "every file but codex_armoury's comes back the SAME object, never a copy ...; the file given is
  // never changed").
  it('the composer\'s pass gives every file of another screen back as the same object, changes no file given, and on a file of the tab copies the way to the name alone', () => {
    let others = 0;
    const copied: string[] = [];
    for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()) {
      if (NAME_SCREENS.has(screen)) continue;
      for (const { moment, family, size, file } of everyFile(screen)) {
        others += 1;
        if (namesOnMiddle(file) !== file) copied.push(`${screen} ${moment} ${family}${size}`);
      }
    }
    expect(others).toBeGreaterThan(0);
    expect(found(copied)).toEqual(NONE);
    expect([...NAME_SCREENS]).toContain(SCREEN);
    const faults: string[] = [];
    for (const { moment, family, size, file } of files) {
      const at = `${moment} ${family}${size}`;
      const before = structuredClone(file);
      const told = namesOnMiddle(file);
      expect(file, at).toEqual(before);
      if (told === file) { faults.push(`${at}: not told again`); continue; }
      // A second pass over what the first told finds nothing to do: the same object.
      if (namesOnMiddle(told) !== told) faults.push(`${at}: told twice, copied twice`);
      // Every piece is the file's own but those on the way to the name; the name differs by its `valign` alone.
      const walk = (was: LayoutElement[], now: LayoutElement[], inside: boolean): void => {
        if (was.length !== now.length) { faults.push(`${at}: a list of another length`); return; }
        was.forEach((el, i) => {
          const twin = now[i]!;
          if (twin === el) return;
          if (inside && el.name === NAME) {
            const { valign: gone, ...rest } = el;
            if (gone === undefined || twin.valign !== undefined || JSON.stringify(rest) !== JSON.stringify(twin)) faults.push(`${at}: the name differs by more than its valign`);
            return;
          }
          const { children: kids, ...rest } = el;
          const { children: twins, ...other } = twin;
          if (kids === undefined || twins === undefined || JSON.stringify(rest) !== JSON.stringify(other)) { faults.push(`${at}: "${el.name}" is copied and is not on the way to the name`); return; }
          walk(kids, twins, inside || el.name === DETAIL);
        });
      };
      walk(file.elements, told.elements, false);
    }
    expect(found(faults)).toEqual(NONE);
  }, NAME_MS);
});
