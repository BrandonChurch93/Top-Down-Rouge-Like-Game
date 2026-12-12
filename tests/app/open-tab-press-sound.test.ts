// A PRESS ON THE TAB THAT STANDS OPEN SOUNDS NO PADLOCK (the app's builder's row of Dec 10, 2026, 6:28 PM MT, "no
// button looks live and does nothing"; floor reader 6's walk: 26 presses on a tab of the group already shown, in
// the Store, the Outfitter and the Codex, that core.act answers with nothing).
//
// THE PRESS ITSELF IS RIGHT AS IT STANDS: the open tab is drawn as the open one (the part `tab` in its state
// `selected`, the control `picked`; game-plan/SCREENS-menus.md l.235, "selected gold `BESTIARY`"; l.521, "the
// selected tab's plate carries no rivets; selecting a tab never changes its width or moves its label"), and its
// press changes nothing (src/ui/binders/codex_armoury.ts `tabStep`, "its own tab stays").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He taps the gold tab he stands on and hears the padlock: the dull
// double clunk of a thing that is locked. Nothing is locked and no line says why.
//
// THE PLAN. game-plan/SOUND.md l.1495, U017 "Locked or disabled control pressed": "The press does nothing and a
// lock line or the lock `tooltip` shows why"; l.2210, the uses of U017, names no tab. l.1489, U011 "Tab
// changed": "Another tab is chosen and the grid or list under it changes"; l.2204, its uses. No row of the
// table of uses gives a sound to a press on the open tab.
//
// WHY, by reading: src/app/sound-signals.ts `pressed` sends the line of the padlock for every press that took
// nothing on a control with a role (its PICK on l.2210); the open tab is such a control.
//
// WHAT IS HELD HERE, under Node, with no page: on every screen one press from Main that draws tabs, each tab
// is opened and then pressed again; the second press leaves it the open one (stands today) and sends no line of
// the padlock (red today). A press that opens a tab sends no padlock either (stands today).
// The word the page hands the core of a control drawn as the open one (src/app/sound-signals.ts `roleAmong`,
// `drawnOpen`) is held by its own test below.
// NOT HELD HERE: what a player hears on the built page; a core no page stands over, which reads the carried
// file (`roleOn`) and is told of no open one; the Outfitter, which no press of Main opens.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { drawnOpen, lineName, roleAmong } from '../../src/app/sound-signals';
import type { Moves } from '../../src/sound/count';
import { SoundSession } from '../../src/sound/session';
import type { Signal } from '../../src/sound/triggers';
import { EARNED } from '../../src/ui/binders/main_menu';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, toDefeat, windowOf } from './helpers';

/** The limit of a test of this file: the long one rides one ride to its end and presses the tabs of a few screens. */
const TEST_MS = RIDES_LOOP_MS;
/** More gold than any price: a purse a test can buy from, not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
const WINDOW = 'wide';
const TAB = 'tab';
const MAIN = 'main_menu';
/** The padlock's line, as lineName gives it: the trigger, a space, the key (tests/app/sound-lines.test.ts). */
const PADLOCK = lineName({ trigger: 'app.press', key: 'locked' });

/** A session that keeps what it was sent. */
class Kept extends SoundSession {
  readonly sent: Signal[] = [];
  override signal(signal: Signal): Moves { this.sent.push(signal); return super.signal(signal); }
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const tabs = (core: Core) => composed(core).controls.filter((c) => c.enabled && c.role === TAB);

/** A store that holds a profile that has ridden once and ended its ride, with gold and Main's earned doors (tests/app/no-dead-control.test.ts, `profile`). */
async function profile(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves });
  core.act(RIDE);
  while (core.screen().id !== 'hud') core.step();
  core.step();
  toDefeat(core);
  expect(core.state()!.run.end).not.toBeNull();
  await saves.changeAccount((draft) => { Object.assign(draft, { gold: RICH, doors: [...EARNED] }); });
  await settled(saves);
  return map;
}

/** A page that saves on a copy of the store, brought to Main by the Title's own way, its sound kept. */
async function atMain(kept: Map<string, string>): Promise<{ core: Core; ear: Kept }> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)) });
  await saves.open();
  const ear = new Kept();
  const core: Core = createCore({ window: windowOf(WINDOW), seed: SEED, saves, sounds: ear, roleOf: (control) => roleAmong(composed(core).controls, control) });
  core.act(MAIN_MENU);
  expect(core.screen().id).toBe(MAIN);
  return { core, ear };
}

describe('a press on the tab that stands open sounds no padlock (SOUND.md l.1495, U017; l.2210)', () => {
  it('every tab of the screens one press from Main: opened, then pressed again', async () => {
    const kept = await profile();
    const doors = composed((await atMain(kept)).core).controls.filter((c) => c.enabled).map((c) => c.id);
    const pressed: string[] = [];
    const taken: string[] = [];
    const closed: string[] = [];
    const spoke: string[] = [];
    const clunks: string[] = [];
    const opening: string[] = [];
    for (const door of doors) {
      const { core, ear } = await atMain(kept);
      core.act(door);
      const screen = core.screen().id;
      if (screen === MAIN) continue;
      for (const tab of tabs(core).map((c) => c.id)) {
        const before = ear.sent.length;
        const was = tabs(core).find((c) => c.id === tab)?.picked === true;
        core.act(tab);
        if (!was && ear.sent.slice(before).map(lineName).includes(PADLOCK)) opening.push(`${screen} ${tab}`);
        if (tabs(core).find((c) => c.id === tab)?.picked !== true) continue;
        const from = ear.sent.length;
        const place = `${core.screen().id}/${core.screen().moment} ${tab}`;
        pressed.push(place);
        const took = core.act(tab);
        const lines = [...new Set(ear.sent.slice(from).map(lineName))].join(', ');
        if (took !== 'none') taken.push(`${place} (${lines})`);
        else if (lines !== '') spoke.push(`${place} (${lines})`);
        if (tabs(core).find((c) => c.id === tab)?.picked !== true) closed.push(place);
        if (ear.sent.slice(from).map(lineName).includes(PADLOCK)) clunks.push(place);
      }
    }
    // Said, not judged: the Settings lay their group again under a press on the open group, the Store and the Codex take nothing.
    console.log(`open tabs pressed again: ${pressed.length} (${pressed.join('; ')}); of them the core took: ${taken.length} (${taken.join('; ')})`);
    expect(pressed.length, 'the walk met tabs').toBeGreaterThan(0);
    expect(closed, 'the open tab stays the open one under its own press').toEqual([]);
    expect(opening, 'a press that opens a tab sounds no padlock').toEqual([]);
    expect(clunks, 'a press on the open tab sounds no padlock').toEqual([]);
    expect(spoke, 'a press on the open tab that the core took nothing of sends nothing at all (the PICK of `pressed`)').toEqual([]);
  }, TEST_MS);

  it('the word of a control among those drawn: its role alone, and told as the open one where it is drawn picked', () => {
    const drawn = [{ id: 'open', role: TAB, picked: true }, { id: 'other', role: TAB }, { id: 'bare', picked: true }];
    expect(drawnOpen(roleAmong(drawn, 'open'))).toBe(true);
    expect(roleAmong(drawn, 'other')).toBe(TAB);
    expect(drawnOpen(roleAmong(drawn, 'other'))).toBe(false);
    expect(roleAmong(drawn, 'bare'), 'a control with no role has no word').toBeNull();
    expect(drawnOpen(null)).toBe(false);
  }, TEST_MS);
});
