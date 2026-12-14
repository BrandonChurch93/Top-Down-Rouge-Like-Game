// THE CAPS OF THE BANISH PROMPT'S TWO BUTTONS BEAR THE LETTERS OF THE CONTROLLER'S FAMILY
// (my own find of Dec 13, 2026, by a read of every cap of the carried files against
// src/ui/device-caps.ts `lettersOf`: under a PlayStation controller the prompt's BANISH showed the letter its
// file was laid with, A, and its CANCEL the letter B).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254: "On-screen prompts always display the active device
// family's short label"; its table l.258: Confirm is Enter or Space, A, Cross, A (east face); l.259: Back is
// Esc, B, Circle, B (south face). game-plan/SCREENS-run.md l.1051: inside the Banish confirmation box Back
// activates `Cancel`.
//
// WHAT STOOD: src/ui/binders/level_up.ts `bindCaps` shows of each button's pair of caps the one the ruling
// asks and sets no letters, by a pick written when the app told no make of controller apart. The app tells
// them apart now (src/app/cap-words.ts `capWords`: Back's and Confirm's letters by the family, for the
// controller alone), and the screen's one line after its binder (src/ui/device-caps.ts `bindScreenCaps`)
// names no action for a cap that stands alone on a button under no line.
//
// WHAT IS HELD HERE, by the whole road of a screen (src/ui/bound.ts `bound`: the binder, then the screen's one
// line), on every built file of the prompt that holds caps:
//   1. CONTROL: such files are carried, each button holds a controller's cap, and none bears the made letters;
//   2. a controller leading, with the app's word of both fixed buttons: Back's cap on CANCEL bears the letters
//      said of Back wherever the ring stands, the confirm's cap on BANISH the letters said of Confirm under
//      the ring;
//   3. a controller leading and no word of the two, or no word of the caps at all: both keep the letters of
//      their file;
//   4. a word of the other device is written on no cap: the keys' word with a controller leading, the
//      controller's with the keys leading. Held on the binder alone: by the whole road the screen's one line
//      draws no cap of the other device than the app's word names (src/ui/device-caps.ts l.148 to l.150), so
//      there no cap stands at all (MEASURED by this file's first ride, Dec 13, 2026, 8:03 PM MT), and the
//      app says the prompt's fact and the caps' word of one device (src/app/game.ts l.1849, l.1851;
//      src/app/cap-words.ts `capWords`).
// WHOSE WORD EACH CAP IS. On CANCEL: Back's (the plan's table l.259; SCREENS-run.md l.1051). On BANISH:
// Confirm's (the table l.258). The letters of each are the app's, said for the controller by its family
// (src/app/cap-words.ts l.42: `back` and `confirm` of what it says of the caps; l.29 to l.30: for the
// controller alone, the keys' two are not remapped). No letter of a cap is typed here: the app's word is
// given as made letters that no file bears, and what a file lays is read from the file.
// No word of the game and no number of it is typed: letters and names are read from the files; the buttons
// are named by their text keys.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { HandOverlay, State } from '../../src/sim/contract/index';
import { each } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/level_up';
import { BUILT } from '../../src/ui/binders/remap_keys';
import { bound } from '../../src/ui/bound';
import { DEVICE_PARTS } from '../../src/ui/device-caps';
import type { DeviceCaps } from '../../src/ui/device-caps';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import type { RunFacts } from '../../src/ui/run-moments';
import { makeCore, toHand } from '../app/helpers';
import { carried } from './binders/g2-kit';
import type { Carried } from './binders/g2-kit';
import { READS_FILES_MS } from './fit/patience';
import { ready } from './warning-walk';

const PROMPT = 'banish_confirm';
const NONE = 0;
/** The two buttons of the prompt, by their words' keys: Back's (game-plan/SCREENS-run.md l.1051) and the confirm's. */
const BACK = 'run.card.cancel';
const CONFIRM = 'run.card.banish_confirm';
const DEVICES = Object.keys(DEVICE_PARTS) as DeviceCaps['by'][];
const [KEYS, PAD] = DEVICES as [DeviceCaps['by'], DeviceCaps['by']];
type Caps = NonNullable<RunFacts['promptCaps']>;
/** Letters no file bears, for the clause that the app's word is written. */
const MARK = 'marked', MARK_2 = 'marked too';

/** A cap of a button, as the built files name it (pipeline/compose/moments/banish_confirm.py). */
const capName = (button: LayoutElement, by: DeviceCaps['by']): string => `${button.name} cap ${by}`;
const button = (elements: LayoutElement[], key: string): LayoutElement => {
  const found = [...each(elements)].filter((el) => el.text_key === key).pop();
  if (found === undefined) throw new Error(`no button of ${key}`);
  return found;
};
const capOf = (elements: LayoutElement[], key: string, by: DeviceCaps['by']): LayoutElement | undefined => (button(elements, key).children ?? []).find((kid) => kid.name === capName(button(elements, key), by));
/** The letters that stand on the two buttons: of each cap shown, Back's button first. */
const standing = (elements: LayoutElement[]): string[][] => [BACK, CONFIRM].map((key) => DEVICES.flatMap((by) => { const cap = capOf(elements, key, by); return cap === undefined || cap.hidden === true ? [] : [cap.text!]; }));
/** The letters a file lays on a button's cap of a device. */
const laid = (of: Carried, key: string, by: DeviceCaps['by']): string => capOf(of.file.elements, key, by)!.text!;
const said = (by: DeviceCaps['by'], back: string | null, confirm: string | null): DeviceCaps => ({ by, words: {}, back, confirm });

describe('the caps of the Banish prompt bear the letters the app says of Back and of Confirm', () => {
  let dealt: State;
  let ui: RunUi;
  const all = carried(PROMPT);
  const capped = all.filter((of) => of.moment.endsWith(BUILT) && capOf(of.file.elements, BACK, PAD) !== undefined);
  /** The prompt bound by the whole road of a screen: the fact of its caps, and what the app says of the caps (undefined: nothing). */
  const road = (of: Carried, caps: Caps, word: DeviceCaps | undefined): LayoutElement[] => {
    const state = structuredClone(dealt);
    (state.run.overlay as HandOverlay).banishAsk = NONE;
    const { deviceCaps: _was, ...rest } = ui as RunUi & { deviceCaps?: DeviceCaps };
    const facts = { ...rest, promptCaps: caps, ...(word === undefined ? {} : { deviceCaps: word }) } as unknown as RunUi;
    const sibling = (moment: string): Carried['file'] | null => all.find((other) => other.moment === moment && other.family === of.family && other.size === of.size)?.file ?? null;
    return bound(PROMPT, of.file, state, facts, true, sibling, undefined, undefined, of.moment).elements;
  };
  /** The prompt bound by its binder alone, before the screen's one line. */
  const alone = (of: Carried, caps: Caps, word: DeviceCaps): LayoutElement[] => {
    const state = structuredClone(dealt);
    (state.run.overlay as HandOverlay).banishAsk = NONE;
    const elements = structuredClone(of.file.elements);
    bind(elements, { screen: PROMPT, state, ui: { ...ui, promptCaps: caps, deviceCaps: word } as unknown as RunUi, file: of.file });
    return elements;
  };

  beforeAll(async () => {
    await ready();
    const core = makeCore();
    toHand(core);
    dealt = core.state()!;
    ui = core.ui();
  }, READS_FILES_MS);

  it('1. CONTROL: built files of the prompt hold a cap of each device on each of the two buttons, and none bears the made letters', () => {
    expect(capped.length).toBeGreaterThan(NONE);
    for (const of of capped) for (const key of [BACK, CONFIRM]) for (const by of DEVICES) {
      expect(capOf(of.file.elements, key, by), `${of.name}: the cap of ${by} on ${key}`).toBeDefined();
      expect([MARK, MARK_2], `${of.name}: the cap of ${by} on ${key}`).not.toContain(laid(of, key, by));
    }
  }, READS_FILES_MS);

  it('2. a controller leading, with the app\'s word of both: Back\'s cap bears Back\'s letters wherever the ring stands, the confirm\'s cap Confirm\'s under the ring', () => {
    for (const of of capped) {
      expect([of.name, standing(road(of, { by: PAD, on: CONFIRM }, said(PAD, MARK, MARK_2)))]).toEqual([of.name, [[MARK], [MARK_2]]]);
      expect([of.name, standing(road(of, { by: PAD, on: BACK }, said(PAD, MARK, MARK_2)))]).toEqual([of.name, [[MARK], []]]);
      expect([of.name, standing(road(of, { by: PAD, on: null }, said(PAD, MARK, MARK_2)))]).toEqual([of.name, [[MARK], []]]);
    }
  }, READS_FILES_MS);

  it('3. a controller leading and no word of the two, or no word of the caps at all: both keep the letters of their file', () => {
    for (const of of capped) for (const word of [said(PAD, null, null), undefined]) {
      expect([of.name, standing(road(of, { by: PAD, on: CONFIRM }, word))]).toEqual([of.name, [[laid(of, BACK, PAD)], [laid(of, CONFIRM, PAD)]]]);
    }
  }, READS_FILES_MS);

  it('4. a word of the other device is written on no cap: by the binder alone the cap of the device that leads keeps the letters of its file', () => {
    for (const of of capped) for (const [leads, other] of [[PAD, KEYS], [KEYS, PAD]] as const) {
      expect([of.name, leads, standing(alone(of, { by: leads, on: CONFIRM }, said(other, MARK, MARK_2)))]).toEqual([of.name, leads, [[laid(of, BACK, leads)], [laid(of, CONFIRM, leads)]]]);
    }
  }, READS_FILES_MS);
});
