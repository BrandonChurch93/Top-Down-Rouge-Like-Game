// ONE PRESS OF THE FLASHING ROW WHILE REDUCE MOTION IS ACTIVE DOES WHAT THE ROW SHOWS (row O2936; beside
// tests/app/flashing-row-under-reduce-motion.test.ts, which stays as it is ruled).
//
// THE RULING (the lead's fr7q of Dec 10, 2026, 8:51 PM MT, a working pick): "It shows the reduced value ...; ON
// takes no press while Reduce Motion is active; OFF can always be chosen; the saved choice returns when Reduce
// Motion ends."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. The cure keeps his own choice in the store while Reduce Motion is
// active (the screens' second helper's pick for src/app/core.ts, Dec 12, 2026), so the store holds the first
// choice while the row shows the second. He presses the row's step toward its last choice, once. If that
// press steps from the stored choice and not from the word shown, the store goes to the second choice, the row
// says the same word as before, and the press has done nothing he can see; he needs a second press to reach
// the last choice. The ruled file does not hold it: it presses in a loop until the scene is told the last
// choice, and is green on either.
//
// WHAT IS HELD. With the saved choice the first and Reduce Motion active, by each of its two ways, in each
// window: ONE press of the step toward the last choice, and the scene is told the last choice, the store holds
// it and the row says it.
//
// A PICK OF THIS FILE, MARKED: "one press back from the last choice gives the second". The ruling has no line
// of what stepping back from the last choice gives while Reduce Motion is active (the ruled file names it NOT
// HELD). It is held here as what is built and kept: the Settings' binder steps from the word shown and stops
// at the second choice while Reduce Motion is active (src/ui/binders/settings.ts, `press`, `shownAt`,
// `calmHolds`; held at the binder by tests/ui/binders/settings.test.ts, by its owner's word of Dec 12, 2026,
// 4:49 PM MT). Here it is held through the core. UNDO: the cases named "one press back" out.
// UNDO of the file: this file out.
//
// NOT HELD HERE: what the ruled file holds; the scene; what the row gives once Reduce Motion ends after a
// press made meanwhile; the save file on the disk; a page.
//
// No number of the game is typed here. The choices are the plan's rows' own, in the plan's order
// (src/ui/settings-rows.ts); what is typed is the head of a choice's text key, as the Settings' binder has it
// (src/ui/binders/settings.ts, `CHOICE`).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { listsFor } from '../../src/app/inputs/intents';
import { SHAKE, lessControl, moreControl } from '../../src/ui/binders/settings';
import { settingRow } from '../../src/ui/settings-rows';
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
/** The words of a choice (src/ui/binders/settings.ts, `CHOICE`). */
const said = (word: string): string => words(`menu.settings.choice.${word}`).toLowerCase();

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

describe('one press of the Flashing row while Reduce Motion is active does what the row shows (GAME-PLAN-settings.md l.36, l.96; the lead\'s ruling fr7q)', () => {
  it('the ground: the row has its three choices and there are windows to read', () => {
    expect(new Set([FULL, CALM, NONE]).size).toBe(choice(FLASHING).choices.length);
    for (const word of [FULL, CALM, NONE]) expect(said(word).trim(), `the words of ${word}`).not.toBe('');
    expect(said(NONE)).not.toBe(said(CALM));
    expect(WINDOWS.length).toBeGreaterThan(0);
  }, TEST_MS);

  for (const window of WINDOWS) {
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
      /** The same, after ONE press of the step toward the last choice. */
      const pressedOnce = (at: string): Core => {
        const core = active(at);
        const before = row(core, at);
        expect(carries(before.says, said(CALM)), `${at}: the row before the press (it says "${before.says}")`).toBe(true);
        expect(before.toNone, `${at}: the step toward ${NONE} takes a press`).toBe(true);
        tap(core, moreControl(FLASHING), at);
        return core;
      };

      it(`${window}, Reduce Motion ${way.name}: one press toward the last choice gives it: the scene, the store and the row`, () => {
        const at = `${window}, Reduce Motion ${way.name}, the saved choice ${FULL}, one press toward ${NONE}`;
        const core = pressedOnce(at);
        expect(core.flashing(), `${at}: the word the scene is told`).toBe(NONE);
        expect(core.store.setting(FLASHING), `${at}: the store`).toBe(NONE);
        const now = row(core, at);
        expect(carries(now.says, said(NONE)), `${at}: the row (it says "${now.says}")`).toBe(true);
        expect(carries(now.says, said(CALM)), `${at}: the row no longer says the word it said (it says "${now.says}")`).toBe(false);
        expect(now.toNone, `${at}: the step toward ${NONE} takes a press at the last choice`).toBe(false);
      }, TEST_MS);

      it(`${window}, Reduce Motion ${way.name}: one press back from the last choice gives the second, and the first takes no press (a pick, marked at the head)`, () => {
        const at = `${window}, Reduce Motion ${way.name}, the saved choice ${FULL}, one press toward ${NONE} and one back`;
        const core = pressedOnce(at);
        expect(core.store.setting(FLASHING), `${at}: the store after the first press`).toBe(NONE);
        tap(core, lessControl(FLASHING), at);
        expect(core.flashing(), `${at}: the word the scene is told`).toBe(CALM);
        expect(core.store.setting(FLASHING), `${at}: the store`).toBe(CALM);
        const now = row(core, at);
        expect(carries(now.says, said(CALM)), `${at}: the row (it says "${now.says}")`).toBe(true);
        expect(carries(now.says, said(NONE)), `${at}: the row (it says "${now.says}")`).toBe(false);
        expect([now.toFull, now.toNone], `${at}: the steps that take a press, toward the first choice and toward the last`).toEqual([false, true]);
      }, TEST_MS);
    }
  }
});
