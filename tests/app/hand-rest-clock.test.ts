// THE FINGER'S REST IS COUNTED BY THE CLOCK OF THE PAGE (the lead's order of Dec 7, 2026, 3:22 AM MT, on floor
// reader 6's table 28: "the 0.40 s may be counted in pictures drawn and not in time ... at 5 pictures a second
// a press of 732 ms still chose the card and no sheet showed. ORDERED: the hold is counted by the clock of the
// page; one test on a slow page, red first"; his YES of 3:33 AM: "counted in the seconds of the pictures").
// THE SETTING that holds the time of the long press is `level_up_long_press_s` (kit/addenda/037, rule 4: "the
// sheet over the card, wherever a finger rests on a card for `level_up_long_press_s`").
//
// WHAT WAS WRONG, READ: the core counted the rest in the steps of the page's loop (src/app/core.ts `restStep`),
// and a picture longer than `sim_max_frame_dt_s` steps no more than that much of the rules' time
// (src/sim/loop/accumulator.ts `frame`): on a slow page the steps fall behind the clock, the sheet opens late,
// and a press longer than the setting is still a tap.
//
// HELD HERE, on the page's core, with a page that draws SLOW pictures (the page tells the core the seconds the
// finger has rested, at each picture and at the lift: `handRested`, `handLift(seconds)`):
//  - the sheet stands at the first picture at which the finger has rested the setting's time by the clock;
//    HOW FAR OVER THE SETTING A SLOW PAGE MAY OPEN IT: by less than one picture of the page (the sheet is drawn
//    by a picture; at the lift itself nothing is over: the next line);
//  - a finger lifted after the setting's time chooses nothing, whether or not a picture came to show the sheet;
//  - a finger lifted before it is a tap, as it was, however few steps the page took;
//  - a page that tells no clock (a test, the driven drive) counts steps as before: tests/app/hand-rest.test.ts.
// No number of the game is typed: the times are the settings', the slowness is the test's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { SEED, composed, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
const WINDOW = 'phoneUpright';
/** The slow page: its pictures a second (floor reader 6's table 28: "about 5 pictures a second here"; a slowness of the test, no number of the game). */
const SLOW_PICTURES_A_SECOND = 5;
const PICTURE_S = 1 / SLOW_PICTURES_A_SECOND;
/** The setting that holds the time of the long press, and the page steps the core counted it in. */
const long = (): number => settingNumber('level_up_long_press_s');
const rests = (): number => ticksOf(long());
/** The steps the rules' loop takes in one picture of the slow page, at most (src/sim/loop/accumulator.ts `frame`). */
const stepsOfPicture = (): number => Math.min(PICTURE_S, settingNumber('sim_max_frame_dt_s')) * settingNumber('sim_step_hz');

const control = (core: Core, id: string): { id: string; name: string } => {
  const found = composed(core).controls.find((c) => c.id === id);
  if (found === undefined) throw new Error(`The hand lays no such control: ${composed(core).controls.map((c) => c.id).join(', ')}`);
  return { id: found.id, name: found.name };
};
const picks = (core: Core): number => core.replay()!.inputs.filter((input) => input.type === 'pick').length;
/** The hand, open and taking presses. */
function atRest(): Core {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, handMoment: true });
  core.act(RIDE);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}
/** One picture of the slow page, as the page's loop runs it: the rest is told by the clock, then the frame is stepped. */
const picture = (core: Core, restedS: number): void => { core.handRested(restedS); core.frame(PICTURE_S); };

describe('the finger\'s rest on the open hand is counted by the clock of the page', () => {
  it('the page of this test is slow: in the pictures that span the long press it steps fewer steps than the long press has', () => {
    const pictures = Math.ceil(long() / PICTURE_S);
    expect(pictures * stepsOfPicture()).toBeLessThan(rests());
  });

  it('on a slow page the sheet stands at the first picture after the setting\'s time, less than one picture over it, and the press chooses nothing', () => {
    const core = atRest();
    const card = control(core, FIRST_CARD);
    expect(core.handRest(card), 'the finger on a card is held back').toBe(true);
    let rested = 0;
    // The pictures before the setting's time: no sheet.
    while (rested + PICTURE_S < long()) {
      rested += PICTURE_S;
      picture(core, rested);
      expect(core.ui().handDetail ?? null, `${rested} s of the rest`).toBeNull();
    }
    // The first picture at or after it: the sheet stands.
    rested += PICTURE_S;
    picture(core, rested);
    expect(core.ui().handDetail, `${rested} s of the rest, the setting ${long()} s`).toEqual({ card: 0 });
    expect(rested - long(), 'over the setting by less than one picture').toBeLessThan(PICTURE_S);
    expect(core.handLift(rested)).toBe('read');
    expect(core.ui().handDetail ?? null).toBeNull();
    core.frame(PICTURE_S);
    expect(core.screen().id).toBe(HAND);
    expect(picks(core), 'a long press never chooses').toBe(0);
  });

  it('a finger lifted after the setting\'s time chooses nothing, though no picture came to show the sheet', () => {
    const core = atRest();
    expect(core.handRest(control(core, FIRST_CARD))).toBe(true);
    expect(core.ui().handDetail ?? null).toBeNull();
    expect(core.handLift(long())).toBe('read');
    expect(core.ui().handDetail ?? null).toBeNull();
    expect(picks(core)).toBe(0);
    expect(core.handLift(long()), 'no finger rests any more').toBe('none');
  });

  it('a finger lifted before the setting\'s time is a tap, on a slow page as on a fast one', () => {
    const core = atRest();
    const card = control(core, FIRST_CARD);
    expect(core.handRest(card)).toBe(true);
    const short = long() - PICTURE_S;
    expect(short).toBeGreaterThan(0);
    picture(core, short);
    expect(core.ui().handDetail ?? null).toBeNull();
    expect(core.handLift(short)).toBe('tap');
    expect(picks(core), 'the core chose nothing by itself').toBe(0);
    expect(core.act(card.id)).not.toBe('none');
  });

  it('the clock tells nothing where no finger rests, and nothing more when the hand has closed under the finger', () => {
    const core = atRest();
    core.handRested(long());
    expect(core.ui().handDetail ?? null).toBeNull();
    const card = control(core, FIRST_CARD);
    expect(core.handRest(card)).toBe(true);
    // The keys choose under the finger.
    expect(core.act(card.id)).not.toBe('none');
    while (core.screen().id === HAND) expect(core.step()).toBe(true);
    core.handRested(long());
    expect(core.ui().handDetail ?? null).toBeNull();
    expect(core.handLift(long())).toBe('none');
  });
});
