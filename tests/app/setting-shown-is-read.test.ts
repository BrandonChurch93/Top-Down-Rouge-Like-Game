// A SETTING A PLAYER CAN CHANGE IS READ BY THE GAME (the lead's order fr7m of Dec 10, 2026, 7:00 PM MT: "go on
// reading the Settings screens as a player meets them, a failing test for each fault"; the app's builder's row of
// 6:28 PM MT the same day: "no button looks live and does nothing").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays with a controller. Settings, Controls shows `Controller
// vibration`, On. No hit, no boss slam, no chest and no evolution shakes his controller. He switches the row Off
// and On again: the switch moves, its sound plays, the save keeps his choice and carries it in his save code,
// and nothing in the game is other than it was. The row looks live and does nothing.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.53, `gamepad_vibration`: "Enables controller rumble on hits, boss
// slams, chest opens and evolutions; inactive when hardware has no haptics." game-plan/BALANCE-feel.md l.530:
// "Enables controller rumble on hits, chests, and boss slams". game-plan/GAME-PLAN-settings.md l.18: "Every setting
// takes effect immediately without restarting a run."
//
// WHY, by reading (the tree of 9cdf45d3). The name `gamepad_vibration` stands in src/data (the table, the words,
// the union of names) and in the composed lists of src/ui/layouts, and in no other file of src: nothing asks the
// store for it. No file of src names a way the Gamepad API shakes a controller (`vibrationActuator`,
// `hapticActuators`); the one haptic call of src is the phone's doorway (src/app/doorways/phone.ts), which the
// browser answers with nothing and which src/packs/proof alone calls.
//
// WHAT IS HELD HERE, under Node, with no page: every setting that stands as a control in some group of Settings,
// on some window of the showcase with something or nothing attached, is named in the code (not in a comment) of
// a file of the game that is neither the data nor a composed list. It is a reading of names, the least a
// setting that does something must pass.
// NOT HELD HERE: that a file that names a setting does with it what the plan says (each setting's own tests hold
// that); that a controller shakes (a built page with a controller alone shows it).
//
// The settings are those the screen itself shows. No setting and no number of the game is typed here.
import '../ui/fit/limit-loop';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, windowOf, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads every file of the game's code once and presses the tabs of Settings on each window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const GEAR = 'settings';
/** How a control of a setting's row is named: the setting after this, a stepper's end after it (src/ui/binders/settings.ts, `settingControl`). */
const OF_SETTING = /^setting:(\w+?)(?::\w+)?$/;
const SRC = join(import.meta.dirname, '..', '..', 'src');
/** The folder of src that holds what the plan says and no deed: the tables, the words, the names. The composed lists are no code (they end otherwise). */
const DATA = 'data';
const CODE = /\.ts$/;
const ATTACHED = [{ keyboard: false, controller: false }, { keyboard: true, controller: false }, { keyboard: false, controller: true }, { keyboard: true, controller: true }];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => { const p = join(dir, name); return statSync(p).isDirectory() ? files(p) : [p]; });
}
/** The code of a file with its comments taken out: a name in a comment reads nothing. */
const codeOf = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((line) => line.replace(/\/\/.*$/, '')).join('\n');

/** Every setting that stands as a control in some group of Settings, on some window, with something or nothing attached. */
function shown(): string[] {
  const out = new Set<string>();
  for (const window of WINDOWS) for (const attached of ATTACHED) {
    const core: Core = createCore({ window: windowOf(window), seed: SEED });
    core.setAttached(attached);
    expect(core.act(GEAR)).toBe('screen');
    const tabs = [...new Set(composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id)))];
    for (const tab of tabs) {
      core.act(tab);
      for (const c of composed(core).controls) { const m = OF_SETTING.exec(c.id); if (m !== null) out.add(m[1]!); }
    }
  }
  return [...out];
}

describe('a setting a player can change is read by the game', () => {
  const game = files(SRC).filter((f) => CODE.test(f) && relative(SRC, f).split(sep)[0] !== DATA);

  it('finds the code of the game and the settings the screen shows (stands today)', () => {
    expect(game.length).toBeGreaterThan(0);
    expect(shown().length).toBeGreaterThan(0);
  }, TEST_MS);

  it('each is named in the code of a file that is not the data', () => {
    const code = game.map((f) => codeOf(readFileSync(f, 'utf8')));
    const unread = shown().filter((setting) => { const name = new RegExp(`\\b${setting}\\b`); return !code.some((text) => name.test(text)); });
    expect(unread.map((setting) => `${setting}: a control of Settings, named by no code of the game outside src/${DATA}`)).toEqual([]);
  }, TEST_MS);
});
