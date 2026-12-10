// WHAT A CONTROL BRINGS, AS THE COMPOSER CARRIES IT (src/ui/compose.ts `Control.brings`), and what the Armoury's
// binder lays for its section chips (src/ui/binders/codex_armoury.ts). By the screens app builder's yes of Dec 10,
// 2026, 1:43 PM MT to the field `brings` of a layout element (src/ui/layouts.ts): the NAME of an element of the
// same file that a press of this one brings whole into its list; set by a binder alone, in no carried file.
//
// THE PLAN'S LINES: research/round7/compose/look/codex_armoury/RULES.md l.22: "The chips jump the list and the
// lit chip follows the section in view (`codex_armoury Q3`)."; l.63, rule 25: "Four chips jump the one list; a
// `rules` section head stands before a section inside the list"; game-plan/LEAD-RULINGS.md l.666, LR507 (3).
//
// WHAT IS HELD:
//   (1) no carried file of any screen holds the field;
//   (2) the Armoury's binder, as the road calls it (with a view), lays on each of the four section chips the
//       name of the first tile of its section, as that tile is named after the binding, on every carried file;
//       `show` alone (a file laid as its account) lays none;
//   (3) composed in the four judged windows by the binder as the road calls it, each section chip's control
//       carries the control id of that tile, and no other control of the screen brings anything;
//   (4) an element that brings a name no control holds gives a control that brings nothing.
// The page's word is held in tests/app/pressed-brings.test.ts, the app's road by floor reader 8's
// tests/ui/binders/codex_armoury_section_jump.test.ts.
// No word and no number of the game is typed: the chips are the binder's, the files the carried ones.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { each } from '../../src/ui/bind';
import { SECTION_CHIPS, bind, chosenIn, entries, foundWeapons, sectionOf, show, shownView, tilesOf } from '../../src/ui/binders/codex_armoury';
import type { ArmouryView } from '../../src/ui/binders/codex_armoury';
import type { Binder } from '../../src/ui/bind';
import { freshRunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { READS_FILES_MS } from './fit/patience';
import { WINDOWS, everyFile, inWindow, momentsOf } from './binders/screens3_helpers';

const SCREEN = 'codex_armoury';
const CHIPS = Object.keys(SECTION_CHIPS);
const files = everyFile(SCREEN);
const shown = shownView();
/** The account that has met everything: each file's own entry is met in it. */
const whole: ArmouryView = { wallet: shown.wallet, revealed: foundWeapons(), made: entries().filter((id) => sectionOf(id) === 'evolved' || sectionOf(id) === 'fusion'), bought: [] };
const brought = (el: LayoutElement): string | undefined => (el as { brings?: string }).brings;
/** The chips of the sections' row: the children, of the one element that holds all four, that carry a chip's key (a section's head in the list carries the same words and is no chip). */
const chipsOf = (elements: LayoutElement[]): LayoutElement[] => {
  for (const el of each(elements)) {
    const chips = (el.children ?? []).filter((k) => k.text_key !== undefined && CHIPS.includes(k.text_key));
    if (CHIPS.every((key) => chips.some((c) => c.text_key === key))) return chips;
  }
  return [];
};
const at = (f: { moment: string; family: string; size: string }): string => `${f.moment} ${f.family}${f.size}`;
/** The screen's binder as the road calls it: with a view, the file's own entry chosen (a file opened from outside with no view stands as written and brings nothing). */
const road: Binder = (elements, context) => {
  const sample = chosenIn(elements);
  bind(elements, { ...context, view: sample === null ? whole : { ...whole, chosen: sample } });
};

describe('what a control brings: the field of a layout element, the Armoury\'s section chips, the composer\'s carrying', () => {
  it('(1) no carried file of any screen holds the field: a binder alone sets it', () => {
    const holding: string[] = [];
    let read = 0;
    for (const folder of screenFolders()) for (const held of layoutsOf(folder)) {
      read += 1;
      for (const { el } of everyElement(held.file)) if (brought(el) !== undefined) holding.push(`${held.screen}/${held.name}: ${el.name}`);
    }
    expect(read).toBeGreaterThan(files.length);
    expect(holding).toEqual([]);
  }, READS_FILES_MS);

  it('(2) the Armoury\'s binder with the road\'s view lays on each section chip the name of the first tile of its section, on every carried file, and `show` alone lays none', () => {
    const lost: string[] = [];
    for (const f of files) {
      const alone = structuredClone(f.file.elements);
      const sample = chosenIn(alone);
      show(alone, sample === null ? whole : { ...whole, chosen: sample });
      expect([...each(alone)].filter((el) => brought(el) !== undefined).length, `${at(f)}: \`show\` alone lays none`).toBe(0);
      const laid = structuredClone(f.file.elements);
      road(laid, { screen: SCREEN, state: null, ui: freshRunUi(), file: f.file });
      const tiles = tilesOf(laid);
      const chips = chipsOf(laid);
      expect(chips.map((c) => c.text_key).sort(), at(f)).toEqual([...CHIPS].sort());
      for (const chip of chips) {
        const first = tiles.find((t) => sectionOf(t.id) === SECTION_CHIPS[chip.text_key!]);
        if (first === undefined || brought(chip) !== first.tile.name) lost.push(`${at(f)}: ${chip.text_key} brings ${String(brought(chip))}, its section's first tile is ${first?.tile.name ?? 'none'}`);
      }
      const others = [...each(laid)].filter((el) => !chips.includes(el) && brought(el) !== undefined);
      expect(others.map((el) => el.name), at(f)).toEqual([]);
    }
    expect(lost.length, `${lost.length} chips do not bring their section's first tile: ${lost.slice(0, CHIPS.length).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);

  it('(3) composed in the four judged windows, each section chip\'s control carries the control id of its section\'s first tile, and no other control brings anything', () => {
    let seen = 0;
    for (const window of WINDOWS) for (const moment of momentsOf(SCREEN)) {
      const laid = inWindow(road, SCREEN, moment, window);
      if (laid === null) continue;
      for (const chip of CHIPS) {
        const control = laid.controls.find((c) => c.id === chip);
        expect(control, `${window} ${moment}: ${chip} is a control`).toBeDefined();
        const to = laid.controls.find((c) => c.id === (control as { brings?: string }).brings);
        expect(to, `${window} ${moment}: ${chip} brings a control of the screen`).toBeDefined();
        expect(to!.list, `${window} ${moment}: what ${chip} brings lies in a list`).toBeDefined();
        seen += 1;
      }
      expect(laid.controls.filter((c) => (c as { brings?: string }).brings !== undefined).map((c) => c.id).sort(), `${window} ${moment}`).toEqual([...CHIPS].sort());
    }
    expect(seen).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('(4) an element that brings a name no control holds gives a control that brings nothing', () => {
    const astray: Binder = (elements, context) => {
      road(elements, context);
      for (const chip of chipsOf(elements)) (chip as { brings?: string }).brings = `${chip.name} ${chip.name}`;
    };
    let seen = 0;
    for (const window of WINDOWS) {
      const laid = inWindow(astray, SCREEN, momentsOf(SCREEN)[0]!, window);
      if (laid === null) continue;
      for (const chip of CHIPS) {
        const control = laid.controls.find((c) => c.id === chip);
        expect(control, `${window}: ${chip} is a control`).toBeDefined();
        expect('brings' in control!, `${window}: ${chip}`).toBe(false);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, READS_FILES_MS);
});
