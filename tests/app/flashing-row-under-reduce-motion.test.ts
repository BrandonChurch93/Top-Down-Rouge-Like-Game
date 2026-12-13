// THE FLASHING ROW SAYS WHAT THE PLAYER GETS WHILE REDUCE MOTION IS ACTIVE (the lead's ruling fr7q of Dec 10,
// 2026, 8:51 PM MT, a working pick, on floor reader 7's reading that under Reduce motion Flashing can be set
// back to ON):
//   "the scene stays as built (reduced where the saved choice is on; off kept). What is owed is the row: it
//   must say what the player gets. It shows the reduced value, marked as the shakes row is marked; ON takes no
//   press while Reduce Motion is active; OFF can always be chosen; the saved choice returns when Reduce Motion
//   ends. New words on the row are a pick to mark in your record with these lines."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He turns Reduce motion on. The Flashing row turns to `Reduced`
// with no word of why, and lets him step it back to `On`: the row then says On and the fight gives him
// Reduced all the same. He turns Reduce motion off again, and Flashing stays at Reduced: the On he had chosen
// is gone for good, though he never touched the row.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.36: "Defaults to `reduced` under Reduce Motion unless set
// `off`"; l.96: "Defaults `flashing` to `reduced` (if player had `on`; keeps `off` if player chose `off`)";
// l.95, the shakes row: "Slider shows `0 (Reduce Motion)` (`menu.settings.shake_reduced`, LR396) while active".
//
// PICKS OF THIS FILE, MARKED (the ruling names no words and no test of the mark):
//   (a) "marked as the shakes row is marked" is STRUCK by the lead's ruling fr7zzz of Dec 12, 2026, 4:09 PM MT:
//       "the row shows the plain word of the value in force with no mark (the made line fits in none of the
//       113 files of the fit measure)". Held here in its place: while Reduce Motion is active the words drawn on
//       the row do not carry the name of the Reduce motion row. The words of the shakes row stay the ground of
//       what such a mark is (the case of the letters is not held).
//   (b) "ON takes no press" is read on the row's step toward the first choice: the control takes no press on
//       the composed screen, and a press of it changes nothing.
//   (c) "the saved choice returns" is read at the end alone: once Reduce Motion is not active the store holds
//       the choice the player had and the row says it. What the store holds meanwhile is the cure's.
// UNDO: this file out.
//
// NOT HELD HERE: the scene (tests/app/flashing-word.test.ts holds the word told to it; the level's own scene
// needs a browser); a player who had chosen `reduced` himself (the ruling has no line of whether his row is
// marked); what stepping back from Off gives while Reduce Motion is active; the save file on the disk; a page.
//
// No number of the game is typed here. The choices are the plan's rows' own, in the plan's order
// (src/ui/settings-rows.ts); what is typed is the head of a choice's text key and the form of a row's label
// key, as the Settings' binder has them (src/ui/binders/settings.ts, `CHOICE`, `LABEL`).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { listsFor } from '../../src/app/inputs/intents';
import { SHAKE, lessControl, moreControl } from '../../src/ui/binders/settings';
import { choiceAt, settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The limit of a test of this file: it reads the carried files of one window's Settings. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const FLASHING = 'flashing';
/** The setting that asks Reduce Motion (the Settings' binder names it for the shakes row). */
const MOTION = SHAKE.by;
const TAB = 'menu.settings.group_';
const choice = (name: string): ChoiceRow => { const row = settingRow(name); if (row?.kind !== 'choice') throw new Error(`${name} is no choice`); return row; };
/** The three choices of Flashing in the plan's order: all of it, the reduced, none. */
const [FULL, CALM, NONE] = choice(FLASHING).choices as [string, string, string];
/** The words of a choice, and of a row's label (src/ui/binders/settings.ts, `CHOICE`, `LABEL`). */
const said = (word: string): string => words(`menu.settings.choice.${word}`).toLowerCase();
const labelOf = (setting: string): string => words(`menu.settings.${setting}.label`).toLowerCase();
/** The mark of the shakes row: the name of the Reduce motion row, which its forced words carry. */
const MARK = labelOf(MOTION);

/** A press on a control: only on one that takes a press on the screen that stands. */
function tap(core: Core, id: string, at: string): void {
  const on = core.screen();
  expect(composed(core).controls.some((c) => c.id === id && c.enabled), `${at}: ${id} takes a press on ${on.id}/${on.moment}`).toBe(true);
  expect(core.act(id), `${at}: ${id}`).toBe('screen');
}
/** The Settings on the group that holds the Flashing row, opened by presses. */
function opened(window: string, at: string): Core {
  const core = makeCore(window);
  tap(core, SETTINGS, at);
  for (const tab of composed(core).controls.filter((c) => c.id.startsWith(TAB)).map((c) => c.id)) {
    tap(core, tab, at);
    if (composed(core).controls.some((c) => c.id === lessControl(FLASHING))) return core;
  }
  throw new Error(`${at}: no group of the Settings holds the Flashing row`);
}
/** The screen with the list moved so that a control stands in its window, as the keys and the pad bring it. */
function broughtTo(core: Core, id: string): ReturnType<typeof composed> {
  const first = composed(core);
  const lists = listsFor(first.controls.find((c) => c.id === id), {});
  return lists === null ? first : composed(core, lists);
}
/** The box a control is drawn in. */
type Box = ReturnType<typeof composed>['controls'][number]['drawn'];
/** The two ends of the Flashing row as they stand, and the words drawn on the row (every word whose middle stands at the height of its two ends: its name, its value, a mark), in small letters. */
function row(core: Core, at: string): { toFull: boolean; toNone: boolean; says: string } {
  const now = broughtTo(core, lessControl(FLASHING));
  const less = now.controls.find((c) => c.id === lessControl(FLASHING)), more = now.controls.find((c) => c.id === moreControl(FLASHING));
  expect(less, `${at}: the row's step toward its first choice`).toBeDefined();
  expect(more, `${at}: the row's step toward its last choice`).toBeDefined();
  const ends: Box[] = [less!.drawn, more!.drawn];
  const top = Math.min(...ends.map((b) => b.y)), foot = Math.max(...ends.map((b) => b.y + b.height));
  // The window of the list that holds the row: a word beside the list (a group's tab on the rail) is none of the row's.
  const frame = now.scrolls.find((sc) => sc.name === less!.list)?.rect;
  const says = now.items
    .filter((item) => item.kind === 'text')
    .filter((item) => { const x = item.rect.x + item.rect.width / 2, y = item.rect.y + item.rect.height / 2; return y > top && y < foot && (frame === undefined || (x > frame.x && x < frame.x + frame.width)); })
    .map((item) => (item.kind === 'text' ? item.text : ''))
    .join(' ').toLowerCase();
  return { toFull: less!.enabled, toNone: more!.enabled, says };
}
/** Whether words carry a phrase, word for word (`on` is no part of `motion`). */
function carries(says: string, phrase: string): boolean {
  const split = (text: string): string[] => text.split(/[^\p{L}\p{N}]+/u).filter((w) => w !== '');
  const all = split(says), part = split(phrase);
  return part.length > 0 && all.some((_, i) => part.every((w, k) => all[i + k] === w));
}
/** The two ways Reduce Motion comes to be active and ends (GAME-PLAN-settings.md l.89): the player's word on its row, and the device's ask where his word leaves it to the device. */
const WAYS = [
  { name: 'set on by its row', begin: (core: Core, at: string): void => motion(core, true, at), end: (core: Core, at: string): void => motion(core, false, at) },
  { name: 'asked by the device', begin: (core: Core): void => core.setDeviceReduceMotion(true), end: (core: Core): void => core.setDeviceReduceMotion(false) },
] as const;
/** Reduce Motion asked by its own row until it is, or is not, active; the presses a player makes. */
function motion(core: Core, active: boolean, at: string): void {
  const many = choice(MOTION).choices.length;
  for (let i = 0; i < many && core.options().reduceMotion !== active; i += 1) {
    const step = broughtTo(core, moreControl(MOTION)).controls.find((c) => c.id === moreControl(MOTION))?.enabled === true ? moreControl(MOTION) : lessControl(MOTION);
    expect(core.act(step), `${at}: ${step}`).toBe('screen');
  }
  expect(core.options().reduceMotion, `${at}: Reduce Motion active`).toBe(active);
}

describe('the Flashing row says what the player gets while Reduce Motion is active (GAME-PLAN-settings.md l.36, l.95, l.96; the lead\'s ruling fr7q)', () => {
  it('the ground: the row has its three choices, the data starts on the first, and the words of the forced shakes row carry the name of the Reduce motion row', () => {
    expect(new Set([FULL, CALM, NONE]).size).toBe(choice(FLASHING).choices.length);
    expect(choiceAt(choice(FLASHING), choice(FLASHING).default)).toBe(choice(FLASHING).choices.indexOf(FULL));
    expect(MARK.trim()).not.toBe('');
    expect(carries(words(SHAKE.words).toLowerCase(), MARK), `the words of the forced shakes row carry "${MARK}"`).toBe(true);
    for (const word of [FULL, CALM, NONE]) expect(said(word).trim(), `the words of ${word}`).not.toBe('');
    expect(WINDOWS.length).toBeGreaterThan(0);
  }, TEST_MS);

  for (const window of WINDOWS) {
    it(`${window}: with Reduce Motion not active the row says the player's own choice, with no mark, and steps as a row does`, () => {
      const at = `${window}, Reduce Motion not active`;
      const core = opened(window, at);
      motion(core, false, at);
      expect(core.store.setting(FLASHING), at).toBe(FULL);
      const first = row(core, at);
      expect(carries(first.says, said(FULL)), `${at}: the row (it says "${first.says}")`).toBe(true);
      expect(carries(first.says, MARK), `${at}: the row (it says "${first.says}")`).toBe(false);
      expect([first.toFull, first.toNone], `${at}: the steps that take a press, toward the first choice and toward the last`).toEqual([false, true]);
      tap(core, moreControl(FLASHING), at);
      expect(core.store.setting(FLASHING), at).toBe(CALM);
      const second = row(core, at);
      expect(carries(second.says, said(CALM)), `${at}: the row (it says "${second.says}")`).toBe(true);
      expect(carries(second.says, MARK), `${at}: the player's own reduced bears no mark of Reduce Motion while it is not active (it says "${second.says}")`).toBe(false);
      expect([second.toFull, second.toNone], `${at}: the steps that take a press`).toEqual([true, true]);
    }, TEST_MS);

    for (const way of WAYS) {
      /** The Settings on the Flashing row with the saved choice the first and Reduce Motion active by this way. */
      const active = (at: string): Core => {
        const core = opened(window, at);
        expect(core.options().reduceMotion, `${at}: before`).toBe(false);
        expect(core.store.setting(FLASHING), `${at}: the saved choice before`).toBe(FULL);
        way.begin(core, at);
        expect(core.options().reduceMotion, `${at}: Reduce Motion active`).toBe(true);
        return core;
      };

      it(`${window}, Reduce Motion ${way.name}: the row shows the reduced value, and the scene is told it`, () => {
        const at = `${window}, Reduce Motion ${way.name}, the saved choice ${FULL}`;
        const core = active(at);
        const now = row(core, at);
        expect(carries(now.says, said(CALM)), `${at}: the row shows the reduced value (it says "${now.says}")`).toBe(true);
        expect(core.flashing(), `${at}: the word the scene is told`).toBe(CALM);
      }, TEST_MS);

      it(`${window}, Reduce Motion ${way.name}: the row shows the plain word of the value in force, with no mark`, () => {
        const at = `${window}, Reduce Motion ${way.name}, the saved choice ${FULL}`;
        const now = row(active(at), at);
        expect(carries(now.says, MARK), `${at}: the row bears no mark (it says "${now.says}")`).toBe(false);
      }, TEST_MS);

      it(`${window}, Reduce Motion ${way.name}: ON takes no press`, () => {
        const at = `${window}, Reduce Motion ${way.name}, the saved choice ${FULL}`;
        const core = active(at);
        expect(row(core, at).toFull, `${at}: the step toward ${FULL} takes a press`).toBe(false);
        expect(core.act(lessControl(FLASHING)), `${at}: a press of the step toward ${FULL}`).toBe('none');
        expect(core.flashing(), `${at}: the word the scene is told after that press`).toBe(CALM);
        const after = row(core, at);
        expect(carries(after.says, said(CALM)), `${at}: the row after that press (it says "${after.says}")`).toBe(true);
        expect(carries(after.says, said(FULL)), `${at}: the row after that press (it says "${after.says}")`).toBe(false);
      }, TEST_MS);

      it(`${window}, Reduce Motion ${way.name}: OFF can be chosen, and the row says it`, () => {
        const at = `${window}, Reduce Motion ${way.name}, OFF chosen`;
        const core = active(at);
        expect(row(core, at).toNone, `${at}: the step toward ${NONE} takes a press`).toBe(true);
        for (let i = 0; i < choice(FLASHING).choices.length && core.flashing() !== NONE; i += 1) tap(core, moreControl(FLASHING), at);
        expect(core.flashing(), `${at}: the word the scene is told`).toBe(NONE);
        expect(core.store.setting(FLASHING), `${at}: the store`).toBe(NONE);
        const now = row(core, at);
        expect(carries(now.says, said(NONE)), `${at}: the row (it says "${now.says}")`).toBe(true);
      }, TEST_MS);

      it(`${window}, Reduce Motion ${way.name}: the saved choice returns when it ends`, () => {
        const at = `${window}, Reduce Motion ${way.name} and ended, the saved choice ${FULL}`;
        const core = active(at);
        way.end(core, at);
        expect(core.options().reduceMotion, `${at}: Reduce Motion ended`).toBe(false);
        expect(core.store.setting(FLASHING), `${at}: the store once Reduce Motion is not active`).toBe(FULL);
        expect(core.flashing(), `${at}: the word the scene is told once Reduce Motion is not active`).toBe(FULL);
        const now = row(core, at);
        expect(carries(now.says, said(FULL)), `${at}: the row (it says "${now.says}")`).toBe(true);
        expect(carries(now.says, MARK), `${at}: the row bears no mark once Reduce Motion is not active (it says "${now.says}")`).toBe(false);
      }, TEST_MS);

      it(`${window}, Reduce Motion ${way.name}: a player who chose OFF keeps it through Reduce Motion and after`, () => {
        const at = `${window}, Reduce Motion ${way.name}, the saved choice ${NONE}`;
        const core = opened(window, at);
        expect(core.options().reduceMotion, `${at}: before`).toBe(false);
        for (let i = 0; i < choice(FLASHING).choices.length && core.store.setting(FLASHING) !== NONE; i += 1) tap(core, moreControl(FLASHING), at);
        expect(core.store.setting(FLASHING), at).toBe(NONE);
        for (const [stage, turn] of [['active', way.begin], ['ended', way.end]] as const) {
          turn(core, at);
          expect(core.options().reduceMotion, `${at}: Reduce Motion ${stage}`).toBe(stage === 'active');
          expect(core.store.setting(FLASHING), `${at}, Reduce Motion ${stage}: the store`).toBe(NONE);
          expect(core.flashing(), `${at}, Reduce Motion ${stage}: the word the scene is told`).toBe(NONE);
          const now = row(core, at);
          expect(carries(now.says, said(NONE)), `${at}, Reduce Motion ${stage}: the row (it says "${now.says}")`).toBe(true);
        }
      }, TEST_MS);
    }
  }
});
