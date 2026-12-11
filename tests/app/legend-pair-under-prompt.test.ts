// ROW O3076: UNDER A PROMPT OVER THE PAUSE THE KEY LEGEND NAMES A CONTROL THAT IS DEAD THERE, AND ITS KEY DOES
// ANOTHER THING (floor reader 8's finding; measured on main 567ee9a4, Dec 11, 2026, 4:54 AM and 11:58 AM MT).
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.329, LR242 (5): "On the computer the key legend names the key with the
// word"; game-plan/GAME-PLAN-settings.md l.289, the row "Pause and Leave/Restart confirm", its keyboard cell:
// "`Esc`/`P` resumes or cancels confirm (LR59)".
//
// WHAT A PLAYER MEETS on the computer: the Pause carries a key legend, a cap with a word beside it. A prompt
// over the Pause (Restart, Leave, End the run) lays the Pause under itself, its legend with it. Under the
// prompt the legend still pairs the cap of Escape with the word of the Pause's RESUME; RESUME takes no press
// there, and the key cancels the prompt back to the Pause (l.289) while the ride stays paused. So the page says
// one thing and the key does another.
//
// THE FIRST RULE HELD HERE names NO word, so it stands under every cure (another word beside the cap, the
// control made live, the pair left out):
//   for each pair of the legend that the page DRAWS and whose word names a control of the file laid,
//   (a) that control takes a press, and
//   (b) the key its cap bears does what a press of that control does.
// Held on the app's real core and the screens composed as the page composes them (tests/app/helpers.ts
// `composed`), on two cores made alike and brought to the same place by the same presses: one is pressed on
// the control, the other is sent the key by the readers of the page (src/app/inputs/keyboard.ts `capCode` and
// `keyIntent`, src/app/inputs/intents.ts `takeIntent`); a second's steps after, the two are compared.
//   CONTROL  the Pause alone, each window with its keyboard: the pair of RESUME is drawn, RESUME takes a press,
//            and the key and the press both set the ride going. The rule is asked there on a pair that stands,
//            so a reading of the pairs that found none would be red.
//   (1)-(3)  each prompt over the Pause, each such window: the rule.
//   (4)      the windows of touch: the rule, on whatever pair is drawn there (none today, which is logged).
// RED ON MAIN in (1)-(3): the pair is drawn, RESUME takes no press, and the key leaves the page on the Pause.
//
// THE SECOND RULE, THE WORD (the lead's word fr8r209 of Dec 11, 2026, 1:12 PM MT: "CANCEL. The plan ...: Esc and
// P resume or cancel the confirm (settings l.288), and the destructive prompts open with the focus on Cancel
// (l.316). So under leave_prompt, end_run_confirm and restart_confirm the legend reads Esc CANCEL, and no pair
// names a control that does nothing"; the lines stand at l.289 and l.316 of game-plan/GAME-PLAN-settings.md on
// main 567ee9a4):
//   (5)      under each of the three prompts, each window with its keyboard: the legend draws the cap of Escape
//            once, and the word drawn beside it is the word of the prompt's own Cancel, which is live there.
//   Its CONTROL: on the Pause alone the same reader reads the word of RESUME beside that cap.
// The word is not typed: it is read from the control the three prompts carry (`run.pause.leave_cancel`), and
// the cap of Escape is the cap the Pause's pair of RESUME bears. A cure that leaves the pair out holds the
// first rule and fails this one: the lead's word is that the legend reads it.
// RED ON MAIN in (5): the word beside the cap is RESUME's.
//
// THE LARGER TEXT SIZES: each Text size the window's rule names beyond the first has files of its own for the
// Pause and the three prompts (src/ui/layouts/<screen>/<moment>_computer_t<size>.json), so a cure laid in the
// first size's files alone would leave a player who reads at a larger size with the old pair. Both rules are
// asked again at each such size, with the setting Text size set as the Settings set it.
//   (6)      each larger Text size, each window with its keyboard: the CONTROL on the Pause alone, and under
//            each of the three prompts the first rule and the second.
// RED ON MAIN in (6): as in (1)-(3) and (5), at each larger size.
// NOT HELD HERE: the pairs whose word names no control (Enter CONFIRM); the controller-lost panel over the
// Pause and over a prompt (rows O2974 and O3091); the caps of a controller; a page that reads only (row
// O3034); real keys, the built page, a browser.
// No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent } from '../../src/app/inputs/keyboard';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { controlId, takesPress } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { LIVE_SCREENS } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, layoutFile, makeCore, quietField, SEED, stepTo, WINDOW_NAMES, windowOf } from './helpers';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows that have their own keyboard (src/app/core.ts: "a touch window has what was told it"). */
const KEYED = WINDOWS.filter((name) => !windowOf(name).touch);
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
const RESUME = 'run.pause.resume';
/** The Cancel the three prompts carry, by its control's name (src/ui/layouts/<prompt>/: the element CANCEL). */
const CANCEL = 'run.pause.leave_cancel';
const HALF = 2;
/** The setting Text size, by its name in the store (src/app/store.ts `NAME.text`). */
const TEXT_SIZE = 'text_size_pct';
/** The Text sizes beyond the first, as the setting holds them (src/ui/window-rule.ts `textScales`; tests/app/helpers.ts `composed`). */
const LARGER = textScales().slice([null].length).map((scale) => pctOf(scale));
/** The prompts over the Pause, each by the presses that open it from the Pause (the controls' names). */
const PROMPTS: Readonly<Record<string, readonly string[]>> = {
  restart_confirm: ['run.pause.restart'],
  leave_prompt: ['run.pause.leave'],
  end_run_confirm: ['run.pause.leave', 'run.pause.leave_end_btn'],
};

interface Pair { cap: LayoutElement; word: LayoutElement; key: string }
/** The legend's pairs as a file carries them: in a group that is no control, a plate with its letters and the bare word of a text key just after it. */
function pairsOf(file: LayoutFile): Pair[] {
  const out: Pair[] = [];
  (function read(list: readonly LayoutElement[]): void {
    for (const group of list) {
      const kids = group.children ?? [];
      if (!takesPress(group)) kids.forEach((word, i) => {
        const cap = kids[i - 1];
        if (cap === undefined || cap.part === undefined || cap.text === undefined || cap.role !== undefined) return;
        if (word.text_key === undefined || word.part !== undefined || word.role !== undefined || word.children !== undefined) return;
        out.push({ cap, word, key: word.text_key });
      });
      read(kids);
    }
  })(file.elements);
  return out;
}
/** The ids the controls of a file are pressed by. */
function controlsOf(file: LayoutFile): Set<string> {
  const out = new Set<string>();
  (function read(list: readonly LayoutElement[]): void {
    for (const el of list) { if (takesPress(el)) out.add(controlId(el, 0)); read(el.children ?? []); }
  })(file.elements);
  return out;
}
/** The carried file of the screen showing, at the Text size the store holds (tests/app/helpers.ts `composed` takes the same). */
const carried = (core: Core): LayoutFile => layoutFile(core.screen().id, core.screen().moment ?? core.screen().id, core.layout().family, textScales().find((scale) => pctOf(scale) === core.store.textSizePct()));
const isText = (item: Item): item is Extract<Item, { kind: 'text' }> => item.kind === 'text';
/** How often the page draws a line. */
const drawn = (core: Core, text: string): number => composed(core).items.filter(isText).filter((item) => item.text === text).length;
/** The pairs the page draws on the screen showing whose word names a control of the file laid. */
function drawnPairs(core: Core): Pair[] {
  const file = carried(core);
  const controls = controlsOf(file);
  return pairsOf(file).filter((pair) => controls.has(pair.key) && drawn(core, words(pair.key)) > 0 && drawn(core, pair.cap.text!) > 0);
}

type Rect = Item['rect'];
const midX = (rect: Rect): number => rect.x + rect.width / HALF;
const midY = (rect: Rect): number => rect.y + rect.height / HALF;
/** The middle of `inner` stands in `outer`. */
const within = (inner: Rect, outer: Rect): boolean => midX(inner) >= outer.x && midX(inner) <= outer.x + outer.width && midY(inner) >= outer.y && midY(inner) <= outer.y + outer.height;
/**
 * The words the page draws beside a cap: for each cap of the kit (src/ui/cap-lines.ts `KEY_CAPS`) that bears
 * `cap`, the first word drawn after it on its own row that stands on no cap.
 */
function besideCap(core: Core, cap: string): string[] {
  const all = composed(core).items.filter((item) => item.alpha > 0);
  const texts = all.filter(isText);
  const caps = all.filter((item) => !isText(item) && item.piece !== undefined && KEY_CAPS.some((begin) => item.piece!.part.startsWith(begin)));
  const bearing = caps.filter((plate) => texts.some((word) => word.text === cap && within(word.rect, plate.rect)));
  return bearing.map((plate) => {
    const after = texts
      .filter((word) => !caps.some((other) => within(word.rect, other.rect)))
      .filter((word) => midY(word.rect) >= plate.rect.y && midY(word.rect) <= plate.rect.y + plate.rect.height && midX(word.rect) > plate.rect.x + plate.rect.width)
      .sort((a, b) => a.rect.x - b.rect.x);
    return after[0]?.text ?? '';
  });
}
/** The cap of Escape as the Pause's file carries it: the cap of its pair of RESUME. */
function capOfResume(window: string, size?: number): string {
  const pair = pairsOf(carried(onPrompt(window, null, size))).find((p) => p.key === RESUME);
  expect(pair, `${window}: the Pause carries a pair of RESUME`).toBeDefined();
  return pair!.cap.text!;
}

/** A core on the Pause of its first ride, a prompt opened over it where one is asked, at a larger Text size where one is asked. */
function onPrompt(window: string, prompt: string | null, size?: number): Core {
  const core = makeCore(window, SEED, quietField);
  if (size !== undefined) { core.store.setSetting(TEXT_SIZE, size); expect(core.store.textSizePct(), 'the Text size the store holds').toBe(size); }
  expect(core.act(RIDE)).not.toBe('none');
  stepTo(core, HUD);
  core.step();
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  for (const press of prompt === null ? [] : PROMPTS[prompt]!) { expect(core.act(press), press).not.toBe('none'); core.step(); }
  expect(core.screen().id).toBe(prompt ?? PAUSE);
  return core;
}
/** Where a core stands a second's steps on: its screen, whether its ride is paused, and how far the ride's clock went. */
function after(core: Core, from: number): { screen: string; moment: string | null; paused: boolean; went: boolean } {
  for (let n = 0; n < core.data.stepHz; n += 1) core.step();
  const state = core.state();
  return { screen: core.screen().id, moment: core.screen().moment ?? null, paused: state !== null && state.run.pause !== null, went: state !== null && state.clock.tick > from };
}
/** The key a cap bears, sent as the page sends it on a screen that is neither the ride nor a hand (src/app/game.ts `ground`: a page). */
function sendKey(core: Core, cap: string): void {
  const code = capCode(cap);
  expect(code, `the cap "${cap}" is a key's`).not.toBeNull();
  expect(LIVE_SCREENS, 'the screen is no screen of the ride').not.toContain(core.screen().id);
  const intent = keyIntent(code!, 'page');
  if (intent !== null) takeIntent(core, new Focus(), composed(core).controls, intent);
}

/** THE RULE on a window and a place: returns the pairs it was asked on. */
function holdsRule(window: string, prompt: string | null, size?: number): string[] {
  const at = `${window}${size === undefined ? '' : `, Text size ${size}`}, ${prompt ?? 'the Pause alone'}`;
  const pairs = drawnPairs(onPrompt(window, prompt, size));
  for (const pair of pairs) {
    const word = words(pair.key);
    const pressed = onPrompt(window, prompt, size);
    const keyed = onPrompt(window, prompt, size);
    const from = pressed.state()!.clock.tick;
    expect(keyed.state()!.clock.tick, 'the two cores stand alike').toBe(from);
    // (a) the control the pair names takes a press. Each part of the rule is asked whatever the other says (`soft`).
    const control = composed(pressed).controls.find((c) => c.id === pair.key);
    expect.soft(control?.enabled ?? false, `${at}: the legend draws "${pair.cap.text}" beside "${word}", and the control "${word}" is live`).toBe(true);
    expect.soft(pressed.act(pair.key), `${at}: the legend draws "${pair.cap.text}" beside "${word}", and "${word}" takes a press`).not.toBe('none');
    // (b) the key the cap bears does what the press does.
    sendKey(keyed, pair.cap.text!);
    expect.soft(after(keyed, from), `${at}: the key "${pair.cap.text}" does what a press of "${word}" does`).toEqual(after(pressed, from));
  }
  return pairs.map((pair) => pair.key);
}

describe('row O3076, the first rule: a pair the key legend draws names a control that takes a press, and its key does what that press does', () => {
  it('CONTROL: the showcase has a window with its own keyboard and a window of touch', () => {
    expect(KEYED.length).toBeGreaterThan(0);
    expect(TOUCH.length).toBeGreaterThan(0);
  });

  for (const window of KEYED) {
    it(`${window}, the Pause alone (CONTROL): the pair of RESUME is drawn, RESUME takes a press, and the key and the press both set the ride going`, () => {
      expect(holdsRule(window, null)).toEqual([RESUME]);
      const core = onPrompt(window, null);
      const from = core.state()!.clock.tick;
      expect(core.act(RESUME)).not.toBe('none');
      const then = after(core, from);
      expect(then.paused, 'the ride is paused no more').toBe(false);
      expect(then.went, 'and its clock goes').toBe(true);
    }, RIDES_LOOP_MS);

    for (const prompt of Object.keys(PROMPTS)) {
      it(`${window}, ${prompt}: each pair drawn under the prompt names a control that takes a press there, and its key does what that press does`, () => {
        const asked = holdsRule(window, prompt);
        console.log(`[O3076] ${window}, ${prompt}: the rule was asked on ${asked.length === 0 ? 'no pair (none is drawn)' : asked.map((key) => `"${words(key)}"`).join(', ')}`);
      }, RIDES_LOOP_MS);
    }
  }

  for (const window of TOUCH) {
    it(`${window}, the Pause and each prompt over it: the rule, on whatever pair is drawn there`, () => {
      for (const prompt of [null, ...Object.keys(PROMPTS)]) {
        const asked = holdsRule(window, prompt);
        console.log(`[O3076] ${window}, ${prompt ?? 'the Pause alone'}: the rule was asked on ${asked.length === 0 ? 'no pair (none is drawn)' : asked.map((key) => `"${words(key)}"`).join(', ')}`);
      }
    }, RIDES_LOOP_MS);
  }
});

describe('row O3076, the second rule, the word (fr8r209): under a prompt over the Pause the legend reads the word of the prompt\'s Cancel beside the cap of Escape', () => {
  for (const window of KEYED) {
    it(`${window}, the Pause alone (CONTROL): the legend draws the cap of Escape once, and the word read beside it is RESUME's`, () => {
      expect(besideCap(onPrompt(window, null), capOfResume(window))).toEqual([words(RESUME)]);
      expect(words(CANCEL), 'the Cancel has a word of its own').not.toBe(words(RESUME));
    }, RIDES_LOOP_MS);

    for (const prompt of Object.keys(PROMPTS)) {
      it(`${window}, ${prompt}: the legend draws the cap of Escape once, and the word beside it is the word of the prompt's Cancel, which is live`, () => {
        const cap = capOfResume(window);
        const core = onPrompt(window, prompt);
        expect.soft(composed(core).controls.find((c) => c.id === CANCEL)?.enabled ?? false, `${window}, ${prompt}: the prompt's Cancel ("${words(CANCEL)}") is live`).toBe(true);
        expect.soft(besideCap(core, cap), `${window}, ${prompt}: the words the legend draws beside "${cap}"`).toEqual([words(CANCEL)]);
      }, RIDES_LOOP_MS);
    }
  }
});

describe('row O3076, the larger Text sizes: both rules hold at each size the window\'s rule names beyond the first', () => {
  it('CONTROL: the window\'s rule names Text sizes beyond the first', () => {
    expect(LARGER.length).toBeGreaterThan(0);
  });

  for (const window of KEYED) for (const size of LARGER) {
    it(`${window}, Text size ${size}, the Pause alone (CONTROL): the first rule is asked on the pair of RESUME, and the word read beside the cap of Escape is RESUME's`, () => {
      expect(holdsRule(window, null, size)).toEqual([RESUME]);
      expect(besideCap(onPrompt(window, null, size), capOfResume(window, size))).toEqual([words(RESUME)]);
    }, RIDES_LOOP_MS);

    for (const prompt of Object.keys(PROMPTS)) {
      it(`${window}, Text size ${size}, ${prompt}: each pair drawn names a control that takes a press and its key does that press; the word beside the cap of Escape is the word of the prompt's Cancel`, () => {
        holdsRule(window, prompt, size);
        const cap = capOfResume(window, size);
        const core = onPrompt(window, prompt, size);
        expect.soft(composed(core).controls.find((c) => c.id === CANCEL)?.enabled ?? false, `${window}, Text size ${size}, ${prompt}: the prompt's Cancel ("${words(CANCEL)}") is live`).toBe(true);
        expect.soft(besideCap(core, cap), `${window}, Text size ${size}, ${prompt}: the words the legend draws beside "${cap}"`).toEqual([words(CANCEL)]);
      }, RIDES_LOOP_MS);
    }
  }
});
