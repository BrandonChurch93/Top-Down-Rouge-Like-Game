// THE FINGER'S REST ON THE OPEN HAND AND THE DETAIL ON DEMAND (kit/addenda/037-level-up-is-a-moment.md, rule 4:
// "the sheet over the card, wherever a finger rests on a card for `level_up_long_press_s`, on every shape. A
// long press never chooses, and lifting the finger closes the sheet"; the lead's order of Dec 6, 2026,
// 12:16 PM MT: the second screens helper draws the sheet from the fact `ui.handDetail`, the apps builder keeps
// "the rest of the finger and the fact").
//
// HELD HERE, on the page's core (the page's pointer hands it the control the finger landed on):
//  - a finger landed on a card or a tool of a hand that takes presses is held back (`handRest` true): nothing
//    is chosen at the landing. On anything else, and while the hand's gate is shut, it is not (false).
//  - the fact stands from the page step on which the finger has rested `level_up_long_press_s`, not before:
//    `{ card }` by the card's visible position, `{ tool }` by the tool's name in the layout.
//  - lifted before that (`handLift` says `tap`), the press is the player's to act; lifted after it (`read`),
//    nothing is chosen and the fact is gone.
//  - THE SECOND LINE of the hand's binder, `handDetail(elements, ctx, ui.handDetail)`: with the fact, the
//    picture the page lays holds more than the hand at rest; without it, the hand at rest.
// No number of the game is typed: the length is the setting's, in the steps of the contract's own count.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, composed, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
const TOOL = 'run.card.tool_';
const PAUSE = 'pause';
/** The windows of the showcase (config/showcase.json holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The page steps a finger rests before the detail stands. */
const rests = (): number => ticksOf(settingNumber('level_up_long_press_s'));

const page = (window: string, moment: boolean): Core => createCore({ window: windowOf(window), seed: SEED, ...(moment ? { handMoment: true } : {}) });
const control = (core: Core, test: (id: string) => boolean): { id: string; name: string } => {
  const found = composed(core).controls.find((c) => test(c.id));
  if (found === undefined) throw new Error(`The hand lays no such control: ${composed(core).controls.map((c) => c.id).join(', ')}`);
  return { id: found.id, name: found.name };
};
const picks = (core: Core): number => core.replay()!.inputs.filter((input) => input.type === 'pick').length;
/** The hand, open and taking presses. */
function atRest(window: string, moment: boolean): Core {
  const core = page(window, moment);
  core.act(RIDE);
  stepTo(core, HAND);
  // The gate of the moment, or the rules' own guard where no moment is counted.
  while ((core.ui().handMoment ?? null) !== null ? core.ui().handMoment!.name !== 'rest' : core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom) expect(core.step()).toBe(true);
  return core;
}

describe('the finger\'s rest on the open hand', () => {
  it.each([true, false])('a card (the moment counted: %s): held back at the landing, the fact from the step the rest is whole, and a long press never chooses', (moment) => {
    const core = atRest('phoneUpright', moment);
    const card = control(core, (id) => id === FIRST_CARD);
    const before = composed(core).items.length;
    expect(core.handRest(card), 'the finger on a card is held back').toBe(true);
    expect(rests()).toBeGreaterThan(1);
    for (let step = 1; step < rests(); step++) {
      expect(core.step()).toBe(true);
      expect(core.ui().handDetail ?? null, `page step ${step} of the rest`).toBeNull();
    }
    expect(composed(core).items.length).toBe(before);
    expect(core.step()).toBe(true);
    expect(core.ui().handDetail).toEqual({ card: 0 });
    expect(composed(core).items.length, 'the sheet is on the picture').toBeGreaterThan(before);
    // It stands while the finger does.
    expect(core.step()).toBe(true);
    expect(core.ui().handDetail).toEqual({ card: 0 });
    expect(core.handLift()).toBe('read');
    expect(core.ui().handDetail ?? null).toBeNull();
    expect(composed(core).items.length).toBe(before);
    expect(core.step()).toBe(true);
    expect(core.screen().id).toBe(HAND);
    expect(picks(core), 'a long press never chooses').toBe(0);
    // No finger rests: a lift says nothing.
    expect(core.handLift()).toBe('none');
  });

  it('a tap: lifted before the rest is whole, the press is the player\'s to act, and no fact ever stood', () => {
    const core = atRest('phoneUpright', true);
    const card = control(core, (id) => id === FIRST_CARD);
    expect(core.handRest(card)).toBe(true);
    for (let step = 1; step < rests(); step++) expect(core.step()).toBe(true);
    expect(core.ui().handDetail ?? null).toBeNull();
    expect(core.handLift()).toBe('tap');
    expect(picks(core), 'the core chose nothing by itself').toBe(0);
    expect(core.act(card.id)).not.toBe('none');
  });

  it.each(WINDOWS)('%s: a tool: the fact names the tool as the layout does, and its caption is on the picture', (window) => {
    const core = atRest(window, true);
    const tool = control(core, (id) => id.startsWith(TOOL));
    const before = composed(core).items.length;
    expect(core.handRest(tool)).toBe(true);
    for (let step = 0; step < rests(); step++) expect(core.step()).toBe(true);
    expect(core.ui().handDetail).toEqual({ tool: tool.name });
    expect(composed(core).items.length, `${window}: the caption is on the picture`).toBeGreaterThan(before);
    expect(core.handLift()).toBe('read');
    expect(composed(core).items.length).toBe(before);
    expect(core.screen().id).toBe(HAND);
  });

  it('what is no card and no tool is not held back; nor is a card while the hand\'s gate is shut', () => {
    const core = page('phoneUpright', true);
    core.act(RIDE);
    stepTo(core, HAND);
    expect(core.ui().handMoment?.name).toBe('entrance');
    // The card as the hand at rest lays it: on the entrance's first step no card stands yet.
    const card = control(atRest('phoneUpright', true), (id) => id === FIRST_CARD);
    expect(core.handRest(card), 'in the entrance').toBe(false);
    while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
    expect(core.handRest({ id: PAUSE, name: PAUSE }), 'Pause').toBe(false);
    expect(core.handLift()).toBe('none');
    for (let step = 0; step <= rests(); step++) expect(core.step()).toBe(true);
    expect(core.ui().handDetail ?? null).toBeNull();
  });

  it('the fact goes with the hand: a finger still down when the hand closes says nothing more', () => {
    const core = atRest('phoneUpright', true);
    const card = control(core, (id) => id === FIRST_CARD);
    expect(core.handRest(card)).toBe(true);
    for (let step = 0; step < rests(); step++) expect(core.step()).toBe(true);
    expect(core.ui().handDetail).toEqual({ card: 0 });
    // The keys choose under the finger.
    expect(core.act(card.id)).not.toBe('none');
    while (core.screen().id === HAND) expect(core.step()).toBe(true);
    expect(core.ui().handDetail ?? null).toBeNull();
    expect(core.handLift()).toBe('none');
  });
});
