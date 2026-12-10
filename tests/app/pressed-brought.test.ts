// THE PRESSED THING IS BROUGHT WHOLE INTO ITS LIST'S VIEW AFTER THE PRESS (rows O65 and O2663 of work/OWED.md;
// THE RULE, the screens app builder's word of Dec 10, 2026, 8:40 AM MT: "a press that grows a list (Settings,
// the Text size row's `more` arrow at Text 125, wide, mouse) leaves the pressed row under the list's foot; THE
// RULE: the pressed thing is brought whole into its list's view after the press").
//
// THE PLAN'S LINES:
//   game-plan/GAME-PLAN-settings.md l.18: "Every setting takes effect immediately without restart".
//   game-plan/GAME-PLAN-settings.md l.40, the Text size (`text_size_pct`): "Scales live UI body and card text
//     while preserving 48 x 48 pt touch targets and screen reflow".
//   game-plan/GAME-PLAN-settings.md l.297, the Settings: "tap a stepper's arrow".
//   game-plan/LEAD-RULINGS.md l.334, LR247 (19): "the chosen chip is brought into view".
//   game-plan/rulings/LR489.md l.454, (107) (b): "The lit chip is brought whole into view and clear of the fade."
//
// THE PAGE'S OWN WITNESS of the first is the elites builder's check of the built page (tests/app/
// text-size-row-page-check.mjs, 96d7fafb: at 4 of the 9 places of the list from which the arrow takes a click the
// row is left under the list's foot). This file is the same walk under Node, with no page: where a list stands
// is the page's own (src/app/game.ts `scrollAt`), so what is held here is THE WORD THE PAGE ASKS AFTER A PRESS
// (src/app/inputs/lists.ts `pressedAt`) and what it answers, on the app's own road:
//   the list stands at a place at which the control takes a press; the control is pressed (`Core.act`); the
//   screen is composed anew with the list where it stood; the word is asked of that composing for the control
//   pressed; the screen is composed at the places it names (where it names none, where the list stood); and
//   there the control pressed stands WHOLE in its list (in sight, cut at no side, its list asked to move no
//   more) and the word asks no more.
// THE CHIPS (row O2663): tests/app/chip-pressed-place.test.ts holds that the road of a screen's OPENING, asked
// after the press, names the place; here the same is asked of the word of a PRESS, for every row of the Codex
// that moves sideways (the Bestiary's lands, the Armoury's sections), and the place is judged by the fade the
// composing tells there (row O2662): the chip pressed stands whole and clear of it.
// NOT HELD HERE: that the page asks the word after each press (src/app/game.ts, the screens app builder's; the
// page's check holds it); a page drawn; the keys' road (the focus is followed as it comes to a control:
// tests/app/settings-rows.test.ts).
//
// No number of the game is typed: the sizes are the rule's own (src/ui/window-rule.ts `textScales`), a list's
// places are walked by half the height of the control asked, as the composing draws it.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import * as lists from '../../src/app/inputs/lists';
import type { Composed, Control, Scroll } from '../../src/ui/compose';
import { lessControl, moreControl } from '../../src/ui/binders/settings';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import showcase from '../../config/showcase.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { BESTIARY, roadTo, walked } from './bestiary-chips';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** This test's own time limit: it walks the app from the Title to the Settings in every window and composes carried files at every place of a list. */
const PRESSED_BROUGHT_MS = RIDES_LOOP_MS;
const HALF = 2;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The gear of the Title and the beginning of a group's tab (src/ui/layouts/settings); the setting's name is the plan's (GAME-PLAN-settings.md l.40). */
const GEAR = 'settings';
const TAB = 'menu.settings.group_';
const TEXT_SIZE = 'text_size_pct';
const MORE = moreControl(TEXT_SIZE);
const LESS = lessControl(TEXT_SIZE);

type Places = Record<string, number>;
/** The word of the lists' roads for a press, read loosely so that this file is red by its expects and not by its types. */
type PressedAt = (id: string, controls: readonly Control[], at: Readonly<Places>) => Places | null;
const pressedAt = (lists as unknown as { pressedAt?: PressedAt }).pressedAt;

/** True of a control that takes a press where it stands: live and in sight (more than half of it, src/ui/compose.ts `unseen`). */
const pressable = (c: Control | undefined): boolean => c !== undefined && c.enabled && !c.unseen;
/** True of a control that stands whole in its list: in sight, cut at no side, its list asked to move no more for it. */
const whole = (c: Control | undefined): boolean => c !== undefined && !c.unseen && c.stop === undefined && c.reach === undefined;
const of = (laid: Composed, id: string): Control | undefined => laid.controls.find((c) => c.id === id);

/** The Settings at a Text size, the group that holds the Text size row shown; null where no group of the window shows it. */
function toTextSize(window: string, pct: number): Core | null {
  const core = makeCore(window);
  core.setTextSize(pct);
  core.openScreen('title', 'returning_main');
  core.act(GEAR);
  for (const tab of composed(core).controls.filter((c) => c.id.startsWith(TAB)).map((c) => c.id)) {
    core.act(tab);
    if (of(composed(core), MORE) !== undefined) return core;
  }
  return null;
}

/** The places of a control's list, from its top to its end, at which the control takes a press: walked by half the control's own height. */
function placesOf(core: Core, id: string): Places[] {
  const rest = composed(core);
  const control = of(rest, id);
  const list = rest.scrolls.find((sc) => sc.name === control?.list);
  if (control === undefined || list === undefined) return pressable(control) ? [{}] : [];
  const step = control.drawn.height > 0 ? control.drawn.height / HALF : list.rect.height / HALF;
  const found: Places[] = [];
  for (let at = 0; ; at = Math.min(list.over, at + step)) {
    const stood = { [list.name]: at };
    if (pressable(of(composed(core, stood), id))) found.push(stood);
    if (at >= list.over) break;
  }
  return found;
}

describe('O65: the arrow of the Text size row that a press steps stands whole in its list after the press (GAME-PLAN-settings.md l.18, l.40, l.297)', () => {
  for (const window of WINDOWS) {
    const sizes = textScales().map(pctOf);
    // Each step of the row: its `more` arrow from each size but the last, its `less` arrow from each but the first.
    const steps = [...sizes.slice(0, -1).map((pct, i) => ({ id: MORE, from: pct, to: sizes[i + 1]! })), ...sizes.slice(1).map((pct, i) => ({ id: LESS, from: pct, to: sizes[i]! }))];
    it(`${window}: at every place of the list from which an arrow of the row takes a press, after the press the arrow pressed stands whole in the list and the row's other arrow takes a press`, () => {
      const lost: string[] = [];
      let asked = 0;
      for (const step of steps) {
        const core = toTextSize(window, step.from);
        expect(core, `${window}: a group of the Settings shows the Text size row at ${step.from}`).not.toBeNull();
        const places = placesOf(core!, step.id);
        expect(places.length, `${window}, ${step.id} at ${step.from}: the arrow takes a press at some place of its list`).toBeGreaterThan(0);
        for (const stood of places) {
          core!.setTextSize(step.from);
          expect(core!.act(step.id), `${window}, ${step.id} at ${step.from}: the press is taken`).toBe('screen');
          expect(core!.store.textSizePct(), `${window}, ${step.id} at ${step.from}: the size steps`).toBe(step.to);
          const after = composed(core!, stood);
          const named = pressedAt?.(step.id, after.controls, stood) ?? null;
          const shown = composed(core!, named ?? stood);
          const at = `${step.id} from ${step.from} to ${step.to}, the list at ${Object.values(stood).map(Math.round).join(', ') || 'rest'}`;
          asked += 1;
          const other = step.id === MORE ? LESS : MORE;
          if (!whole(of(shown, step.id))) lost.push(`${at}: the arrow pressed does not stand whole in its list`);
          else if (!pressable(of(shown, other)) && of(shown, other)?.enabled === true) lost.push(`${at}: the row's other arrow takes no press`);
          else if (pressedAt !== undefined && pressedAt(step.id, shown.controls, named ?? stood) !== null) lost.push(`${at}: the word asks more once the list stands where it named`);
        }
      }
      console.log(`pressed-brought: ${window}: ${asked} presses of the row's arrows, ${lost.length} left the arrow pressed out of its list's sight`);
      expect(lost, `${window}: ${lost.length} of ${asked} presses`).toEqual([]);
      expect(typeof pressedAt, 'the lists\' roads name the word the page asks after a press (src/app/inputs/lists.ts `pressedAt`)').toBe('function');
    }, PRESSED_BROUGHT_MS);
  }
});

/** The two screens of the Codex that lay a row of chips (the Bestiary's land row, the Armoury's sections). */
const CHIP_SCREENS = [BESTIARY, 'codex_armoury'] as const;
/** The share of a chip this file lays outside the row's edge: a finger still reaches a chip more than half in sight. The test's own. */
const OUTSIDE = 1 / (HALF + HALF);
/** The rows of a composing that move sideways by themselves. */
const sideways = (laid: Composed): Scroll[] => laid.scrolls.filter((sc) => sc.axis === 'x' && sc.lead === undefined && sc.over > 0);
/** How far a control reaches into a fade the composing tells on its row's window: 0 where it stands clear of both sides. */
function underFade(laid: Composed, row: Scroll, c: Control): number {
  let under = 0;
  for (const item of laid.items) {
    const fade = item.fade;
    if (fade === undefined || fade.rect.x !== row.rect.x || fade.rect.y !== row.rect.y || fade.rect.width !== row.rect.width) continue;
    under = Math.max(under, fade.rect.x + fade.left - c.drawn.x, c.drawn.x + c.drawn.width - (fade.rect.x + fade.rect.width - fade.right));
  }
  return under;
}
/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;

describe('O2663: a chip of a row that moves sideways, pressed while the row\'s edge cuts it, stands whole and clear of the fade after the press (LR247 (19); LR489 (107) (b))', () => {
  for (const window of WINDOWS) {
    it(`${window}: at each Text size, every chip of the Codex's rows that a place of its row cuts within a finger's reach is brought whole into the row's view by the word of a press, clear of the fade told there`, () => {
      const lost: string[] = [];
      let asked = 0;
      for (const screen of CHIP_SCREENS) for (const scale of textScales()) {
        const pct = pctOf(scale);
        const path = roadTo(window, pct, screen);
        const rest = composed(walked(window, pct, path));
        for (const row of sideways(rest)) {
          for (const chip of rest.controls.filter((c) => c.list === row.name)) {
            // The places of the row at which its edge cuts a share of this chip: its right edge, and its left.
            const right = chip.drawn.x + chip.drawn.width * (1 - OUTSIDE) - (row.rect.x + row.rect.width);
            const left = chip.drawn.x + chip.drawn.width * OUTSIDE - row.rect.x;
            for (const place of [right, left]) {
              if (place <= 0 || place > row.over) continue;
              const stood = { [row.name]: place };
              const core = walked(window, pct, path);
              const under = of(composed(core, stood), chip.id);
              // A finger reaches it, and the row's edge cuts it: else this place is no case of the row.
              if (under === undefined || !pressable(under) || under.stop === undefined) continue;
              if (core.act(chip.id) !== 'screen' || core.screen().id !== screen) continue;
              const after = composed(core, stood);
              const named = pressedAt?.(chip.id, after.controls, stood) ?? null;
              const shown = composed(core, named ?? stood);
              const now = of(shown, chip.id);
              const at = `${screen}, Text size ${pct}, "${row.name}" at ${Math.round(place)} of ${Math.round(row.over)} px, ${chip.id}`;
              asked += 1;
              if (!whole(now)) lost.push(`${at}: the chip pressed does not stand whole in its row`);
              else if (underFade(shown, shown.scrolls.find((sc) => sc.name === row.name)!, now!) > NEAR) lost.push(`${at}: the chip pressed stands ${underFade(shown, shown.scrolls.find((sc) => sc.name === row.name)!, now!)} px under the fade told there`);
              else if (pressedAt !== undefined && pressedAt(chip.id, shown.controls, named ?? stood) !== null) lost.push(`${at}: the word asks more once the row stands where it named`);
            }
          }
        }
      }
      console.log(`pressed-brought: ${window}: ${asked} presses of a cut chip, ${lost.length} left the chip pressed cut or under the fade`);
      expect(asked, `${window}: some chip of the Codex's rows is cut by a place of its row within a finger's reach`).toBeGreaterThan(0);
      expect(lost, `${window}: ${lost.length} of ${asked} presses`).toEqual([]);
      expect(typeof pressedAt, 'the lists\' roads name the word the page asks after a press (src/app/inputs/lists.ts `pressedAt`)').toBe('function');
    }, PRESSED_BROUGHT_MS);
  }
});
