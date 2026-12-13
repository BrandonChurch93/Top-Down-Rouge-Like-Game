import '../ui/fit/limit-loop';
// MAIN'S LOCK TIP UNDER THE MOUSE'S REST, THROUGH THE CORE (the keeper's rows O3256 and O3232; src/app/lock-tip.ts
// and its picks; src/app/core.ts `restOn`).
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.330, LR243 (3): "selecting the locked thing opens the `tooltip` part ...
// It closes on the next tap, or by Back, Escape or B ... With a mouse it also shows on hover; with a controller,
// on focus."
//
// WHAT IS HELD HERE, AND WHAT IS NOT. The focus's half is held by floor reader 7's two files
// (main-lock-tip-opens-on-focus, main-lock-tip-leaves-with-the-focus) and the page's half (the pointer's listener
// of src/app/game.ts, which no test of Node loads) by floor reader 3's tests/app/main-lock-tip-hover-check.mjs on
// the built page. This file holds what lies between: the rest of a MOUSE as the page tells it to the core, and
// the three picks of src/app/lock-tip.ts, on every window of the showcase and both locked doors.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NO_REST, restPress } from '../../src/app/lock-tip';
import { ABANDONED, EARNED, doorKey } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TITLE = 'title';
const TO_MAIN = 'menu.title.main_menu';
const SCREEN = 'main_menu';
const MOUSE = 'mouse';

/** A player with nothing earned and no ride saved, brought to Main by the Title's own button. */
function onMain(window: string) {
  const core: Core = makeCore(window);
  core.openScreen(TITLE, 'returning_main');
  const offMain = core.restOn(TO_MAIN, MOUSE);
  expect(core.act(TO_MAIN), `${window}: ${TO_MAIN}`).toBe('screen');
  expect(core.screen().id, `${window}: Main stands`).toBe(SCREEN);
  const words = (): string[] => composed(core).items.filter((i) => i.kind === 'text').map((i) => String((i as { text: unknown }).text));
  /** The tip of the view that stands; none where Main was shown anew and no view is made yet. */
  const tip = () => (core.view() as MainView | undefined)?.tip ?? null;
  /** A control of Main that is no locked door and takes a press: where the mouse rests "elsewhere". */
  const other = composed(core).controls.find((c) => c.enabled && !c.unseen && !EARNED.some((d) => doorKey(d) === c.id))!.id;
  return { core, words, tip, other, offMain };
}

describe('the lock tip of a locked door of Main under the rest of the mouse (LR243 (3): "With a mouse it also shows on hover")', () => {
  for (const window of WINDOWS) for (const door of EARNED) {
    const id = doorKey(door);
    const after = EARNED.find((d) => d !== door)!;

    it(`${window}, the ${door}: the mouse come to rest on the locked door opens its tip, at rest there it asks nothing more, and gone from it the tip leaves`, () => {
      const at = onMain(window);
      const plain = at.words();
      expect(at.offMain, `${window}: a rest told on the Title changes nothing`).toBe(false);
      expect(at.tip(), `${window}: no tip stands on a Main just come to`).toBeNull();
      expect(at.core.restOn(id, MOUSE), `${window}: the rest come onto the locked ${door} changes the screen`).toBe(true);
      expect(at.tip(), `${window}: the tip of the ${door} is open`).toBe(door);
      expect(at.words(), `${window}: the tip adds its line`).not.toEqual(plain);
      const tipped = at.words();
      expect(at.core.restOn(id, MOUSE), `${window}: the same rest told again changes nothing`).toBe(false);
      expect(at.words(), `${window}: and the words stand`).toEqual(tipped);
      expect(at.core.restOn(doorKey(after), MOUSE), `${window}: the rest gone to the locked ${after}`).toBe(true);
      expect(at.tip(), `${window}: one tip at a time, the ${after}'s`).toBe(after);
      expect(at.core.restOn(null, MOUSE), `${window}: the rest gone off every control`).toBe(true);
      expect(at.tip(), `${window}: no tip is left open`).toBeNull();
      expect(at.words(), `${window}: the words are Main's with no tip`).toEqual(plain);
      expect(at.core.screen().id, `${window}: Main stands`).toBe(SCREEN);
    }, TEST_MS);

    it(`${window}, the ${door}: the door keeps the mouse, the middle of the door as Main lays it with no tip lies on the door as laid with its tip open`, () => {
      const at = onMain(window);
      const boxOf = () => composed(at.core).controls.find((c) => c.id === id && c.enabled && !c.unseen)?.hit;
      const plain = boxOf();
      expect(plain, `${window}: the locked ${door} takes a press`).toBeDefined();
      const mid = { x: plain!.x + plain!.width / 2, y: plain!.y + plain!.height / 2 };
      at.core.restOn(id, MOUSE);
      expect(at.tip(), `${window}: the tip of the ${door} is open`).toBe(door);
      // The control the page would tell at that point: the inner one where two lie over each other (src/app/game.ts `tellMouseRest`).
      const under = [...composed(at.core).controls].reverse().find((c) => c.enabled && !c.unseen && mid.x >= c.hit.x && mid.y >= c.hit.y && mid.x < c.hit.x + c.hit.width && mid.y < c.hit.y + c.hit.height);
      expect(under?.id, `${window}: the control under the mouse that has not moved, the tip open`).toBe(id);
    }, TEST_MS);

    it(`${window}, the ${door}: the form the rest brings is one the core named ahead (\`restForms\`), held by this window, and none is named off Main`, () => {
      const core: Core = makeCore(window);
      core.openScreen(TITLE, 'returning_main');
      expect(core.restForms(), `${window}: on the Title no form is named`).toEqual([]);
      const at = onMain(window);
      const ahead = at.core.restForms();
      expect(ahead.length, `${window}: a form for each locked door`).toBe(EARNED.length);
      expect(ahead, `${window}: none of them the form that stands`).not.toContain(at.core.screen().moment);
      at.core.restOn(id, MOUSE);
      expect(ahead, `${window}: the form Main stands on with the tip of the ${door} open`).toContain(at.core.screen().moment);
    }, TEST_MS);

    it(`${window}, the ${door}: Back puts away a tip the rest opened, and the mouse that has not moved opens it no more until it has left and come again`, () => {
      const at = onMain(window);
      at.core.restOn(id, MOUSE);
      expect(at.tip(), `${window}: the tip of the ${door} is open`).toBe(door);
      expect(at.core.act(BACK), `${window}: Back`).toBe('screen');
      expect(at.tip(), `${window}: Back put the tip away`).toBeNull();
      expect(at.core.screen().id, `${window}: Main stands, Back went nowhere`).toBe(SCREEN);
      expect(at.core.restOn(id, MOUSE), `${window}: the rest that has not changed opens nothing`).toBe(false);
      expect(at.tip(), `${window}: the tip stays away`).toBeNull();
      at.core.restOn(at.other, MOUSE);
      expect(at.core.restOn(id, MOUSE), `${window}: the rest come onto the door anew`).toBe(true);
      expect(at.tip(), `${window}: the tip of the ${door} is open again`).toBe(door);
    }, TEST_MS);

    it(`${window}, the ${door}: THE PICK, a press on the door whose tip the rest opened keeps the tip, the tip then stays when the mouse leaves, and the next press puts it away`, () => {
      const at = onMain(window);
      at.core.restOn(id, MOUSE);
      expect(at.core.act(id), `${window}: a press on the locked ${door} under the mouse is taken`).toBe('screen');
      expect(at.tip(), `${window}: the tip is kept by that press`).toBe(door);
      at.core.restOn(at.other, MOUSE);
      expect(at.tip(), `${window}: a tip a press holds stays when the mouse leaves ("It closes on the next tap, or by Back")`).toBe(door);
      at.core.restOn(id, MOUSE);
      expect(at.core.act(id), `${window}: the next press on the door`).toBe('screen');
      expect(at.tip(), `${window}: puts the tip away`).toBeNull();
    }, TEST_MS);

    // MEASURED red on the built page (tests/app/notice-tap-check.mjs, the wide window, Dec 11, 2026, 11:45 PM MT) and
    // here before its cure: the core went on naming a door "opened by a rest alone" after that tip had been put
    // away, so a tip the player then opened by a click was kept by the next click, which did nothing.
    it(`${window}, the ${door}: a tip the rest opened and that was put away is forgotten: opened anew by a press alone, the next press on the door puts it away`, () => {
      const at = onMain(window);
      at.core.restOn(id, MOUSE);
      expect(at.core.act(BACK), `${window}: Back`).toBe('screen');
      expect(at.tip(), `${window}: Back put the tip away`).toBeNull();
      expect(at.core.act(id), `${window}: a press on the locked ${door}, the mouse not moved`).toBe('screen');
      expect(at.tip(), `${window}: the press opened the tip`).toBe(door);
      expect(at.core.act(id), `${window}: the next press on the door`).toBe('screen');
      expect(at.tip(), `${window}: puts the tip away, as a tip a press opened is`).toBeNull();
      // The same where Main is shown anew from outside with the rest's tip open (the page checks' road, `openLive`).
      at.core.restOn(at.other, MOUSE);
      at.core.restOn(id, MOUSE);
      expect(at.tip(), `${window}: the rest come anew opens the tip`).toBe(door);
      at.core.openLive(SCREEN);
      expect(at.tip(), `${window}: Main shown anew bears no tip`).toBeNull();
      expect(at.core.act(id), `${window}: a press on the locked ${door} of the Main shown anew`).toBe('screen');
      expect(at.tip(), `${window}: opens the tip`).toBe(door);
      expect(at.core.act(id), `${window}: the next press on the door`).toBe('screen');
      expect(at.tip(), `${window}: puts it away`).toBeNull();
    }, TEST_MS);

    it(`${window}, the ${door}: on a page that only shows (a screen opened from outside, \`openScreen\`) a rest asks nothing of the Main under it`, () => {
      const at = onMain(window);
      const shown = at.core.screen().moment;
      at.core.openScreen(SCREEN, shown ?? undefined);
      expect(at.core.restOn(id, MOUSE), `${window}: the rest on the locked ${door} of a Main that only shows changes nothing`).toBe(false);
      expect(at.core.restForms(), `${window}: and no form is named ahead`).toEqual([]);
      expect(at.core.screen().moment, `${window}: the moment shown stands`).toBe(shown);
    }, TEST_MS);

    it(`${window}, the ${door}: THE PICK, a tip opened by a press alone stays under a mouse that moves off, and a press elsewhere on Main puts it away`, () => {
      const at = onMain(window);
      expect(at.core.act(id), `${window}: a press on the locked ${door}, no rest told`).toBe('screen');
      expect(at.tip(), `${window}: the tip is open`).toBe(door);
      expect(at.core.restOn(null, MOUSE), `${window}: the mouse off every control changes nothing`).toBe(false);
      expect(at.tip(), `${window}: the tip stays`).toBe(door);
      const view = at.core.view() as MainView;
      expect(restPress(view, NO_REST, at.other, 'focus', BACK).press, `${window}: a move of the focus off it asks for Back`).toBe(BACK);
    }, TEST_MS);

    it(`${window}, the ${door}: THE PICK, while the packs' notice stands a rest opens no tip`, () => {
      const at = onMain(window);
      const view: MainView = { ...(at.core.view() as MainView), notice: { key: ABANDONED, vars: {} } };
      for (const by of [MOUSE, 'focus'] as const) expect(restPress(view, NO_REST, id, by, BACK).press, `${window}: the rest of the ${by} on the locked ${door} beside a notice presses nothing`).toBeNull();
      expect(restPress({ ...view, notice: undefined } as MainView, NO_REST, id, MOUSE, BACK).press, `${window}: with no notice it presses the door`).toBe(id);
    }, TEST_MS);
  }
});
